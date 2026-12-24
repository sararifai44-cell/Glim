// CDP performance probe: loads a URL in headless Chrome with a given viewport
// + network throttling, then reports LCP, CLS, transferred bytes by resource
// type and the slowest resources. Usage:
//   node scripts/perf-probe.mjs <url> <label> [mobile|desktop] [throttle:0|1]
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const [, , URL = 'http://localhost:4173/', LABEL = 'run', FORM = 'mobile', THROTTLE = '1'] = process.argv
const PORT = 9444 + Math.floor(Math.random() * 200)
const profile = mkdtempSync(join(tmpdir(), 'perf-probe-'))
const MOBILE = FORM === 'mobile'

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--disable-extensions',
    '--window-size=1280,900',
    'about:blank',
  ],
  { stdio: 'ignore' },
)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function getWsUrl() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`)
      const list = await res.json()
      const page = list.find((t) => t.type === 'page')
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl
    } catch {}
    await sleep(250)
  }
  throw new Error('Chrome CDP not ready')
}

let nextId = 0
function cdp(ws) {
  const pending = new Map()
  const listeners = []
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) reject(new Error(msg.error.message))
      else resolve(msg.result)
      return
    }
    for (const l of listeners) l(msg)
  })
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++nextId
      pending.set(id, { resolve, reject })
      ws.send(JSON.stringify({ id, method, params }))
    })
  send.on = (fn) => listeners.push(fn)
  return send
}

async function evaluate(send, expression) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails))
  return r.result?.value
}

const OBSERVER_SHIM = `
  window.__perf = { lcp: 0, lcpEl: '', cls: 0, longtasks: 0 };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        window.__perf.lcp = e.startTime;
        window.__perf.lcpEl = e.element ? (e.element.tagName + (e.element.currentSrc ? ' ' + e.element.currentSrc.split('/').pop() : '')) : (e.url || '');
      }
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch (e) {}
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (!e.hadRecentInput) {
          window.__perf.cls += e.value;
          window.__perf.shifts = window.__perf.shifts || [];
          if (window.__perf.shifts.length < 12) {
            window.__perf.shifts.push({
              v: +e.value.toFixed(4),
              t: Math.round(e.startTime),
              nodes: (e.sources || []).map((s) => s.node ? (s.node.nodeName + (s.node.className ? '.' + String(s.node.className).slice(0, 40) : '')) : '?'),
              rects: (e.sources || []).map((s) => ({ p: s.previousRect && [Math.round(s.previousRect.y), Math.round(s.previousRect.height)], c: s.currentRect && [Math.round(s.currentRect.y), Math.round(s.currentRect.height)] })),
            });
          }
        }
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (e) {}
  try {
    new PerformanceObserver((list) => { window.__perf.longtasks += list.getEntries().length; })
      .observe({ type: 'longtask', buffered: true });
  } catch (e) {}
