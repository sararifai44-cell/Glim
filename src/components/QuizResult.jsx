
import { useMemo } from 'react'
import { m } from 'framer-motion'
import { RotateCcw, Heart } from 'lucide-react'
import { EASE } from '../utils/motion'
import { useOnScreen } from '../hooks/useOnScreen'

// Pastel heart palette pulled from the site theme — soft & varied.
const HEART_COLORS = [
  'var(--c-rose)',
  'var(--c-rose-soft)',
  'var(--c-gold)',
  'var(--c-wine)',
  'var(--c-ink-soft)',
]

/** Thin full-circle progress ring behind the big percentage. */
function ScoreRing({ percent }) {
  const r = 70
  const c = 2 * Math.PI * r

  return (
    <svg viewBox="0 0 160 160" className="absolute inset-0 h-full w-full -rotate-90">
      <circle
        cx="80"
        cy="80"
        r={r}
        fill="none"
        stroke="var(--c-rose-soft)"
        strokeOpacity="0.45"
        strokeWidth="3"
      />
      <m.circle
        cx="80"
        cy="80"
        r={r}
        fill="none"
        stroke="var(--c-rose)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c * (1 - percent / 100) }}
        transition={{ duration: 1.2, ease: EASE, delay: 0.3 }}
      />
    </svg>
  )
}

/** Soft, colourful, semi-transparent hearts drifting up in the background. */
function FloatingHearts() {
  const drops = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        left: `${4 + ((i * 23) % 92)}%`,
        delay: (i % 7) * 0.55,
        duration: 7 + (i % 5) * 1.1,
        size: 10 + (i % 5) * 5,
        drift: (i % 2 ? 1 : -1) * (14 + (i % 4) * 12),
        color: HEART_COLORS[i % HEART_COLORS.length],
      })),
    [],
  )
  const [ref, onScreen] = useOnScreen()

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {drops.map((d, i) => (
        <m.span
          key={i}
          className="absolute bottom-[-8%]"
          style={{ left: d.left, color: d.color }}
          initial={{ opacity: 0 }}
          animate={
            onScreen
              ? {
                  y: ['0%', '-115%'],
                  x: [0, d.drift, 0],
                  rotate: [0, 18, -12, 0],
                  opacity: [0, 0.42, 0.34, 0],
                }
              : undefined
          }
          transition={{
            duration: d.duration,
            delay: d.delay,
            repeat: Infinity,
            ease: 'easeInOut',
            times: [0, 0.2, 0.8, 1],
          }}
        >
          <Heart size={d.size} className="fill-current" />
        </m.span>
      ))}
    </div>
  )
}

/** Celebratory result card — light theme, big score, short message. */
export default function QuizResult({ score, total, result, onRestart, labels }) {
  const percent = total ? Math.round((score / total) * 100) : 0

  return (
    <m.div
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.65, ease: EASE }}
      className="relative overflow-hidden rounded-[32px] border border-rose-soft/60 bg-ivory shadow-[0_35px_90px_-45px_rgba(44,26,23,0.5)]"
    >
      {/* Soft theme washes */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-rose-soft/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-cream blur-3xl" />

      <FloatingHearts />

      <div className="relative px-6 py-12 text-center sm:px-12 sm:py-16">
        {/* Eyebrow */}
        <m.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5, ease: EASE }}
          className="font-serif text-base text-gold"
        >
          {labels?.eyebrow ?? 'علامتك النهائية'}
        </m.p>

        {/* Big score with ring */}
        <div className="relative mx-auto mt-6 flex h-44 w-44 items-center justify-center sm:h-52 sm:w-52">
          <ScoreRing percent={percent} />

          <m.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25, type: 'spring', stiffness: 160, damping: 13 }}
            className="flex flex-col items-center"
          >
            <span
              className="serif-display text-[4.5rem] leading-none text-ink sm:text-[5.5rem]"
              dir="ltr"
            >
              {percent}
              <span className="text-3xl text-rose sm:text-4xl">%</span>
            </span>
          </m.div>
        </div>

        {/* Correct answers as little hearts */}
        <div className="relative mt-6 flex items-center justify-center gap-2">
          {Array.from({ length: total }, (_, i) => (
            <m.span
              key={i}
              initial={{ opacity: 0, scale: 0, rotate: -30 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{
                delay: 0.5 + i * 0.09,
                type: 'spring',
                stiffness: 240,
                damping: 13,
              }}
            >
              <Heart
                size={20}
                className={
                  i < score ? 'fill-rose text-rose' : 'fill-none text-rose-soft'
                }
              />
            </m.span>
          ))}
        </div>

        <m.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.62 }}
          className="relative mt-2 text-xs text-ink-soft/70"
        >
          {labels?.score ?? 'إجابات صح'}: <span className="ltr">{score} / {total}</span>
        </m.p>

        {/* Divider */}
        <m.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.7, duration: 0.6, ease: EASE }}
          className="mx-auto mt-8 flex w-fit items-center gap-3 text-gold/70"
          aria-hidden="true"
        >
          <span className="h-px w-12 bg-current" />
          <Heart size={11} className="fill-current" />
          <span className="h-px w-12 bg-current" />
        </m.div>

        {/* Title + message */}
        <m.h3
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.6, ease: EASE }}
          className="serif-display relative mt-6 text-4xl leading-tight text-ink [text-wrap:balance] sm:text-5xl"
        >
          {result.title}
        </m.h3>

        <m.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85 }}
          className="relative mx-auto mt-3 max-w-sm font-serif text-lg leading-relaxed text-ink-soft [text-wrap:balance]"
        >
          {result.message}
        </m.p>

        {/* Restart */}
        <m.button
          type="button"
          onClick={onRestart}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.95 }}
          whileHover={{ y: -3, scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="relative mt-9 inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-wine px-7 py-3.5 text-sm font-medium text-ivory shadow-[0_14px_28px_-14px_rgba(90,31,46,0.7)] transition-colors hover:bg-rose"
        >
          <RotateCcw size={15} strokeWidth={2} />
          {labels?.restart ?? 'جربي تاني'}
        </m.button>
      </div>
    </m.div>
  )
}
