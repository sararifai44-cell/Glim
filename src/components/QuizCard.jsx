
import { useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, X, Heart } from 'lucide-react'
import { EASE } from '../utils/motion'

// Option letters (A–D) — the only "copy" inside the card besides the question.
const LETTERS = ['A', 'B', 'C', 'D']

// Playful tilt per option tile, so the grid feels hand-placed instead of rigid.
const TILTS = [-1.6, 1.3, 1.1, -1.4]

/** Circular progress ring showing which question we're on. */
function ProgressRing({ step, total }) {
  const r = 24
  const c = 2 * Math.PI * r
  const progress = total ? (step + 1) / total : 0

  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <svg viewBox="0 0 60 60" className="h-14 w-14 -rotate-90">
        <circle cx="30" cy="30" r={r} fill="none" stroke="var(--c-cream)" strokeWidth="3.5" />
        <motion.circle
          cx="30"
          cy="30"
          r={r}
          fill="none"
          stroke="var(--c-rose)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - Math.max(0.04, progress)) }}
          transition={{ duration: 0.6, ease: EASE }}
        />
      </svg>
      <span className="absolute font-serif text-base text-wine" dir="ltr">
        {step + 1}
        <span className="text-xs text-ink-soft/60">/{total}</span>
      </span>
    </div>
  )
}

// Pastel heart colours pulled from the site theme.
const HEART_COLORS = [
  'var(--c-rose)',
  'var(--c-rose-soft)',
  'var(--c-gold)',
  'var(--c-wine)',
  'var(--c-ink-soft)',
]

/** Colourful, semi-transparent hearts that burst from the picked option. */
function HeartBurst({ active }) {
  const bits = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        x: (i - 4) * 24 + (i % 2 ? 6 : -6),
        y: -(62 + (i % 3) * 24),
        rot: (i % 2 ? 1 : -1) * (18 + i * 5),
        size: 12 + (i % 3) * 5,
        delay: i * 0.05,
        color: HEART_COLORS[i % HEART_COLORS.length],
      })),
    [],
  )

  return (
    <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-10">
      <AnimatePresence>
        {active &&
          bits.map((b, i) => (
            <motion.span
              key={i}
              className="absolute"
              style={{ color: b.color }}
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.3 }}
              animate={{
                opacity: [0, 0.55, 0.45, 0],
                x: b.x,
                y: b.y,
                scale: [0.3, 1.05, 1],
                rotate: b.rot,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.3, delay: b.delay, ease: EASE }}
            >
              <Heart size={b.size} className="fill-current" />
            </motion.span>
          ))}
      </AnimatePresence>
    </span>
  )
}

