// Throwaway: inspect the Google Fonts CSS and list declared faces.
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'
const url =
  'https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400;1,700&family=Aref+Ruqaa:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@300;400;500&family=Tajawal:wght@300;400;500&display=swap'
const res = await fetch(url, { headers: { 'User-Agent': UA } })
const css = await res.text()
const blocks = css.split('@font-face').slice(1)
for (const b of blocks) {
  const fam = /font-family:\s*'([^']+)'/.exec(b)?.[1]
  const style = /font-style:\s*(\w+)/.exec(b)?.[1]
  const weight = /font-weight:\s*(\d+)/.exec(b)?.[1]
  const url = /url\(([^)]+)\)/.exec(b)?.[1]
  const before = css.slice(0, css.indexOf(b)).trimEnd()
  const subset = /\/\*\s*([\w-]+)\s*\*\/$/.exec(before)?.[1] || '?'
  if (['Amiri', 'IBM Plex Sans Arabic'].includes(fam)) {
    console.log(`${fam} ${style} ${weight} ${subset}\n   ${url}`)
  }
}
