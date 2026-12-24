
import { useMemo, useState, useEffect } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { Heart, Star } from 'lucide-react'
import SectionWrapper, { SectionHeading } from './SectionWrapper'
import { useOnScreen } from '../hooks/useOnScreen'
import QuizCard from './QuizCard'
import QuizResult from './QuizResult'

/** Pick the result tier for a score percentage. */
function pickResult(results, percent) {
  if (!results) return null

  const tiers = [results.high, results.mid, results.low]
    .filter(Boolean)
    .sort((a, b) => b.threshold - a.threshold)

  return tiers.find((r) => percent >= r.threshold) ?? tiers[tiers.length - 1]
}

/** Decorative shapes scattered in the background — all from the site theme. */
function Backdrop() {
  // Idle loops only run while the quiz is on screen.
  const [ref, onScreen] = useOnScreen()
  const loop = onScreen
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Warm colour washes */}
      <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-rose-soft/40 blur-3xl" />
      <div className="absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-gold/15 blur-3xl" />
      <div className="absolute left-1/2 top-1/3 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-ivory/70 blur-3xl" />

      {/* Floating hearts */}
      {[
        { l: '6%', t: '20%', s: 26, d: 0 },
        { l: '90%', t: '28%', s: 20, d: 0.6 },
        { l: '12%', t: '74%', s: 18, d: 1.1 },
        { l: '88%', t: '78%', s: 24, d: 0.3 },
        { l: '48%', t: '8%', s: 14, d: 0.8 },
      ].map((h, i) => (
        <m.span
          key={`h-${i}`}
          className="absolute text-rose/30"
          style={{ left: h.l, top: h.t }}
          animate={loop ? { y: [0, -16, 0], rotate: [-14, 14, -14] } : undefined}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: h.d }}
        >
          <Heart size={h.s} className="fill-current" />
        </m.span>
      ))}

      {/* Twinkling stars */}
      {[
        { l: '8%', t: '52%', s: 18, d: 0.2 },
        { l: '92%', t: '54%', s: 16, d: 0.9 },
        { l: '78%', t: '10%', s: 22, d: 0.5 },
      ].map((s, i) => (
        <m.span
          key={`s-${i}`}
          className="absolute text-gold/40"
          style={{ left: s.l, top: s.t }}
          animate={loop ? { rotate: [0, 35, 0], scale: [1, 1.2, 1] } : undefined}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: s.d }}
        >
          <Star size={s.s} className="fill-current" />
        </m.span>
      ))}
    </div>
  )
}

/** Chapter Four — a playful little love quiz. */
export default function Quiz({ quiz }) {
  if (!quiz || !Array.isArray(quiz.questions) || quiz.questions.length === 0) {
    return null
  }

  return <QuizContent quiz={quiz} />
}

function QuizContent({ quiz }) {
  const questions = quiz.questions
  const [catRef, catOnScreen] = useOnScreen({ rootMargin: '80px' })

  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  // Reset quiz state if a different quiz is passed.
  useEffect(() => {
    setStep(0)
    setPicked(null)
    setScore(0)
    setDone(false)
  }, [quiz])

  const total = questions.length

  const percent = useMemo(
    () => (total ? Math.round((score / total) * 100) : 0),
    [score, total],
  )

  const result = pickResult(quiz.results, percent)
  const question = questions[step]

  const choose = (i) => {
    if (picked !== null || !question) return

    setPicked(i)

    if (i === question.correct) {
      setScore((s) => s + 1)
    }
  }

  const next = () => {
    if (step + 1 >= total) {
      setDone(true)
      return
    }

    setStep((s) => s + 1)
    setPicked(null)
  }

  const restart = () => {
    setStep(0)
    setPicked(null)
    setScore(0)
    setDone(false)
  }

  return (
    <SectionWrapper
      id="quiz"
      tone="cream"
      className="relative overflow-hidden py-24 sm:py-32 lg:py-40"
    >
      <Backdrop />

      <div className="relative mx-auto flex max-w-3xl flex-col items-center">

        {/* Quiz heading */}
        <SectionHeading
          eyebrow={quiz.eyebrow}
          title=""
          intro=""
          align="center"
        />

        {/* Centered title with cat on the opposite side */}
        <div ref={catRef} className="relative mt-5 w-full max-w-[680px]">

          {/* Cat meme — left side */}
          <m.div
            initial={{ opacity: 0, x: -18, rotate: -5, scale: 0.9 }}
            whileInView={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 top-1/2 z-10 w-[76px] -translate-y-1/2 sm:w-[108px] lg:w-[120px]"
          >
            <m.img
              src="/images/quiz-cat.webp"
              alt="A cat carefully reading the quiz"
              width={360}
              height={295}
              loading="lazy"
              decoding="async"
              className="h-auto w-full object-contain"
              animate={catOnScreen ? { y: [0, -4, 0] } : undefined}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          </m.div>

          {/* Title */}
          <m.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="serif-display mx-auto max-w-[500px] px-16 text-center text-[2.25rem] leading-[1.35] text-ink [text-wrap:balance] sm:px-24 sm:text-[3.1rem] lg:text-[3.4rem]"
          >
            {quiz.title}
          </m.h2>
        </div>

        {/* Subtitle */}
        {quiz.subtitle && (
          <m.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="mt-3 max-w-[520px] px-5 text-center font-serif text-base leading-relaxed text-ink-soft sm:mt-4 sm:text-lg"
          >
            {quiz.subtitle}
          </m.p>
        )}

        {/* Ornament between heading and card */}
        <m.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6 }}
          className="mt-10 flex items-center gap-3 text-gold"
        >
          <span className="h-px w-14 bg-current opacity-40" />
          <m.span
            animate={{ scale: [1, 1.25, 1], rotate: [0, 15, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Heart size={16} className="fill-rose text-rose" />
          </m.span>
          <span className="h-px w-14 bg-current opacity-40" />
        </m.div>

        {/* Quiz card */}
        <div className="relative mt-10 w-full">
          <AnimatePresence mode="popLayout">
            {!done ? (
              <QuizCard
                key={`q-${step}`}
                question={question}
                step={step}
                total={total}
                picked={picked}
                onPick={choose}
                onNext={next}
                reaction={quiz.reaction}
                nextLabel={quiz.next}
                nextLastLabel={quiz.nextLast}
              />
            ) : (
              <QuizResult
                key="result"
                score={score}
                total={total}
                result={result}
                labels={quiz.resultLabels}
                onRestart={restart}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </SectionWrapper>
  )
}
