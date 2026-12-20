import { useCallback, useEffect, useRef, useState } from 'react'

const WISH_MS = 2600

/** Candle x-positions (and flame y) inside the cake's 400-wide viewBox. */
export const candleAnchors = (count, viewW = 400) => {
  const spread = Math.min(190, Math.max(0, (count - 1) * 38))
  return Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1)
    return { x: viewW / 2 - spread / 2 + t * spread, y: 122 }
  })
}

/**
 * All interaction logic for the birthday cake:
 * celebration burst, candle blow-out sequence, hidden-note reveal and replay.
 */
export function useCakeCelebration({ cake, reduced, confettiRef, cakeWrapRef }) {
  const colors = cake.confetti?.length ? cake.confetti : ['#b08d57', '#b98086', '#e4c6c1', '#5a1f2e']
  const candleCount = Math.max(1, Math.min(12, Number(cake.candles) || 5))

  const [blown, setBlown] = useState(() => Array(candleCount).fill(false))
  const [wish, setWish] = useState(false)
  const [celebrating, setCelebrating] = useState(false)
  const [sparkles, setSparkles] = useState([])
  const [showHidden, setShowHidden] = useState(false)

  const wishTimer = useRef(0)
  const celebrateTimer = useRef(0)
  const blowTimers = useRef([])
  const sparkleId = useRef(0)

  const litCount = blown.filter((b) => !b).length
  const allOut = blown.length > 0 && litCount === 0

  // Clean up every timer and the confetti canvas on unmount (e.g. on replay).
  useEffect(
    () => () => {
      window.clearTimeout(wishTimer.current)
      window.clearTimeout(celebrateTimer.current)
      blowTimers.current.forEach((t) => window.clearTimeout(t))
      confettiRef.current?.stop()
    },
    [confettiRef],
  )

  // Keep the blown array in sync if the configured candle count changes.
  useEffect(() => {
    setBlown((prev) =>
      prev.length === candleCount
        ? prev
        : Array.from({ length: candleCount }, (_, i) => prev[i] ?? false),
    )
  }, [candleCount])

  /** Centre of the cake in viewport coordinates — where confetti erupts from. */
  const cakeOrigin = useCallback(() => {
    const el = cakeWrapRef.current
    if (!el) return undefined
    const r = el.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height * 0.42 }
  }, [cakeWrapRef])

  const spawnSparkles = useCallback(() => {
    const batch = Array.from({ length: 10 }, (_, i) => ({
      id: sparkleId.current++,
      left: 10 + Math.random() * 80,
      top: 8 + Math.random() * 64,
      size: 8 + Math.random() * 12,
      delay: i * 0.07 + Math.random() * 0.15,
      rotate: Math.random() * 90,
    }))
    const ids = new Set(batch.map((b) => b.id))
    setSparkles((s) => [...s.slice(-16), ...batch])
    window.setTimeout(() => setSparkles((s) => s.filter((x) => !ids.has(x.id))), 1900)
  }, [])

  /** Click/tap on the cake: burst + falling paper + sparkles + wish line. */
  const celebrate = useCallback(() => {
    window.clearTimeout(wishTimer.current)
    setWish(true)
    wishTimer.current = window.setTimeout(() => setWish(false), WISH_MS)
    if (reduced) return

    setCelebrating(true)
    spawnSparkles()
    confettiRef.current?.fire({ origin: cakeOrigin(), burst: 160, rain: 80 })

    window.clearTimeout(celebrateTimer.current)
    celebrateTimer.current = window.setTimeout(() => setCelebrating(false), 950)
  }, [reduced, spawnSparkles, cakeOrigin, confettiRef])

  /** Blow out every lit candle one by one, with a small sparkle puff each. */
  const blowCandles = useCallback(() => {
    if (litCount === 0) return
    window.clearTimeout(wishTimer.current)
    setWish(false)
    blowTimers.current.forEach((t) => window.clearTimeout(t))
    blowTimers.current = []

    const anchors = candleAnchors(blown.length)
    let delay = 0
    for (let i = 0; i < blown.length; i++) {
      if (blown[i]) continue
      const step = delay
      const timer = window.setTimeout(() => {
        setBlown((prev) => {
          if (prev[i]) return prev
          const next = [...prev]
          next[i] = true
          return next
        })
        const el = cakeWrapRef.current
        if (!reduced && el && anchors[i]) {
          const r = el.getBoundingClientRect()
          confettiRef.current?.puff({
            x: r.left + (anchors[i].x / 400) * r.width,
            y: r.top + (anchors[i].y / 420) * r.height,
          })
        }
      }, step)
      blowTimers.current.push(timer)
      delay += reduced ? 0 : 220
    }
  }, [blown, litCount, reduced, cakeWrapRef, confettiRef])

  // All candles out → reveal the hidden note (plus a soft confetti rain).
  useEffect(() => {
    if (!allOut || showHidden) return undefined
    const t = window.setTimeout(() => {
      setShowHidden(true)
      if (!reduced) confettiRef.current?.rain?.(colors, { count: 50 })
    }, reduced ? 0 : 450)
    return () => window.clearTimeout(t)
  }, [allOut, showHidden, reduced, colors, confettiRef])

  const replay = useCallback(() => {
    blowTimers.current.forEach((t) => window.clearTimeout(t))
    blowTimers.current = []
    setShowHidden(false)
    setCelebrating(false)
    setWish(false)
    setBlown(Array(candleCount).fill(false))
    confettiRef.current?.stop()
  }, [candleCount, confettiRef])

  return {
    candles: candleCount,
    confettiColors: colors,
    blown,
    litCount,
    allOut,
    wish,
    celebrating,
    sparkles,
    showHidden,
    celebrate,
    blowCandles,
    replay,
  }
}

/** Replace `{name}` in any configured string with the recipient's name. */
export const fillName = (text, name) => String(text ?? '').replace(/\{name\}/g, name ?? '')
