// Throwaway: run the perf probe N times and summarise.
import { execFileSync } from 'node:child_process'

const [, , runs = '3', label = 'run', form = 'mobile', throttle = '1'] = process.argv
const N = Number(runs)
const rows = []
for (let i = 1; i <= N; i++) {
  const out = execFileSync(process.execPath, ['scripts/perf-probe.mjs', 'http://localhost:4173/', `${label}-${i}`, form, throttle], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  })
  const j = JSON.parse(out)
  const fcp = (j.paints || []).find((p) => p[0] === 'first-contentful-paint')?.[1]
  rows.push({ i, lcp: j.lcp_ms, el: j.lcp_el, cls: j.cls, fcp, total: j.total_KB, reqs: j.requestCount })
  console.log(`#${i}  lcp=${j.lcp_ms}  el=${j.lcp_el}  cls=${j.cls}  fcp=${fcp}  totalKB=${j.total_KB}  reqs=${j.requestCount}`)
}
const med = (arr) => {
  const s = [...arr].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}
console.log(`\nMEDIAN (${form}, throttle=${throttle}): lcp=${med(rows.map((r) => r.lcp))}  cls=${med(rows.map((r) => r.cls))}  fcp=${med(rows.map((r) => r.fcp))}`)
console.log('byType last run:', JSON.stringify(JSON.parse(execFileSync(process.execPath, ['scripts/perf-probe.mjs', 'http://localhost:4173/', 'x', form, throttle], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })).byType_KB))
