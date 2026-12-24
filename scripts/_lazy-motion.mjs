// One-off codemod: move `motion.*` → `m.*` so the app can use LazyMotion
// (defers ~45 KB of framer-motion feature code until after first paint).
import fs from 'node:fs'
import path from 'node:path'

const files = []
;(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f)
    if (fs.statSync(p).isDirectory()) walk(p)
    else if (p.endsWith('.jsx')) files.push(p)
  }
})('src')

for (const file of files) {
  let s = fs.readFileSync(file, 'utf8')
  if (!s.includes("'framer-motion'")) continue
  const before = s

  // 1) import { ..., motion, ... } from 'framer-motion'  →  m
  s = s.replace(
    /import\s*\{([^}]+)\}\s*from\s*'framer-motion'/g,
    (full, names) => {
      const list = names.split(',').map((n) => n.trim()).filter(Boolean)
      const out = list.map((n) => (n === 'motion' ? 'm' : n))
      return `import { ${out.join(', ')} } from 'framer-motion'`
    },
  )
  // 2) motion.xxx → m.xxx (word boundary, avoids `framer-motion.`)
  s = s.replace(/(?<![\w-])motion\.(?=[a-z])/g, 'm.')

  if (s !== before) {
    fs.writeFileSync(file, s)
    console.log('rewrote', file)
  }
}
