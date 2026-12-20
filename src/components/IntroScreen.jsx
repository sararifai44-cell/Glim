import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { EASE } from '../utils/motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
import Envelope from './Envelope'

/**
 * Full-screen gift opening. The visitor clicks "Open Your Gift": the
 * seal breaks, the flap folds back, the card slides out, and the whole
 * scene lifts up into the main experience.
 */
export default function IntroScreen({ gift, onOpen }) {
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState('idle') // idle → opening → leaving
  const { intro, recipient, sender, occasion } = gift

  const handleOpen = () => {
    if (phase !== 'idle') return
    setPhase('opening')
    if (reduced) {
      onOpen()
      return
    }
    window.setTimeout(() => setPhase('leaving'), 1500)
    window.setTimeout(() => onOpen(), 2250)
  }

  const open = phase !== 'idle'

  return (
    <AnimatePresence>
      {phase !== 'leaving' && (
        <motion.div
          key="intro"
          dir="rtl"
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-ivory px-5 pb-12 pt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ y: '-100%', borderRadius: '0 0 50% 50% / 0 0 6% 6%' }}
          transition={{ duration: 0.9, ease: EASE }}
          role="dialog"
          aria-modal="true"
          aria-label="هديتك"
        >
          {/* soft light + editorial washes */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_18%,rgba(255,255,255,0.78)_0%,transparent_58%)]" />
          <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-rose-soft/35 blur-3xl" />
          <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-gold/15 blur-3xl" />

          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 0.2 }}
            className="eyebrow relative z-10 text-center text-gold"
          >
            {intro.eyebrow}
          </motion.p>

          {/* recipient name */}
          <div className="relative z-10 mt-2.5 text-center">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.35 }}
              className="font-serif text-base italic text-ink-soft/85 sm:text-lg"
            >
              {intro.recipientLabel}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.45 }}
              className="serif-display mt-0.5 text-5xl leading-tight text-wine sm:text-6xl md:text-7xl"
            >
              {recipient}
            </motion.h1>
          </div>

          {/* envelope */}
          <motion.div
            className="perspective-1200 relative z-10 mt-6 w-full max-w-[295px] sm:max-w-[350px]"
            initial={{ opacity: 0, y: 32, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, ease: EASE, delay: 0.55 }}
          >
            <Envelope
              coverImage={intro.coverImage}
              coverAlt={intro.coverAlt}
              sealLetter={sender.charAt(0)}
              signatureText={`${intro.signature}, ${sender}`}
              open={open}
            />
          </motion.div>

          {/* message + CTA */}
          <motion.div
            className="relative z-10 mt-6 flex flex-col items-center px-2 text-center"
            animate={open ? { opacity: 0, y: 14 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <p className="max-w-sm font-serif text-lg italic leading-snug text-ink-soft sm:text-2xl">
              {intro.message}
            </p>

            <motion.button
              type="button"
              onClick={handleOpen}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="group mt-5 inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-gold/55 bg-wine px-7 py-3.5 text-sm font-medium text-ivory shadow-[0_18px_36px_-16px_rgba(90,31,46,0.72)] transition-all hover:border-gold hover:bg-[#4a1a26] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              {intro.button}
              <ArrowLeft
                size={16}
                strokeWidth={1.7}
                className="text-gold transition-transform duration-300 group-hover:-translate-x-1"
              />
            </motion.button>
          </motion.div>

          <motion.span
            className="eyebrow absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[0.6rem] text-ink-soft/75"
            animate={open ? { opacity: 0 } : { opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            {occasion} · {sender} لـ {recipient}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}