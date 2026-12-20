
import { useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MailOpen } from 'lucide-react'
import { EASE, viewportOnce } from '../utils/motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
import SectionWrapper from './SectionWrapper'
import LetterReader from './LetterReader'

// Handwritten Arabic face (Aref Ruqaa from Google Fonts), same as the other sections.
const HAND = { fontFamily: "'Aref Ruqaa', 'Amiri', serif" }

// Slight tilt per envelope, like they were dropped on a table.
const TILTS = [-0.8, 0.7, -0.5]

const PAPER_NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E\")"

/* -------------------------------------------------------------------------- */
/*  Wax seal (red when sealed, gold once the letter has been read)            */
/* -------------------------------------------------------------------------- */

const SEAL_PATH = (() => {
  const points = 36
  const radius = (i) =>
    28 + Math.sin(i * 2.1) * 1.5 + Math.cos(i * 3.7) * 1.1 + Math.sin(i * 5.3) * 0.5
  let d = ''
  for (let i = 0; i <= points; i++) {
    const a = (i / points) * Math.PI * 2
    const r = radius(i % points)
    const x = 32 + Math.cos(a) * r
    const y = 32 + Math.sin(a) * r
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)} `
  }
  return `${d}Z`
})()

const HEART =
  'M32 44 C 18 35 21 24 28 24 C 30 24 31.4 25 32 26.5 C 32.6 25 34 24 36 24 C 43 24 46 35 32 44Z'

/** Wax seal with an embossed heart. `opened` turns it gold (letter already read). */
function WaxSeal({ opened = false, className = 'h-14 w-14' }) {
  const id = useId().replace(/:/g, '')
  const light = opened ? '#e3c77f' : '#bd4453'
  const dark = opened ? '#9a7733' : '#5a1423'
  const heart = opened ? '#8a6a2c' : '#8c2a3a'

  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} drop-shadow-[0_6px_8px_rgba(20,6,10,0.45)]`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`seal-${id}`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      </defs>
      <path d={SEAL_PATH} fill={`url(#seal-${id})`} />
      <circle
        cx="32"
        cy="32"
        r="21"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.4"
      />
      <path d={HEART} fill={heart} stroke="rgba(0,0,0,0.28)" strokeWidth="0.8" />
      <path
        d="M26.5 27.2 q2.2 -2.2 4.2 0"
        fill="none"
        stroke="rgba(255,255,255,0.4)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  Header: a postage stamp that "lands", plus a postmark                     */
/* -------------------------------------------------------------------------- */

function Stamp({ reduced }) {
  return (
    <motion.span
      aria-hidden="true"
      initial={reduced ? false : { opacity: 0, scale: 1.35, rotate: -14 }}
      whileInView={{ opacity: 1, scale: 1, rotate: -3 }}
      viewport={viewportOnce}
      transition={{ type: 'spring', stiffness: 170, damping: 14, delay: 0.1 }}
      className="block drop-shadow-[0_6px_8px_rgba(0,0,0,0.35)]"
      style={{
        padding: '5px',
        backgroundImage:
          'radial-gradient(circle at 5px 5px, transparent 3px, #f3e7d1 3.3px)',
        backgroundSize: '10px 10px',
        backgroundPosition: '-5px -5px',
      }}
    >
      <span className="flex h-[70px] w-[50px] flex-col items-center justify-center gap-1.5 bg-[#f3e7d1] outline outline-1 -outline-offset-[3px] outline-[#c9b58e]/70 sm:h-[80px] sm:w-[60px]">
        <svg viewBox="0 0 64 64" className="h-7 w-7 text-[#a33a4a] sm:h-8 sm:w-8" fill="currentColor">
          <path d="M32 52 C 10 38 14 18 25 18 C 28.5 18 31 20 32 23 C 33 20 35.5 18 39 18 C 50 18 54 38 32 52Z" />
        </svg>
        <span style={HAND} className="text-[11px] leading-none text-[#8a6f45]">
          بريد
        </span>
      </span>
    </motion.span>
  )
}

function Postmark({ reduced }) {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 80 40"
      className="h-8 w-16 text-rose-soft/60 sm:h-10 sm:w-20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      initial={reduced ? false : { opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={viewportOnce}
      transition={{ duration: 0.6, delay: 0.5 }}
    >
      {[6, 15, 24, 33].map((y) => (
        <path key={y} d={`M2 ${y} q10 -6 19 0 t19 0 t19 0 t19 0`} />
      ))}
    </motion.svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  Updated Letters Header                                                    */
/* -------------------------------------------------------------------------- */

function LettersHeader({ eyebrow, title, subtitle, reduced }) {
  return (
    <div className="mx-auto w-full max-w-2xl text-center" dir="rtl">
      {/* Postal details */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={{ duration: 0.7, ease: EASE }}
        className="mb-7 flex items-center justify-center gap-5 sm:mb-8"
      >
        <Stamp reduced={reduced} />
        <Postmark reduced={reduced} />
      </motion.div>

      {/* Chapter label */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={{ duration: 0.7, ease: EASE, delay: 0.12 }}
        className="mb-4 flex items-center justify-center gap-3"
      >
        <span className="h-px w-8 bg-[#d4b98d]/50 sm:w-12" />
        <span className="text-sm tracking-[0.12em] text-[#e4cda9] sm:text-base">
          {eyebrow}
        </span>
        <span className="h-px w-8 bg-[#d4b98d]/50 sm:w-12" />
      </motion.div>

      {/* Main title */}
      <motion.h2
        initial={reduced ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
        className="serif-display text-[2.6rem] leading-[1.3] text-ivory sm:text-6xl lg:text-7xl"
      >
        {title}
      </motion.h2>

      {/* Subtitle */}
      <motion.p
        initial={reduced ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={{ duration: 0.8, ease: EASE, delay: 0.35 }}
        className="mx-auto mt-4 max-w-sm text-base leading-[1.9] text-rose-soft [text-wrap:balance] sm:mt-5 sm:text-lg"
      >
        {subtitle}
      </motion.p>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  A sealed envelope: tap the wax seal to open the letter                    */
/* -------------------------------------------------------------------------- */

function LetterCard({ letter, index, opened, onOpen, reduced }) {
  const tilt = TILTS[index % TILTS.length]

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={`${letter.label}: ${letter.subject}`}
      initial={reduced ? false : { opacity: 0, y: 30, rotate: tilt * 3 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      whileHover={reduced ? undefined : { y: -6, rotate: 0 }}
      whileTap={reduced ? undefined : { scale: 0.98 }}
      viewport={viewportOnce}
      transition={{ duration: 0.85, ease: EASE, delay: index * 0.12 }}
      className="group relative block w-full cursor-pointer overflow-hidden rounded-[4px] border border-[#e4d5b8] bg-[#f8f1e3] text-center shadow-[0_2px_4px_rgba(0,0,0,0.25),0_26px_50px_-24px_rgba(0,0,0,0.65)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e3cfa6]"
    >
      {/* Paper grain */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.1] mix-blend-multiply"
        style={{ backgroundImage: PAPER_NOISE }}
      />

      {/* Envelope flap */}
      <svg
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="relative block h-16 w-full"
        aria-hidden="true"
      >
        <path d="M0 0 L50 38 L100 0 Z" fill="#efe3cb" />
        <path
          d="M0 0 L50 38 L100 0"
          fill="none"
          stroke="#d6c3a1"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Wax seal on the tip of the flap */}
      <span
        className="absolute left-1/2 z-10 -translate-x-1/2 transition-transform duration-500 group-hover:rotate-12"
        style={{ top: '33px' }}
      >
        <WaxSeal opened={opened} />
      </span>

      <span className="relative block px-6 pb-7 pt-10 sm:px-7">
        <span className="block text-sm text-[#9b7a3f] sm:text-base">
          {letter.label}
        </span>

        <span className="serif-display mt-2 block text-[1.9rem] leading-[1.35] text-ink sm:text-[2.1rem]">
          {letter.subject}
        </span>

        <span style={HAND} className="mt-1 block text-lg text-[#7a6a58]">
          {letter.date}
        </span>

        <span className="mx-auto mt-4 block h-px w-12 bg-[#cdbb97]" />

        <span
          style={HAND}
          className="mt-4 inline-flex items-center gap-2 text-lg text-wine transition-colors group-hover:text-[#8c2a3a]"
        >
          <MailOpen size={17} strokeWidth={1.6} aria-hidden="true" />
          {opened ? 'اقرأها مرة تانية' : 'افتح الرسالة'}
        </span>
      </span>
    </motion.button>
  )
}

/* -------------------------------------------------------------------------- */
/*  Section                                                                   */
/* -------------------------------------------------------------------------- */

/** Chapter Three: sealed letters, and a note that appears once all are read. */
export default function Letters({ letters }) {
  const items = letters.items
  const reduced = useReducedMotion()
  const [openIndex, setOpenIndex] = useState(null)
  const [read, setRead] = useState(() => new Set())
  const triggerRef = useRef(null)
  const allRead = items.length > 0 && read.size >= items.length

  const open = (i, e) => {
    triggerRef.current = e.currentTarget
    setOpenIndex(i)
    setRead((prev) => new Set(prev).add(i))
  }

  const close = () => {
    setOpenIndex(null)
    triggerRef.current?.focus?.()
  }

  return (
    <SectionWrapper
      id="letters"
      tone="wine"
      className="overflow-hidden py-14 sm:py-24 lg:py-28"
    >
      <div className="relative">
        {/* Warm glow behind the envelopes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/3 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-[#a33a4a]/25 blur-3xl"
        />

        <div className="relative">
          <LettersHeader
            eyebrow={letters.eyebrow}
            title={letters.title}
            subtitle={letters.subtitle}
            reduced={reduced}
          />

          <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-6 sm:mt-14 md:grid-cols-3 md:gap-6">
            {items.map((letter, i) => (
              <LetterCard
                key={letter.label}
                letter={letter}
                index={i}
                reduced={reduced}
                opened={read.has(i)}
                onOpen={(e) => open(i, e)}
              />
            ))}
          </div>

          <AnimatePresence>
            {allRead && (
              <motion.p
                initial={reduced ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.3 }}
                style={HAND}
                className="mx-auto mt-12 max-w-xl text-center text-3xl leading-snug text-rose-soft [text-wrap:balance] sm:mt-14 sm:text-4xl"
              >
                {letters.closingNote}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {openIndex !== null && (
          <LetterReader letter={items[openIndex]} onClose={close} />
        )}
      </AnimatePresence>
    </SectionWrapper>
  )
}
