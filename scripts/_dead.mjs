// Throwaway audit helper: find source files that nothing imports.
import fs from 'node:fs'
import path from 'node:path'

const files = []
;(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f)
    if (fs.statSync(p).isDirectory()) walk(p)
    else if (/\.(jsx?|mjs)$/.test(f)) files.push(p)
  }
})('src')

const imported = new Set()
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8')
  for (const m of s.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
    let t = path.resolve(path.dirname(f), m[1])
    if (!/\.(jsx?|mjs)$/.test(t)) {
      if (fs.existsSync(t + '.jsx')) t += '.jsx'
      else if (fs.existsSync(t + '.js')) t += '.js'
    }
    if (fs.existsSync(t)) imported.add(t)
  }
}
console.log('Not imported anywhere:')
for (const f of files) {
  const norm = path.resolve(f)
  if (!imported.has(norm) && !f.endsWith('main.jsx') && !f.endsWith('App.jsx') && !f.endsWith('giftData.js')) {
    console.log(' -', f)
  }
}
