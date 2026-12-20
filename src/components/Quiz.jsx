
import { useMemo, useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, Star, Sparkle } from 'lucide-react'
import SectionWrapper, { SectionHeading } from './SectionWrapper'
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
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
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
        <motion.span
          key={`h-${i}`}
          className="absolute text-rose/30"
          style={{ left: h.l, top: h.t }}
          animate={{ y: [0, -16, 0], rotate: [-14, 14, -14] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: h.d }}
        >
          <Heart size={h.s} className="fill-current" />
        </motion.span>
      ))}

      {/* Twinkling stars */}
      {[
        { l: '8%', t: '52%', s: 18, d: 0.2 },
        { l: '92%', t: '54%', s: 16, d: 0.9 },
        { l: '78%', t: '10%', s: 22, d: 0.5 },
      ].map((s, i) => (
        <motion.span
          key={`s-${i}`}
          className="absolute text-gold/40"
          style={{ left: s.l, top: s.t }}
          animate={{ rotate: [0, 35, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: s.d }}
        >
          <Star size={s.s} className="fill-current" />
        </motion.span>
      ))}
    </div>
  )
}

/** Chapter Four — a playful little love quiz. */
export default function Quiz({ quiz }) {
  // Prevent the component from crashing if quiz data is missing.
  if (!quiz || !Array.isArray(quiz.questions) || quiz.questions.length === 0) {
    return null
  }

  return <QuizContent quiz={quiz} />
}

function QuizContent({ quiz }) {
  const questions = quiz.questions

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
        <SectionHeading
          eyebrow={quiz.eyebrow}
          title={quiz.title}
          intro={quiz.subtitle}
          align="center"
        />

        {/* Ornament between heading and card */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6 }}
          className="mt-10 flex items-center gap-3 text-gold"
        >
          <span className="h-px w-14 bg-current opacity-40" />
          <motion.span
            animate={{ scale: [1, 1.25, 1], rotate: [0, 15, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Heart size={16} className="fill-rose text-rose" />
          </motion.span>
          <span className="h-px w-14 bg-current opacity-40" />
        </motion.div>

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