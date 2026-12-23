
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { EASE } from '../utils/motion'
import SectionWrapper from './SectionWrapper'
import { useReducedMotion } from '../hooks/useReducedMotion'

const START_DATE = new Date(2024, 7, 20, 0, 0, 0)

function Heart({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.6 5 6 5c2 0 3.4 1.1 4 2.4C10.6 6.1 12 5 14 5c3.4 0 5.1 3.4 3.6 6.8C19.5 16.4 12 21 12 21z" />
    </svg>
  )
}

function getDuration(now) {
  let cursor = new Date(START_DATE)

  let years = now.getFullYear() - cursor.getFullYear()
  cursor.setFullYear(START_DATE.getFullYear() + years)

  if (cursor > now) {
    years--
    cursor = new Date(START_DATE)
    cursor.setFullYear(START_DATE.getFullYear() + years)
  }

  let months = 0

  while (months < 11) {
    const nextMonth = new Date(cursor)
    nextMonth.setMonth(nextMonth.getMonth() + 1)

    if (nextMonth > now) break

    cursor = nextMonth
    months++
  }

  let remaining = Math.max(0, now.getTime() - cursor.getTime())

  const days = Math.floor(remaining / 86400000)
  remaining %= 86400000

  const hours = Math.floor(remaining / 3600000)
  remaining %= 3600000

  const minutes = Math.floor(remaining / 60000)
  remaining %= 60000

  const seconds = Math.floor(remaining / 1000)

  return { years, months, days, hours, minutes, seconds }
}

