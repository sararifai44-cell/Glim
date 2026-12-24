// Throwaway: measure tree-shaken framer-motion bundle sizes.
import * as esbuild from 'esbuild'

const cases = {
  'full motion': `import {motion, AnimatePresence, useScroll, useTransform, useReducedMotion} from 'framer-motion'; console.log(motion, AnimatePresence, useScroll, useTransform, useReducedMotion)`,
  'm + domAnimation': `import {m, LazyMotion, domAnimation, AnimatePresence, useScroll, useTransform, useReducedMotion} from 'framer-motion'; console.log(m, LazyMotion, domAnimation, AnimatePresence, useScroll, useTransform, useReducedMotion)`,
  'm + domMax': `import {m, LazyMotion, domMax, AnimatePresence, useScroll, useTransform, useReducedMotion} from 'framer-motion'; console.log(m, LazyMotion, domMax, AnimatePresence, useScroll, useTransform, useReducedMotion)`,
}

for (const [name, contents] of Object.entries(cases)) {
  const out = await esbuild.build({
    stdin: { contents, resolveDir: process.cwd(), loader: 'js' },
    bundle: true,
    minify: true,
    format: 'esm',
    write: false,
  })
  const bytes = out.outputFiles[0].contents.length
  console.log(name.padEnd(20), Math.round(bytes / 1024), 'KB min')
}
