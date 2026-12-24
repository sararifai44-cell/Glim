import { useCallback, useEffect, useRef, useState } from 'react'
import { m } from 'framer-motion'
import { Heart } from 'lucide-react'
import { EASE } from '../utils/motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useOnScreen } from '../hooks/useOnScreen'

const HOLD_MS = 1400

/** Press-and-hold seal: a ring fills for ~1.4s, then the last secret appears. */
export default function HoldToReveal({ surprise }) {
  const reduced = useReducedMotion()
  const [progress, setProgress] = useState(0)
  const [holding, setHolding] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const raf = useRef(0)
  const start = useRef(0)
  const done = useRef(false)

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current)
    if (!done.current) {
      setHolding(false)
      setProgress(0)
    }
  }, [])

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const tick = useCallback((now) => {
    const pct = Math.min(1, (now - start.current) / HOLD_MS)
    setProgress(pct)
    if (pct >= 1) {
      done.current = true
      setHolding(false)
      setRevealed(true)
      return
    }
    raf.current = requestAnimationFrame(tick)
  }, [])

  const begin = (e) => {
    if (revealed) return
    if (e.type === 'pointerdown' && e.button && e.button !== 0) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    if (reduced) {
      done.current = true
      setRevealed(true)
      return
    }
    done.current = false
    start.current = performance.now()
    setHolding(true)
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(tick)
  }

  const onKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
      e.preventDefault()
      begin(e)
    }
  }
  const onKeyUp = (e) => {
    if (e.key === 'Enter' || e.key === ' ') stop()
  }

  const reset = () => {
    done.current = false
    setRevealed(false)
    setProgress(0)
    setHolding(false)
  }

  const R = 42
  const C = 2 * Math.PI * R

  // The pulse only runs while the seal is on screen.
  const [rootRef, onScreen] = useOnScreen()

  return (
    <div ref={rootRef} className="relative mx-auto flex max-w-md flex-col items-center text-center">
      {!revealed ? (
        <>
          <p className="eyebrow text-gold">{surprise.prompt}</p>
          <button
            type="button"
            onPointerDown={begin}
            onPointerUp={stop}
            onPointerLeave={stop}
            onPointerCancel={stop}
            onKeyDown={onKeyDown}
            onKeyUp={onKeyUp}
            onContextMenu={(e) => e.preventDefault()}
            aria-label={surprise.holdLabel}
            className="group relative mt-6 flex h-28 w-28 cursor-pointer touch-none select-none items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(44,26,23,0.12)" strokeWidth="3" />
              <circle
                cx="50"
                cy="50"
                r={R}
                fill="none"
                stroke="var(--c-gold)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - progress)}
              />
            </svg>
            <m.span
              animate={
                holding
                  ? { scale: 0.92 }
                  : onScreen
                    ? { scale: [1, 1.06, 1] }
                    : undefined
              }
              transition={holding ? { duration: 0.25 } : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="flex h-20 w-20 items-center justify-center rounded-full bg-ivory text-rose shadow-[0_14px_28px_-16px_rgba(90,31,46,0.5)]"
            >
              <Heart size={26} strokeWidth={1.5} fill={holding ? 'currentColor' : 'none'} />
            </m.span>
          </button>
          <p className="mt-5 font-serif text-lg italic text-ink-soft">{surprise.holdLabel}</p>
        </>
      ) : (
        <m.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="flex flex-col items-center"
        >
          <m.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.1 }}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-rose text-ivory shadow-[0_12px_24px_-14px_rgba(90,31,46,0.6)]"
          >
            <Heart size={22} strokeWidth={1.5} fill="currentColor" />
          </m.span>
          <h3 className="serif-display mt-6 text-4xl text-ink sm:text-5xl">{surprise.revealTitle}</h3>
          <p className="mt-5 max-w-sm font-serif text-xl italic leading-snug text-wine sm:text-2xl">
            {surprise.revealMessage}
          </p>
          <button
            type="button"
            onClick={reset}
            className="eyebrow mt-8 cursor-pointer text-[0.58rem] text-ink-soft/60 underline-offset-4 transition-colors hover:text-wine hover:underline"
          >
            {surprise.doneLabel}
          </button>
        </m.div>
      )}
    </div>
  )
}
