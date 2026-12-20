import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { createConfetti } from '../utils/confetti'

/**
 * Full-screen, transparent canvas used for celebratory confetti.
 * It ignores pointer events and exposes `fire({ burst, rain })` imperatively.
 */
const ConfettiBurst = forwardRef(function ConfettiBurst({ colors }, ref) {
  const canvasRef = useRef(null)
  const apiRef = useRef(null)

  useEffect(() => {
    if (!canvasRef.current) return undefined
    apiRef.current = createConfetti(canvasRef.current)
    return () => {
      apiRef.current?.destroy()
      apiRef.current = null
    }
  }, [])

  useImperativeHandle(ref, () => ({
    /** Explode from the centre and let a curtain of paper drift down after it. */
    fire({ origin, burst = 150, rain = 80 } = {}) {
      const api = apiRef.current
      if (!api) return
      api.stop()
      api.burst(colors, { count: burst, origin })
      if (rain > 0) {
        window.setTimeout(() => api.rain(colors, { count: rain }), 380)
      }
    },
    /** Small sparkle puff — used when a candle is blown out. */
    puff(origin) {
      const api = apiRef.current
      if (!api) return
      api.burst(colors, { count: 36, origin })
    },
    stop() {
      apiRef.current?.stop()
    },
  }))

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[65] h-full w-full"
    />
  )
})

export default ConfettiBurst