function CounterUnit({ value, label, reduced, size = 'normal' }) {
  return (
    <div className="flex min-w-0 flex-col items-center">
      <motion.span
        key={value}
        initial={reduced ? false : { opacity: 0.4, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className={`font-serif tabular-nums leading-none tracking-tight text-[#4A2333] ${
          size === 'large'
            ? 'text-5xl sm:text-6xl'
            : 'text-2xl sm:text-3xl'
        }`}
      >
        {String(value).padStart(2, '0')}
      </motion.span>

      <span className="mt-2 text-[10px] tracking-[0.16em] text-[#947b69] sm:text-[11px]">
        {label}
      </span>
    </div>
  )
}

function RelationshipCounter({ reduced }) {
  const [duration, setDuration] = useState(() => getDuration(new Date()))

  useEffect(() => {
    const update = () => setDuration(getDuration(new Date()))

    update()
    const interval = window.setInterval(update, 1000)

    return () => window.clearInterval(interval)
  }, [])

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{
        duration: reduced ? 0 : 0.8,
        ease: EASE,
      }}
      className="mx-auto mt-8 w-full max-w-xl px-4 sm:mt-10"
      dir="rtl"
    >
      <div className="relative overflow-hidden rounded-[28px] border border-[#d9c5b2]/70 bg-[#fffdf9]/75 px-5 py-5 shadow-[0_12px_40px_rgba(74,35,51,0.055)] sm:px-10 sm:py-7">

        {/* Decorative details */}
        <span className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#e4c6c1]/20 blur-2xl" />
        <span className="absolute -bottom-10 -left-8 h-28 w-28 rounded-full bg-[#d9c5b2]/25 blur-2xl" />

        <div className="relative">

          {/* Gift kitten */}
          <motion.img
            src="/images/counter-cat.webp"
            alt="A little kitten bringing flowers and a gift"
            loading="lazy"
            initial={reduced ? false : { opacity: 0, y: 12, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{
              duration: reduced ? 0 : 0.8,
              ease: EASE,
              delay: 0.1,
            }}
            className="mx-auto -mt-1 mb-1 h-28 w-28 object-contain mix-blend-multiply sm:h-36 sm:w-36"
          />

          <div className="mb-5 flex items-center justify-center gap-3">
            <span className="h-px w-9 bg-[#c9ae9b]" />
            <p className="text-[11px] tracking-[0.2em] text-[#947b69]">
              AND STILL COUNTING
            </p>
            <span className="h-px w-9 bg-[#c9ae9b]" />
          </div>

          {/* Years & Months */}
          <div className="flex items-center justify-center gap-8 sm:gap-12">
            <CounterUnit
              value={duration.years}
              label="YEARS"
              reduced={reduced}
              size="large"
            />

            <span className="h-12 w-px bg-[#dfcec0]" />

            <CounterUnit
              value={duration.months}
              label="MONTHS"
              reduced={reduced}
              size="large"
            />
          </div>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#e5d8cc]" />
            <Heart className="h-3.5 w-3.5 text-[#b98086]" />
            <span className="h-px flex-1 bg-[#e5d8cc]" />
          </div>

          {/* Days */}
          <div className="flex flex-col items-center">
            <motion.span
              key={duration.days}
              initial={reduced ? false : { opacity: 0.5, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="font-serif text-5xl leading-none tracking-tight text-[#4A2333] sm:text-6xl"
            >
              {String(duration.days).padStart(2, '0')}
            </motion.span>

            <span className="mt-2 text-[10px] tracking-[0.2em] text-[#947b69]">
              DAYS TOGETHER
            </span>
          </div>

          {/* Live time */}
          <div className="mt-5 rounded-2xl bg-[#f7f0e9]/80 px-3 py-3 sm:px-6">
            <div className="flex items-center justify-center gap-3 sm:gap-7" dir="ltr">
              {[
                { value: duration.hours, label: 'HRS' },
                { value: duration.minutes, label: 'MIN' },
                { value: duration.seconds, label: 'SEC' },
              ].map((item, index) => (
                <div key={item.label} className="flex items-center gap-3 sm:gap-7">
                  <div className="flex min-w-[42px] flex-col items-center">
                    <motion.span
                      key={item.value}
                      initial={reduced ? false : { opacity: 0.5, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="font-serif text-2xl tabular-nums leading-none text-[#765b50] sm:text-3xl"
                    >
                      {String(item.value).padStart(2, '0')}
                    </motion.span>

                    <span className="mt-2 text-[9px] tracking-[0.15em] text-[#a28d7a]">
                      {item.label}
                    </span>
                  </div>

                  {index !== 2 && (
                    <span className="mb-4 text-lg font-light text-[#c7a5a0]">
                      :
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <p className="mt-4 text-center text-xs tracking-wide text-[#947b69]">
            Since August 20, 2024
          </p>
        </div>
      </div>
    </motion.div>
  )
}

function StoryHeader({ story, reduced }) {
  return (
    <div className="mx-auto w-full max-w-xl text-center" dir="rtl">
      <motion.h2
        initial={reduced ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: reduced ? 0 : 0.9, ease: EASE }}
        className="serif-display text-[2.6rem] leading-[1.15] text-ink sm:text-6xl lg:text-7xl"
      >
        <span className="relative inline-block px-2">
          <motion.span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-[0.34em] h-[0.26em] origin-right bg-[#d6a9ab]/55"
            initial={reduced ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{
              duration: reduced ? 0 : 0.8,
              ease: EASE,
              delay: 0.3,
            }}
          />
          <span className="relative">
            من وقتها وإحنا سوا
          </span>
        </span>
      </motion.h2>

      <motion.p
        initial={reduced ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{
          duration: reduced ? 0 : 0.8,
          ease: EASE,
          delay: 0.15,
        }}
        className="mx-auto mt-3 max-w-xs text-[15px] leading-[1.8] text-[#52443a] sm:max-w-sm sm:text-lg"
      >
        وكل يوم عم يضيف حكاية جديدة لحكايتنا.
      </motion.p>

      <div className="mt-6 w-full sm:mt-7">
        <svg
          viewBox="0 0 400 36"
          className="h-9 w-full text-[#b9955a]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M14 24 C 80 0, 130 40, 200 20 S 320 2, 384 12"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeDasharray="2 7"
            strokeLinecap="round"
          />
          <circle cx="14" cy="24" r="4" fill="currentColor" />
          <path
            d="M386 8 C374 -2 379 -12 386 -4 C393 -12 398 -2 386 8Z"
            fill="currentColor"
          />
        </svg>

        <div className="flex items-center justify-between text-sm text-[#8a6f45] sm:text-base">
          <span>٢٠ آب ٢٠٢٤</span>
          <span>حتى الآن</span>
        </div>
      </div>
    </div>
  )
}

export default function Story({ story }) {
  const reduced = useReducedMotion()

  return (
    <SectionWrapper
      id="story"
      tone="cream"
      className="overflow-hidden py-10 sm:py-16 lg:py-20"
    >
      <StoryHeader story={story} reduced={reduced} />

      <RelationshipCounter reduced={reduced} />

      {/* Original section footer */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{
          duration: reduced ? 0 : 0.9,
          ease: EASE,
        }}
        className="mt-10 flex flex-col items-center gap-4 sm:mt-14"
      >
        <div className="flex items-center gap-3 text-[#b9a27a]">
          <span className="h-px w-12 bg-current opacity-50" />
          <Heart className="h-3.5 w-3.5" />
          <span className="h-px w-12 bg-current opacity-50" />
        </div>

        <p className="serif-display text-center text-3xl leading-relaxed text-ink-soft sm:text-4xl">
          {story.closing || 'وكل هاد... ولسّا أحلى الأيام جايّة.'}
        </p>
      </motion.div>
    </SectionWrapper>
  )
}