/** One quiz question — big, visual, minimal words. */
export default function QuizCard({
  question,
  step,
  total,
  picked,
  onPick,
  onNext,
  reaction,
  nextLabel,
  nextLastLabel,
}) {
  const revealed = picked !== null
  const last = step + 1 >= total
  const isCorrect = revealed && picked === question.correct

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -30, scale: 0.95 }}
      transition={{ duration: 0.5, ease: EASE }}
      className="relative overflow-hidden rounded-[32px] border border-rose-soft/60 bg-ivory shadow-[0_35px_90px_-45px_rgba(44,26,23,0.55)]"
    >
      {/* Decorative washes from the theme */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-rose-soft/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-cream blur-3xl" />

      <div className="relative p-6 sm:p-10 lg:p-14">
        {/* Top row: progress ring + heart dots */}
        <div className="flex items-center justify-between gap-4">
          <ProgressRing step={step} total={total} />

          <div className="flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => (
              <motion.span
                key={i}
                initial={false}
                animate={{
                  scale: i === step ? [1, 1.45, 1.25] : i < step ? 1.1 : 1,
                  rotate: i === step ? [0, -12, 10, 0] : 0,
                }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <Heart
                  size={16}
                  className={
                    i < step
                      ? 'fill-rose text-rose'
                      : i === step
                        ? 'fill-rose-soft text-rose'
                        : 'fill-none text-rose-soft'
                  }
                />
              </motion.span>
            ))}
          </div>
        </div>

        {/* Question — the visual hero of the card */}
        <motion.h3
          key={`question-${step}`}
          initial={{ opacity: 0, y: 16, rotate: -0.6 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.5, delay: 0.05, ease: EASE }}
          className="serif-display mt-8 text-center text-[2rem] leading-[1.35] text-ink [text-wrap:balance] sm:mt-10 sm:text-[2.9rem]"
        >
          {question.question}
        </motion.h3>

        <span aria-hidden="true" className="mx-auto mt-6 block h-px w-14 bg-gold/60" />

        {/* Options — big tappable tiles, slightly tilted, lift on hover */}
        <div className="mt-8 grid grid-cols-1 gap-3.5 sm:mt-10 sm:grid-cols-2 sm:gap-4">
          {question.options.map((option, i) => {
            const right = revealed && i === question.correct
            const wrong = revealed && i === picked && !right
            const dim = revealed && !right && !wrong
            const idle = !revealed
            const tilt = TILTS[i % TILTS.length]

            return (
              <motion.button
                key={option}
                type="button"
                onClick={() => onPick(i)}
                disabled={revealed}
                initial={false}
                animate={{
                  rotate:
                    revealed
                      ? right
                        ? [tilt, tilt * 0.3, tilt]
                        : wrong
                          ? [tilt, tilt * 1.6, tilt]
                          : tilt * 0.6
                      : tilt,
                  x: wrong ? [0, -7, 7, -4, 0] : 0,
                  scale: right ? [1, 1.05, 1] : 1,
                }}
                whileHover={idle ? { y: -6, rotate: 0, scale: 1.02 } : undefined}
                whileTap={idle ? { scale: 0.96, rotate: 0 } : undefined}
                transition={{ duration: 0.45, ease: EASE }}
                className={`group relative flex min-h-[88px] w-full items-center gap-4 rounded-[22px] border-2 px-4 py-5 text-start transition-colors duration-300 sm:px-5 ${
                  right
                    ? 'border-rose bg-rose-soft/50 text-wine shadow-[0_14px_30px_-18px_rgba(90,31,46,0.6)]'
                    : wrong
                      ? 'border-rose/70 bg-rose-soft/25 text-wine'
                      : dim
                        ? 'border-cream bg-cream/40 text-ink-soft/50 opacity-60'
                        : 'cursor-pointer border-rose-soft/70 bg-cream/40 text-ink shadow-[0_6px_18px_-14px_rgba(44,26,23,0.45)] hover:border-rose hover:bg-cream'
                }`}
              >
                {/* Letter badge */}
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-rose/15 font-serif text-xl transition-all duration-300 ${
                    right
                      ? 'rotate-[-6deg] bg-rose text-ivory shadow-md shadow-rose/20'
                      : wrong
                        ? 'rotate-[6deg] bg-wine text-ivory'
                        : 'bg-rose-soft/70 text-wine group-hover:-rotate-6 group-hover:bg-rose group-hover:text-ivory'
                  }`}
                >
                  {LETTERS[i] ?? i + 1}
                </span>

                <span className="flex-1 text-[1rem] font-medium leading-snug sm:text-[1.08rem]">
                  {option}
                </span>

                <AnimatePresence>
                  {right && (
                    <motion.span
                      initial={{ scale: 0, rotate: -50 }}
                      animate={{ scale: 1, rotate: 10 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 12 }}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose text-ivory"
                    >
                      <Check size={16} strokeWidth={3} />
                    </motion.span>
                  )}
                  {wrong && (
                    <motion.span
                      initial={{ scale: 0, rotate: 50 }}
                      animate={{ scale: 1, rotate: -8 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 12 }}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-wine text-ivory"
                    >
                      <X size={16} strokeWidth={3} />
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* Heart burst on a correct pick */}
                <HeartBurst active={right} />
              </motion.button>
            )
          })}
        </div>

        {/* Feedback + next — compact, single line, playful reaction */}
        <AnimatePresence>
          {revealed && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="mt-7 flex flex-col items-center justify-between gap-4 rounded-[20px] border border-rose-soft/60 bg-cream/60 px-5 py-4 sm:flex-row sm:gap-6 sm:px-6"
            >
              <div className="flex items-center gap-3">
                <motion.span
                  initial={{ scale: 0, rotate: isCorrect ? -30 : 30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 12 }}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ivory ${
                    isCorrect ? 'bg-rose' : 'bg-wine'
                  }`}
                >
                  {isCorrect ? (
                    <Heart size={18} className="fill-ivory" />
                  ) : (
                    <X size={18} strokeWidth={3} />
                  )}
                </motion.span>

                <div>
                  {/* Funny reaction capsule */}
                  <span
                    className={`inline-block -rotate-2 rounded-full px-3 py-0.5 text-sm font-medium ${
                      isCorrect ? 'bg-rose-soft text-wine' : 'bg-ink/10 text-wine'
                    }`}
                  >
                    {isCorrect ? reaction?.right ?? 'يا سلام!' : reaction?.wrong ?? 'أوووف...'}
                  </span>
                  <p className="mt-1.5 font-serif text-lg leading-snug text-ink-soft">
                    {question.feedback}
                  </p>
                </div>
              </div>

              <motion.button
                type="button"
                onClick={onNext}
                whileHover={{ scale: 1.05, y: -2, rotate: -1 }}
                whileTap={{ scale: 0.95 }}
                className="group inline-flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full bg-wine px-6 py-3 text-sm font-medium text-ivory shadow-[0_12px_24px_-12px_rgba(90,31,46,0.75)] transition-colors hover:bg-rose"
              >
                {last ? (
                  <>
                    <Check size={16} strokeWidth={2.6} />
                    {nextLastLabel ?? 'شوفي علامتك'}
                  </>
                ) : (
                  <>
                    {nextLabel ?? 'بعده'}
                    <ArrowLeft
                      size={16}
                      className="transition-transform duration-300 group-hover:-translate-x-1"
                    />
                  </>
                )}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
