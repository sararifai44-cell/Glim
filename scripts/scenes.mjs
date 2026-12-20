// Art-directed procedural "photographs" for the demo gallery.
import { lerp, clamp, smooth } from './png-lib.mjs'

const P = {
  bokeh(u, v, rnd) {
    let r = lerp(92, 36, v), g = lerp(46, 26, v), b = lerp(58, 42, v)
    for (let i = 0; i < 26; i++) {
      const x = rnd(), y = rnd() * 0.9, rad = 0.03 + rnd() * 0.11, a = 0.15 + rnd() * 0.35, warm = rnd() > 0.35
      const d = Math.sqrt(((u - x) * 0.8) ** 2 + (v - y) ** 2) / rad
      const f = Math.pow(1 - smooth(0.55, 1, d), 1.6) * a
      r += f * (warm ? 245 : 220); g += f * (warm ? 200 : 150); b += f * (warm ? 150 : 165)
    }
    const vig = 1 - 0.45 * Math.pow(Math.hypot(u - 0.5, v - 0.5) * 1.25, 2)
    return [r * vig, g * vig, b * vig]
  },
  coast(u, v) {
    const hz = 0.58
    if (v < hz) {
      const t = v / hz
      const c = [lerp(246, 236, t), lerp(196, 158, t), lerp(150, 120, t)]
      const sun = Math.pow(1 - smooth(0, 0.16, Math.hypot(u - 0.68, (v - 0.46) * 1.6)), 1.3)
      return [c[0] + 30 * sun, c[1] + 40 * sun, c[2] + 20 * sun]
    }
    const t = (v - hz) / (1 - hz)
    const s = smooth(0, 1, t)
    const sh = 0.06 * Math.sin(u * 90 + v * 140) * Math.exp(-t * 5)
    const refl = Math.pow(Math.max(0, 1 - Math.abs(u - 0.68) / 0.22), 2) * Math.exp(-t * 4) * 120
    return [lerp(150, 46, s) + refl * 0.9 + sh * 80, lerp(104, 40, s) + refl * 0.6, lerp(92, 52, s) + refl * 0.35]
  },
  hills(u, v) {
    const layers = [[0.48, 0.02, 0.4, [176, 142, 140]], [0.58, 0.035, 1.7, [138, 108, 104]], [0.7, 0.05, 2.9, [84, 62, 66]], [0.84, 0.04, 4.1, [44, 32, 38]]]
    let r = lerp(250, 214, v), g = lerp(240, 192, v), b = lerp(226, 178, v)
    for (const [base, amp, ph, col] of layers) {
      const h = base + amp * Math.sin(u * 5.2 + ph) + amp * 0.5 * Math.sin(u * 13.3 + ph * 3)
      const f = smooth(h - 0.004, h + 0.004, v)
      r = lerp(r, col[0], f); g = lerp(g, col[1], f); b = lerp(b, col[2], f)
    }
    return [r, g, b]
  },
  still(u, v) {
    let r = 243, g = 234, b = 222
    const petals = [[0.42, 0.52, 0.26, [148, 46, 64]], [0.55, 0.44, 0.2, [176, 82, 96]], [0.36, 0.66, 0.16, [110, 32, 46]], [0.64, 0.62, 0.12, [208, 150, 140]]]
    for (const [px, py, rad, col] of petals) {
      const d = Math.sqrt(((u - px) * 0.85) ** 2 + (v - py) ** 2) / rad
      const f = 1 - smooth(0.72, 1, d)
      const light = clamp(0.5 - (v - py) * 1.3 + 0.02 * Math.sin((u + v) * 30))
      const k = f * 0.92, m = 0.75 + light * 0.45
      r = lerp(r, col[0] * m, k); g = lerp(g, col[1] * m, k); b = lerp(b, col[2] * m, k)
    }
    const sd = 1 - 0.1 * smooth(0.6, 1, v)
    return [r * sd, g * sd, b * sd]
  },
  window(u, v, rnd) {
    const pane = (u < 0.33 || u > 0.66 ? 1 : 0) * (v < 0.5 || v > 0.85 ? 1 : 0.15)
    const grid = 0.55 + 0.45 * pane
    let r = 30 * grid, g = 26 * grid, b = 34 * grid
    for (let i = 0; i < 40; i++) {
      const x = rnd(), y = rnd(), rad = 0.015 + rnd() * 0.06, warm = rnd() > 0.4
      const d = Math.hypot(u - x, v - y) / rad
      const f = Math.pow(1 - smooth(0.3, 1, d), 2) * 0.5
      r += f * (warm ? 250 : 170); g += f * (warm ? 190 : 150); b += f * (warm ? 120 : 190)
    }
    const drip = Math.pow(0.5 + 0.5 * Math.sin(u * 60 + Math.sin(v * 8) * 3), 14) * 0.12
    return [r + drip * 120, g + drip * 110, b + drip * 100]
  },
  linen(u, v) {
    const fold = 0.5 + 0.5 * Math.sin(u * 9 + v * 2.5)
    const wv = 0.03 * Math.sin(u * 360) + 0.03 * Math.sin(v * 360)
    return [lerp(236, 196, fold * 0.5) + wv * 90, lerp(210, 160, fold * 0.5) + wv * 80, lerp(196, 150, fold * 0.5) + wv * 70]
  },
  arch(u, v) {
    let r = lerp(248, 222, v), g = lerp(236, 202, v), b = lerp(220, 186, v)
    const top = 0.1
    const inArch = Math.abs(u - 0.5) < 0.26 && v > top + 0.1 && (v > top + 0.26 || Math.hypot(u - 0.5, v - (top + 0.26)) < 0.26)
    if (inArch) {
      const col = Math.abs(u - 0.5) < 0.19 ? [86, 44, 48] : [168, 122, 108]
      const sl = Math.pow(clamp(1 - Math.abs((u - 0.5) * 0.9 + (v - 0.5) * 0.5) * 3.2), 2) * 90
      return [col[0] + sl, col[1] + sl * 0.8, col[2] + sl * 0.6]
    }
    return [r, g, b]
  },
  sky(u, v, rnd) {
    let r = lerp(214, 118, v), g = lerp(180, 74, v), b = lerp(178, 92, v)
    for (let i = 0; i < 9; i++) {
      const bx = 0.12 + rnd() * 0.76, by = 0.18 + rnd() * 0.42
      const dx = Math.abs(u - bx), dy = Math.abs(v - by)
      if (dx < 0.045 && dx < 0.06 - dy && dy < 0.024) {
        const k = (1 - dx / 0.045) * 0.9
        r = lerp(r, 48, k); g = lerp(g, 34, k); b = lerp(b, 42, k)
      }
    }
    const haze = Math.pow(1 - smooth(0, 0.5, Math.abs(v - 0.62)), 2) * 40
    return [r + haze, g + haze * 0.7, b + haze * 0.6]
  },
  confetti(u, v, rnd) {
    let r = 62, g = 22, b = 34
    const cols = [[226, 180, 120], [204, 130, 136], [244, 232, 214], [176, 74, 92]]
    for (let i = 0; i < 70; i++) {
      const x = rnd(), y = rnd(), rot = rnd() * Math.PI, len = 0.015 + rnd() * 0.03, wid = 0.005 + rnd() * 0.01
      const dx = u - x, dy = v - y
      const lx = dx * Math.cos(rot) + dy * Math.sin(rot), ly = -dx * Math.sin(rot) + dy * Math.cos(rot)
      if (Math.abs(lx) < len && Math.abs(ly) < wid) {
        const c = cols[Math.floor(rnd() * cols.length)]
        r = lerp(r, c[0], 0.9); g = lerp(g, c[1], 0.9); b = lerp(b, c[2], 0.9)
      }
    }
    return [r, g, b]
  },
}
export default P
