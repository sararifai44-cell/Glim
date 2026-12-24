import { defineConfig } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * `public/` is copied verbatim into the build, but the image folder carries a
 * lot of source material the app never renders (roughly 29 MB). After the
 * build finishes, drop every file in `dist/images` that no emitted HTML, JS
 * or CSS file references. Source files in `public/` are never touched.
 */
function pruneUnusedImages() {
  let outDir = 'dist'
  return {
    name: 'prune-unused-images',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const imagesDir = path.join(outDir, 'images')
      if (!fs.existsSync(imagesDir)) return

      // Gather every text file the build produced (HTML, JS, CSS, maps off).
      const haystack = []
      const stack = [outDir]
      while (stack.length) {
        const dir = stack.pop()
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name)
          if (entry.isDirectory()) {
            if (full !== imagesDir) stack.push(full)
          } else if (/\.(html|js|css|json|svg)$/.test(entry.name)) {
            haystack.push(fs.readFileSync(full, 'utf8'))
          }
        }
      }
      const bundle = haystack.join('\n')

      for (const name of fs.readdirSync(imagesDir)) {
        const full = path.join(imagesDir, name)
        if (!fs.statSync(full).isFile()) continue
        // Matches either the raw name or its URL-encoded form in the bundle.
        const raw = name
        const encoded = encodeURIComponent(name)
        if (bundle.includes(raw) || bundle.includes(encoded)) continue
        fs.unlinkSync(full)
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), pruneUnusedImages()],
  server: {
    host: true,
    port: 5173,
  },
})

