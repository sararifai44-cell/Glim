// Lightweight canvas confetti engine.
// A single requestAnimationFrame loop drives every particle and stops itself
// as soon as the last piece leaves the screen — no idle CPU cost.

const TAU = Math.PI * 2
const rand = (min, max) => min + Math.random() * (max - min)
const pick = (list) => list[Math.floor(Math.random() * list.length)]

/** Slightly vary a hex colour's brightness so pieces feel like real paper. */
export function shade(hex, amount) {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex)
  if (!m) return hex
  let h = m[1]
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h, 16)
  const ch = (v) => Math.max(0, Math.min(255, Math.round(v + amount)))
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`
}

export function rgba(hex, alpha) {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex)
  if (!m) return hex
  let h = m[1]
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h, 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`
}

const SHAPES = ['rect', 'rect', 'circle', 'ribbon', 'sparkle']

/**
 * Create a confetti system bound to a full-screen canvas.
 * Returns `{ burst(), rain(), stop(), destroy() }`.
 */
export function createConfetti(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return { burst() {}, rain() {}, stop() {}, destroy() {} }

  let width = 0
  let height = 0
  let raf = 0
  let last = 0
  const particles = []

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  resize()

  const make = (x, y, o) => ({
    x,
    y,
    vx: o.vx,
    vy: o.vy,
    w: o.w,
    h: o.h,
    color: o.color,
    shape: o.shape,
    rot: o.rot ?? rand(0, TAU),
    vr: o.vr ?? rand(-7, 7),
    tilt: rand(0, TAU),
    vt: rand(2.5, 7),
    gravity: o.gravity ?? rand(0.32, 0.46),
    drag: o.drag ?? rand(0.985, 0.992),
    sway: o.sway ?? rand(0.6, 2.2),
    swayFreq: rand(1.5, 3.5),
    age: 0,
    life: o.life ?? rand(3.6, 6.5),
    alpha: 1,
  })

  /** Explosion from a point (centre of the screen by default). */
  const burst = (colors, { count = 140, origin } = {}) => {
    const ox = origin?.x ?? width / 2
    const oy = origin?.y ?? height * 0.48
    for (let i = 0; i < count; i++) {
      const angle = rand(-Math.PI, 0)
      const speed = rand(6, 19)
      const shape = pick(SHAPES)
      const base = shape === 'sparkle' ? rand(4, 8) : shape === 'circle' ? rand(4, 9) : rand(6, 12)
      particles.push(
        make(ox + rand(-40, 40), oy + rand(-20, 20), {
          vx: Math.cos(angle) * speed * rand(0.7, 1.3),
          vy: Math.sin(angle) * speed * rand(0.75, 1.2) - rand(2, 6),
          w: base * rand(0.9, 1.6),
          h: shape === 'ribbon' ? base * rand(2.4, 3.6) : base,
          color: pick(colors),
          shape,
          gravity: shape === 'sparkle' ? rand(0.08, 0.16) : rand(0.3, 0.46),
          drag: shape === 'sparkle' ? rand(0.94, 0.97) : rand(0.985, 0.992),
          life: shape === 'sparkle' ? rand(1.4, 2.6) : rand(3.8, 6.8),
        }),
      )
    }
    start()
  }

  /** Gentle curtain of paper falling from above the viewport. */
  const rain = (colors, { count = 90 } = {}) => {
    for (let i = 0; i < count; i++) {
      const shape = pick(SHAPES)
      const base = shape === 'sparkle' ? rand(4, 7) : shape === 'circle' ? rand(4, 9) : rand(6, 12)
      particles.push(
        make(rand(0, width), rand(-height * 0.35, -20), {
          vx: rand(-1.6, 1.6),
          vy: rand(1.6, 4.2),
          w: base * rand(0.9, 1.6),
          h: shape === 'ribbon' ? base * rand(2.4, 3.6) : base,
          color: pick(colors),
          shape,
          gravity: rand(0.018, 0.045),
          drag: rand(0.996, 0.999),
          sway: rand(1.2, 3.2),
          life: rand(5.5, 9),
        }),
      )
    }
    start()
  }

  const drawSparkle = (p) => {
    const r = p.w
    ctx.beginPath()
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : r * 0.32
      const a = (i / 8) * TAU + p.rot
      const px = Math.cos(a) * rad
      const py = Math.sin(a) * rad
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
    ctx.fill()
  }

  const draw = (p) => {
    ctx.save()
    ctx.globalAlpha = p.alpha
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rot)
    ctx.fillStyle = p.color
    if (p.shape === 'circle') {
      ctx.beginPath()
      ctx.ellipse(0, 0, p.w / 2, (p.h / 2) * Math.abs(Math.cos(p.tilt)) + 1, 0, 0, TAU)
      ctx.fill()
    } else if (p.shape === 'sparkle') {
      ctx.shadowColor = p.color
      ctx.shadowBlur = 12
      drawSparkle(p)
    } else if (p.shape === 'ribbon') {
      // Wavy streamer made of one soft S-curve.
      ctx.strokeStyle = p.color
      ctx.lineWidth = Math.max(1.5, p.w * 0.45)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(0, -p.h / 2)
      ctx.bezierCurveTo(p.w, -p.h / 4, -p.w, p.h / 4, 0, p.h / 2)
      ctx.stroke()
    } else {
      // Paper rectangle: squash vertically while it tumbles end over end.
      const squash = Math.max(0.12, Math.abs(Math.cos(p.tilt)))
      ctx.fillRect(-p.w / 2, (-p.h * squash) / 2, p.w, p.h * squash)
    }
    ctx.restore()
  }

  const tick = (now) => {
    const dt = Math.min(32, now - last || 16) / 16.67 // normalise to 60fps steps
    last = now
    ctx.clearRect(0, 0, width, height)

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]
      p.age += dt / 60
      const wind = Math.sin(p.age * p.swayFreq) * p.sway
      p.vx = (p.vx + wind * 0.045 * dt) * Math.pow(p.drag, dt)
      p.vy = (p.vy + p.gravity * dt) * Math.pow(p.drag, dt)
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.rot += p.vr * 0.016 * dt
      p.tilt += p.vt * 0.016 * dt

      // Sparkles twinkle out near the end of their life.
      if (p.shape === 'sparkle') {
        const t = p.age / p.life
        p.alpha = t < 0.6 ? 1 : Math.max(0, 1 - (t - 0.6) / 0.4)
      }

      if (p.age >= p.life || p.y > height + 40 || p.x < -80 || p.x > width + 80) {
        particles.splice(i, 1)
        continue
      }
      draw(p)
    }

    if (particles.length) {
      raf = requestAnimationFrame(tick)
    } else {
      raf = 0
      ctx.clearRect(0, 0, width, height)
    }
  }

  const start = () => {
    if (raf) return
    last = performance.now()
    raf = requestAnimationFrame(tick)
  }

  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
    particles.length = 0
    ctx.clearRect(0, 0, width, height)
  }

  const onResize = () => resize()
  window.addEventListener('resize', onResize)

  const destroy = () => {
    stop()
    window.removeEventListener('resize', onResize)
  }

  return { burst, rain, stop, destroy }
}