`

const COLLECT = `(() => {
  const p = window.__perf || {};
  const nav = performance.getEntriesByType('navigation')[0];
  const paints = performance.getEntriesByType('paint').map((x) => [x.name, Math.round(x.startTime)]);
  return {
    lcp: Math.round(p.lcp), lcpEl: p.lcpEl, cls: +(+p.cls).toFixed(4), longtasks: p.longtasks, shifts: p.shifts || [],
    domContentLoaded: Math.round(nav?.domContentLoadedEventEnd || 0),
    load: Math.round(nav?.loadEventEnd || 0),
    paints,
  };
})()`

try {
  const ws = new WebSocket(await getWsUrl())
  await new Promise((res, rej) => {
    ws.addEventListener('open', res)
    ws.addEventListener('error', rej)
  })
  const send = cdp(ws)

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Network.enable')
  await send('Network.setCacheDisabled', { cacheDisabled: true })
  await send('Emulation.setDeviceMetricsOverride', {
    width: MOBILE ? 390 : 1440,
    height: MOBILE ? 844 : 900,
    deviceScaleFactor: MOBILE ? 3 : 1,
    mobile: MOBILE,
  })

  if (THROTTLE === '1') {
    await send('Network.emulateNetworkConditions', {
      offline: false,
      latency: MOBILE ? 150 : 20,
      downloadThroughput: MOBILE ? (1.6 * 1024 * 1024) / 8 : (10 * 1024 * 1024) / 8,
      uploadThroughput: (800 * 1024) / 8,
    })
    await send('Emulation.setCPUThrottlingRate', { rate: MOBILE ? 4 : 1 })
  }

  await send('Page.addScriptToEvaluateOnNewDocument', { source: OBSERVER_SHIM })

  // Track response sizes
  const reqs = new Map()
  send.on((msg) => {
    if (msg.method === 'Network.requestWillBeSent') {
      const { requestId, request, timestamp } = msg.params
      const prev = reqs.get(requestId) || {}
      reqs.set(requestId, { ...prev, url: request.url, start: timestamp })
    }
    if (msg.method === 'Network.responseReceived') {
      const { requestId, response, type } = msg.params
      const prev = reqs.get(requestId) || {}
      reqs.set(requestId, { ...prev, type, url: response.url, mime: response.mimeType, size: 0, status: response.status })
    }
    if (msg.method === 'Network.loadingFinished') {
      const r = reqs.get(msg.params.requestId)
      if (r) {
        r.size = msg.params.encodedDataLength || 0
        r.end = msg.params.timestamp
      }
    }
  })

  const t0 = Date.now()
  await send('Page.navigate', { url: URL })
  await sleep(7000)

  const perf = await evaluate(send, COLLECT)

  const byType = {}
  let total = 0
  for (const r of reqs.values()) {
    const k = (r.mime || r.type || 'other').split(';')[0]
    byType[k] = (byType[k] || 0) + r.size
    total += r.size
  }
  const biggest = [...reqs.values()].sort((a, b) => b.size - a.size).slice(0, 10)
  const fontReqs = [...reqs.values()].filter((r) => /font|woff/i.test(r.mime || '')).map((r) => `${(r.url || '').split('/').pop().slice(0, 40)} ${(r.size / 1024).toFixed(1)}KB`)
  const base = Math.min(...[...reqs.values()].map((r) => r.start || 0).filter(Boolean))
  const timeline = [...reqs.values()]
    .filter((r) => r.start)
    .map((r) => ({
      n: (r.url || '').split('/').pop().slice(0, 36),
      kb: +(r.size / 1024).toFixed(1),
      at: Math.round((r.start - base) * 1000),
      done: r.end ? Math.round((r.end - base) * 1000) : null,
    }))
    .sort((a, b) => a.at - b.at)
    .slice(0, 40)

  console.log(JSON.stringify({
    label: LABEL,
    form: FORM,
    throttle: THROTTLE,
    lcp_ms: perf.lcp,
    lcp_el: perf.lcpEl,
    cls: perf.cls,
    shifts: perf.shifts,
    longtasks: perf.longtasks,
    dcl_ms: perf.domContentLoaded,
    load_ms: perf.load,
    paints: perf.paints,
    total_KB: +(total / 1024).toFixed(1),
    byType_KB: Object.fromEntries(Object.entries(byType).map(([k, v]) => [k, +(v / 1024).toFixed(1)])),
    requestCount: reqs.size,
    fonts: fontReqs,
    timeline,
    biggest_KB: biggest.map((b) => ({ n: (b.url || '').split('/').pop().slice(0, 46), kb: +(b.size / 1024).toFixed(1) })),
    elapsed_ms: Date.now() - t0,
  }, null, 2))

  ws.close()
} catch (e) {
  console.error('PROBE FAILED:', e)
  process.exitCode = 1
} finally {
  chrome.kill()
  await sleep(300)
  try { rmSync(profile, { recursive: true, force: true }) } catch {}
}
