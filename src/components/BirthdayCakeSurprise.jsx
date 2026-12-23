
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Sparkles, RotateCcw } from 'lucide-react'
import { EASE, viewportSoft } from '../utils/motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'
import { useCakeCelebration } from '../hooks/useCakeCelebration'
import SectionWrapper from './SectionWrapper'
import CakeStage from './CakeStage'

const fillName = (text, name) =>
  String(text ?? '').replace(/\{name\}/g, name ?? '')

function PartyBackdrop({ reduced }) {
  const stars = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        left: `${(i * 37 + 6) % 94}%`,
        top: `${(i * 29 + 8) % 82}%`,
        size: i % 4 === 0 ? 15 : 10,
        delay: (i % 6) * 0.5,
        duration: 3.6 + (i % 4) * 0.9,
        rotate: (i * 47) % 360,
      })),
    [],
  )

  const dots = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        left: `${(i * 61 + 12) % 92}%`,
        top: `${(i * 43 + 14) % 80}%`,
        size: 5 + (i % 3) * 2.5,
        color: ['bg-rose/70', 'bg-gold/70', 'bg-rose-soft', 'bg-wine/70'][i % 4],
        delay: (i % 5) * 0.6,
        duration: 6 + (i % 3) * 1.2,
      })),
    [],
  )

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-28 top-10 h-[26rem] w-[26rem] rounded-full bg-rose-soft/45 blur-3xl" />
      <div className="absolute -right-24 top-1/3 h-[24rem] w-[24rem] rounded-full bg-gold/15 blur-3xl" />
      <div className="absolute left-1/2 top-[58%] h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ivory/85 blur-3xl" />
      <div className="absolute -bottom-20 left-10 h-72 w-72 rounded-full bg-cream blur-3xl" />

      {stars.map((s, i) => (
        <motion.span
          key={`s-${i}`}
          className="absolute text-gold/45"
          style={{ left: s.left, top: s.top }}
          animate={
            reduced
              ? undefined
              : {
                  opacity: [0.18, 0.72, 0.18],
                  scale: [1, 1.22, 1],
                  rotate: [s.rotate, s.rotate + 18, s.rotate],
                }
          }
          transition={{
            duration: s.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: s.delay,
          }}
        >
          <Sparkles size={s.size} strokeWidth={1.3} />
        </motion.span>
      ))}

      {dots.map((d, i) => (
        <motion.span
          key={`d-${i}`}
          className={`absolute rounded-full ${d.color} opacity-25`}
          style={{ left: d.left, top: d.top, width: d.size, height: d.size }}
          animate={
            reduced
              ? undefined
              : { y: [0, -9, 0], opacity: [0.14, 0.35, 0.14] }
          }
          transition={{
            duration: d.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: d.delay,
          }}
        />
      ))}
    </div>
  )
}

