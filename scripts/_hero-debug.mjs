// Throwaway: sample hero content heights over time to see what shifts the block.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const PORT = 9600 + Math.floor(Math.random() * 200)
const profile = mkdtempSync(join(tmpdir(), 'hero-dbg-'))
const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--disable-gpu', '--window-size=1280,900', 'about:blank',
], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function getWs() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
      const p = list.find((t) => t.type === 'page')
      if (p?.webSocketDebuggerUrl) return p.webSocketDebuggerUrl
    } catch {}
    await sleep(200)
  }
  throw new Error('no cdp')
}

let id = 0
const pending = new Map()
const ws = new WebSocket(await getWs())
await new Promise((r) => ws.addEventListener('open', r))
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data)
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id) }
})
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })) })
const ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value

await send('Page.enable')
await send('Runtime.enable')
await send('Network.enable')
await send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (800 * 1024) / 8 })
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true })
await send('Emulation.setCPUThrottlingRate', { rate: 4 })
await send('Page.navigate', { url: 'http://localhost:4173/' })

const SAMPLE = `(() => {
  const hero = document.getElementById('hero')
  if (!hero) return null
  const content = hero.querySelector('.absolute.inset-x-0.bottom-0')
  if (!content) return null
  const kids = [...content.children].map((c) => ({ cls: (c.className || '').toString().slice(0, 26), h: Math.round(c.getBoundingClientRect().height), fs: c.firstElementChild ? getComputedStyle(c).fontFamily.slice(0, 18) : '' }))
  return { h: Math.round(content.getBoundingClientRect().height), y: Math.round(content.getBoundingClientRect().y), kids }
})()`

for (let i = 0; i < 22; i++) {
  await sleep(350)
  const s = await ev(SAMPLE)
  if (s) console.log(JSON.stringify({ t: i * 350, h: s.h, y: s.y, kids: s.kids.map((k) => k.h) }))
  else console.log(JSON.stringify({ t: i * 350, none: true }))
}
chrome.kill()
rmSync(profile, { recursive: true, force: true })
