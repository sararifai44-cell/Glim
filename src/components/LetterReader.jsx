
import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { EASE } from '../utils/motion'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'

const HAND = { fontFamily: "'Aref Ruqaa', 'Amiri', serif" }

export default function LetterReader({ letter, onClose }) {
  const closeRef = useRef(null)
  useLockBodyScroll(true)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  return (
    <motion.div
      className="fixed inset-0 z-[75] overflow-y-auto bg-[#241018]/85 px-4 py-12 backdrop-blur-md sm:px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      role="dialog"
      aria-modal="true"
      aria-label={letter.subject}
      onClick={onClose}
    >
      {/* Background atmosphere */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#9a5260]/15 blur-[110px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(10,3,6,0.4)_100%)]" />
      </div>

      {/* Close button outside the letter */}
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="إغلاق الرسالة"
        className="fixed right-5 top-5 z-[80] flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#faf5e9]/90 text-[#59443c] shadow-lg backdrop-blur-sm transition-all duration-300 hover:rotate-90 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a45e] sm:right-8 sm:top-8"
      >
        <X size={17} strokeWidth={1.5} />
      </button>

      {/* Letter container */}
      <div className="relative flex min-h-[calc(100vh-6rem)] items-center justify-center">
        <motion.article
          dir="rtl"
          initial={{ opacity: 0, y: 35, scale: 0.96, rotate: -0.5 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ duration: 0.65, ease: EASE }}
          onClick={(e) => e.stopPropagation()}
          className="relative my-auto w-full max-w-[570px] overflow-hidden rounded-[9px] border border-[#e8ddc9]/70 bg-[#faf6ec] px-7 pb-9 pt-9 shadow-[0_35px_90px_-25px_rgba(0,0,0,0.65)] sm:rounded-xl sm:px-12 sm:pb-11 sm:pt-11"
        >
          {/* Natural paper texture */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.11]"
            style={{
              backgroundImage:
                'radial-gradient(#a58b65 0.55px, transparent 0.55px)',
              backgroundSize: '6px 6px',
            }}
          />

          {/* Subtle writing lines */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, transparent 0px, transparent 35px, #c9bda9 36px)',
              backgroundPosition: '0 12px',
            }}
          />

          {/* Soft paper lighting */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/35 via-transparent to-[#d8c8aa]/10" />

          {/* Letter heading */}
          <div className="relative flex items-center justify-between gap-4 border-b border-[#cbbba0]/35 pb-5">
            <div className="flex flex-col gap-1">
              <span className="text-xs tracking-[0.16em] text-[#a48a60] sm:text-sm">
                {letter.label}
              </span>
              <span
                style={HAND}
                className="text-lg text-[#80715d]"
              >
                {letter.date}
              </span>
            </div>

            <span
              className="me-2 font-serif text-sm italic tracking-wider text-[#a48a60]/80"
              dir="ltr"
            >
              with love
            </span>
          </div>

          {/* Subject */}
          <motion.h3
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}
            className="serif-display relative mt-7 text-[2.15rem] leading-[1.4] text-[#35251f] sm:mt-8 sm:text-[2.8rem]"
          >
            {letter.subject}
          </motion.h3>

          {/* Small divider */}
          <div className="relative mt-3 h-px w-10 bg-[#b7955e]/60" />

          {/* Message paragraphs */}
          <div className="relative mt-6 space-y-4 sm:mt-7 sm:space-y-5">
            {letter.paragraphs.map((p, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.55,
                  ease: EASE,
                  delay: 0.25 + i * 0.12,
                }}
                className="font-serif text-[1.08rem] leading-[2] text-[#493a32] sm:text-[1.18rem] sm:leading-[2]"
              >
                {p}
              </motion.p>
            ))}
          </div>

          {/* Signature */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.5 }}
            className="relative mt-8 flex items-end justify-between pt-3 sm:mt-9"
          >
            <span className="font-serif text-xs italic tracking-wider text-[#aa9677]">
              yours, always.
            </span>

            <div className="flex items-center gap-2">
              <span
                style={HAND}
                className="text-2xl text-[#823b49] sm:text-3xl"
              >
                {letter.signature}
              </span>
              <span className="mb-1 text-xl text-[#a34d5b]">♡</span>
            </div>
          </motion.div>
        </motion.article>
      </div>
    </motion.div>
  )
}