function GreetingDialog({
  hidden,
  recipient,
  reduced,
  onClose,
  onReplay,
  replayLabel,
  doneLabel,
}) {
  const closeRef = useRef(null)
  const prevFocus = useRef(null)

  useLockBodyScroll(true)

  useEffect(() => {
    prevFocus.current = document.activeElement
    closeRef.current?.focus?.()

    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      prevFocus.current?.focus?.()
    }
  }, [onClose])

  const certificateImage = `${import.meta.env.BASE_URL}images/Vintage%20Cat%20Celebration%20Certificate.png`

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={fillName(hidden.title, recipient)}
      dir="rtl"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#230b12]/60 px-3 py-5 backdrop-blur-sm sm:px-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <motion.div
        initial={
          reduced
            ? { opacity: 0 }
            : { opacity: 0, y: 20, scale: 0.96 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={
          reduced
            ? { opacity: 0 }
            : { opacity: 0, y: 12, scale: 0.97 }
        }
        transition={
          reduced
            ? { duration: 0.2 }
            : { type: 'spring', stiffness: 220, damping: 24 }
        }
        onClick={(e) => e.stopPropagation()}
        className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[28px] border border-gold/45 bg-ivory px-5 pb-6 pt-9 shadow-[0_40px_90px_-30px_rgba(27,8,14,0.72)] sm:px-8 sm:pb-8"
      >
        {/* Close button */}
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={doneLabel ?? 'إغلاق'}
          className="absolute left-3 top-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-gold/35 bg-ivory/90 text-wine/80 transition-colors hover:bg-wine hover:text-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <X size={16} strokeWidth={2} />
        </button>

        {/* Greeting heading */}
        {hidden.eyebrow && (
          <p className="eyebrow relative text-center text-gold">
            {hidden.eyebrow}
          </p>
        )}

        <h3 className="serif-display relative mt-2 text-center text-[1.8rem] leading-snug text-wine sm:text-[2.2rem]">
          {fillName(hidden.title, recipient)}
        </h3>

        <p className="relative mx-auto mt-3 max-w-xs text-center font-serif text-base italic leading-relaxed text-ink/90 sm:text-lg">
          {fillName(hidden.message, recipient)}
        </p>

        {/* Certificate image */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: reduced ? 0 : 0.7,
            ease: EASE,
            delay: 0.15,
          }}
          className="relative mx-auto mt-6 w-full max-w-[520px]"
        >
          <img
            src={certificateImage}
            alt="شهادة الاحتفال"
            draggable="false"
            className="block h-auto max-h-[48vh] w-full rounded-md object-contain shadow-[0_12px_35px_rgba(61,22,32,0.14)]"
          />
        </motion.div>

        {(hidden.signature || hidden.signedBy) && (
          <div className="relative mt-5 flex flex-col items-center gap-0.5">
            {hidden.signature && (
              <span className="font-serif text-xl italic text-wine">
                {hidden.signature}
              </span>
            )}
            {hidden.signedBy && (
              <span className="eyebrow text-[0.58rem] text-ink-soft/65">
                — {hidden.signedBy}
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="relative mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <motion.button
            type="button"
            onClick={onReplay}
            whileTap={{ scale: 0.97 }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold/50 bg-wine px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-[#4a1a26] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <RotateCcw size={14} strokeWidth={2} className="text-gold" />
            {replayLabel}
          </motion.button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex cursor-pointer items-center rounded-full border border-gold/40 px-5 py-2.5 text-sm text-ink-soft transition-colors hover:border-wine hover:text-wine focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            {doneLabel ?? 'إغلاق'}
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}

export default function BirthdayCakeSurprise({ cake }) {
  const reduced = useReducedMotion()
  const confettiRef = useRef(null)
  const cakeWrapRef = useRef(null)

  const state = useCakeCelebration({
    cake,
    reduced,
    confettiRef,
    cakeWrapRef,
  })

  const replayRef = useRef(state.replay)
  replayRef.current = state.replay

  const [dialogOpen, setDialogOpen] = useState(false)
  const [greetingSeen, setGreetingSeen] = useState(false)

  useEffect(() => {
    if (state.showHidden) {
      setDialogOpen(true)
      setGreetingSeen(true)
    }
  }, [state.showHidden])

  const closeDialog = useCallback(() => setDialogOpen(false), [])

  const restart = useCallback(() => {
    setDialogOpen(false)
    setGreetingSeen(false)
    replayRef.current?.()
  }, [])

  return (
    <SectionWrapper
      id="birthdayCake"
      tone="cream"
      className="relative overflow-hidden border-y border-gold/25 py-12 sm:py-16 lg:py-24"
      bleed
    >
      <PartyBackdrop reduced={reduced} />

      <div className="relative mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-14">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportSoft}
            transition={{ duration: 0.7, ease: EASE }}
            className="eyebrow flex items-center gap-3 text-gold"
          >
            <span className="block h-px w-8 bg-gold/60" />
            {cake.eyebrow}
            <span className="block h-px w-8 bg-gold/60" />
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportSoft}
            transition={{ duration: 0.85, ease: EASE, delay: 0.08 }}
            className="serif-display mt-2 text-[2.4rem] leading-tight text-ink sm:text-5xl lg:text-[4rem]"
          >
            {cake.title}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportSoft}
            transition={{ duration: 0.85, ease: EASE, delay: 0.16 }}
            className="mt-2.5 max-w-xl font-serif text-lg italic leading-snug text-ink-soft sm:text-2xl"
          >
            {fillName(cake.message, cake.recipient)}
          </motion.p>
        </div>

        {/* Spotlight card */}
        <div className="relative mt-5 sm:mt-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/15 blur-3xl"
          />

          <div className="relative mx-auto max-w-xl rounded-[36px] border border-gold/35 bg-ivory/80 px-3 pb-4 pt-2 shadow-[0_32px_70px_-38px_rgba(61,22,32,0.38)] backdrop-blur-[2px] sm:px-8 sm:pb-5">
            <CakeStage
              cake={cake}
              reduced={reduced}
              confettiRef={confettiRef}
              cakeWrapRef={cakeWrapRef}
              state={state}
            />
          </div>
        </div>

        {/* Reopen greeting button after closing */}
        <AnimatePresence>
          {greetingSeen && !dialogOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="mt-5 flex justify-center"
            >
              <button
                type="button"
                onClick={() => setDialogOpen(true)}
                className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-gold/55 bg-wine px-6 py-3 text-sm font-medium text-ivory shadow-[0_14px_28px_-14px_rgba(90,31,46,0.7)] transition-all hover:border-gold hover:bg-[#4a1a26] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                {cake.hidden?.eyebrow ?? 'افتحي الرسالة'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {dialogOpen && state.showHidden && (
          <GreetingDialog
            hidden={cake.hidden ?? {}}
            recipient={cake.recipient}
            reduced={reduced}
            onClose={closeDialog}
            onReplay={restart}
            replayLabel={cake.replayLabel}
            doneLabel={cake.doneLabel}
          />
        )}
      </AnimatePresence>
    </SectionWrapper>
  )
}
