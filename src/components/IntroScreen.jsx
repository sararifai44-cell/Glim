
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  LockKeyhole,
  LockKeyholeOpen,
  Heart,
  Sparkles,
  CircleHelp,
  X,
} from 'lucide-react'
import { EASE } from '../utils/motion'
import { useReducedMotion } from '../hooks/useReducedMotion'

const particles = [
  { x: '10%', y: '18%', size: 5, duration: 8, delay: 0 },
  { x: '85%', y: '15%', size: 4, duration: 10, delay: 1 },
  { x: '18%', y: '72%', size: 6, duration: 9, delay: 2 },
  { x: '90%', y: '68%', size: 5, duration: 11, delay: 0.5 },
  { x: '48%', y: '10%', size: 3, duration: 8, delay: 1.5 },
  { x: '72%', y: '85%', size: 4, duration: 12, delay: 2.5 },
  { x: '30%', y: '90%', size: 3, duration: 9, delay: 1 },
  { x: '95%', y: '42%', size: 4, duration: 10, delay: 3 },
]

const floatingHearts = [
  { x: '6%', y: '24%', size: 22, rotate: -14, driftX: 12, driftY: -24, duration: 8.5, delay: 0, color: 'text-[#DDA3A6]/80', filled: true },
  { x: '86%', y: '20%', size: 20, rotate: 16, driftX: -12, driftY: -22, duration: 10, delay: 1.1, color: 'text-[#4A2333]/40', filled: false },
  { x: '9%', y: '78%', size: 24, rotate: -10, driftX: 14, driftY: -28, duration: 11, delay: 1.9, color: 'text-[#4A2333]/45', filled: true },
  { x: '83%', y: '74%', size: 26, rotate: 12, driftX: -12, driftY: -26, duration: 9.5, delay: 0.7, color: 'text-[#DDA3A6]/85', filled: true },
  { x: '49%', y: '9%', size: 18, rotate: 8, driftX: 8, driftY: -16, duration: 8, delay: 1.5, color: 'text-[#B08D57]/70', filled: false },
  { x: '24%', y: '14%', size: 18, rotate: -18, driftX: 10, driftY: -18, duration: 10.5, delay: 2.3, color: 'text-[#DDA3A6]/75', filled: true },
  { x: '91%', y: '48%', size: 20, rotate: -8, driftX: -14, driftY: -22, duration: 12, delay: 2.8, color: 'text-[#4A2333]/35', filled: false },
  { x: '66%', y: '88%', size: 20, rotate: 14, driftX: -10, driftY: -20, duration: 9, delay: 1.7, color: 'text-[#DDA3A6]/80', filled: true },
  { x: '3%', y: '52%', size: 18, rotate: 10, driftX: 10, driftY: -18, duration: 9.5, delay: 2.1, color: 'text-[#B08D57]/65', filled: true },
]

const floatingStars = [
  { x: '16%', y: '38%', size: 18, rotate: 12, driftX: 8, driftY: -16, duration: 7.5, delay: 0.4, color: 'text-[#B08D57]/80' },
  { x: '82%', y: '36%', size: 16, rotate: -14, driftX: -9, driftY: -14, duration: 8.8, delay: 1.3, color: 'text-[#DDA3A6]/85' },
  { x: '22%', y: '86%', size: 20, rotate: 8, driftX: 10, driftY: -18, duration: 9.4, delay: 2.2, color: 'text-[#B08D57]/75' },
  { x: '76%', y: '12%', size: 17, rotate: -10, driftX: -7, driftY: -15, duration: 8.2, delay: 0.9, color: 'text-[#4A2333]/40' },
  { x: '56%', y: '92%', size: 15, rotate: 18, driftX: 6, driftY: -12, duration: 7.8, delay: 2.6, color: 'text-[#DDA3A6]/80' },
  { x: '4%', y: '66%', size: 16, rotate: -8, driftX: 9, driftY: -14, duration: 9.1, delay: 1.8, color: 'text-[#B08D57]/70' },
  { x: '94%', y: '62%', size: 18, rotate: 14, driftX: -10, driftY: -16, duration: 10.2, delay: 3.1, color: 'text-[#DDA3A6]/75' },
]

export default function IntroScreen({ gift, onOpen }) {
  const reduced = useReducedMotion()

  const [code, setCode] = useState('')
  const [error, setError] = useState(false)
  const [phase, setPhase] = useState('idle')
  const [showHint, setShowHint] = useState(false)

  const inputRef = useRef(null)
  const errorTimer = useRef(null)
  const openTimer = useRef(null)

  const { intro, recipient } = gift
  const secretCode = String(intro.secretCode || '').trim()
  const isOpening = phase === 'opening'

  useEffect(() => {
    return () => {
      window.clearTimeout(errorTimer.current)
      window.clearTimeout(openTimer.current)
    }
  }, [])

  const handleSuccess = () => {
    if (phase !== 'idle') return

    setPhase('opening')

    if (reduced) {
      onOpen()
      return
    }

    openTimer.current = window.setTimeout(() => {
      onOpen()
    }, 1150)
  }

  const handleChange = (event) => {
    if (phase !== 'idle') return

    const value = event.target.value
      .replace(/\D/g, '')
      .slice(0, 6)

    setCode(value)
    setError(false)

    window.clearTimeout(errorTimer.current)

    if (value.length === 6) {
      if (value === secretCode) {
        handleSuccess()
      } else {
        setError(true)

        errorTimer.current = window.setTimeout(() => {
          setCode('')
          setError(false)
          inputRef.current?.focus()
        }, 650)
      }
    }
  }

  const focusInput = () => {
    if (phase === 'idle') {
      inputRef.current?.focus()
    }
  }

  return (
    <AnimatePresence>
      {!isOpening || !reduced ? (
        <motion.div
          key="intro"
          dir="ltr"
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-[#F8F6F2] px-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: isOpening ? 0 : 1 }}
          transition={{
            duration: 0.8,
            delay: isOpening ? 0.8 : 0,
            ease: EASE,
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Unlock your gift"
        >
          {/* Background atmosphere */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(255,255,255,0.95),transparent_75%)]" />

          <motion.div
            className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#DDA3A6]/15 blur-[90px]"
            animate={reduced ? {} : {
              x: [0, 25, -10, 0],
              y: [0, 20, 35, 0],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          />

          <motion.div
            className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#B08D57]/10 blur-[100px]"
            animate={reduced ? {} : {
              x: [0, -20, 15, 0],
              y: [0, -25, -5, 0],
            }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Floating hearts */}
          {!reduced && floatingHearts.map((heart, index) => (
            <motion.div
              key={`heart-${index}`}
              aria-hidden="true"
              className={`pointer-events-none absolute drop-shadow-[0_2px_6px_rgba(74,35,51,0.12)] ${heart.color}`}
              style={{
                left: heart.x,
                top: heart.y,
              }}
              initial={{ opacity: 0, rotate: heart.rotate }}
              animate={{
                x: [0, heart.driftX, -heart.driftX * 0.5, 0],
                y: [0, heart.driftY, heart.driftY * 0.4, 0],
                rotate: [heart.rotate, heart.rotate + 9, heart.rotate - 7, heart.rotate],
                opacity: [0.55, 0.95, 0.65, 0.55],
                scale: [0.95, 1.12, 0.98, 0.95],
              }}
              transition={{
                duration: heart.duration,
                delay: heart.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <Heart
                size={heart.size}
                fill={heart.filled ? 'currentColor' : 'none'}
                strokeWidth={1.6}
              />
            </motion.div>
          ))}

          {/* Floating stars */}
          {!reduced && floatingStars.map((star, index) => (
            <motion.div
              key={`star-${index}`}
              aria-hidden="true"
              className={`pointer-events-none absolute drop-shadow-[0_2px_6px_rgba(176,141,87,0.16)] ${star.color}`}
              style={{
                left: star.x,
                top: star.y,
              }}
              initial={{ opacity: 0, rotate: star.rotate }}
              animate={{
                x: [0, star.driftX, -star.driftX * 0.5, 0],
                y: [0, star.driftY, star.driftY * 0.4, 0],
                rotate: [star.rotate, star.rotate + 22, star.rotate - 12, star.rotate],
                opacity: [0.45, 0.98, 0.55, 0.45],
                scale: [0.85, 1.2, 0.92, 0.85],
              }}
              transition={{
                duration: star.duration,
                delay: star.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <Sparkles size={star.size} strokeWidth={1.6} />
            </motion.div>
          ))}

          {/* Floating particles */}
          {!reduced && particles.map((particle, index) => (
            <motion.div
              key={index}
              className="pointer-events-none absolute rounded-full bg-[#B08D57]/35"
              style={{
                left: particle.x,
                top: particle.y,
                width: particle.size,
                height: particle.size,
              }}
              animate={{
                y: [0, -18, 0],
                opacity: [0.15, 0.65, 0.15],
                scale: [0.8, 1.2, 0.8],
              }}
              transition={{
                duration: particle.duration,
                delay: particle.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}

          {/* Main Card */}
          <motion.div
            className="relative z-10 w-full max-w-[390px]"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={
              isOpening
                ? {
                    opacity: 0,
                    scale: 2.8,
                    y: 0,
                  }
                : {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    x: error ? [-7, 7, -5, 5, 0] : 0,
                  }
            }
            transition={
              isOpening
                ? {
                    duration: 1.15,
                    ease: [0.76, 0, 0.24, 1],
                  }
                : {
                    duration: error ? 0.35 : 0.9,
                    ease: EASE,
                  }
            }
            style={{ transformOrigin: 'center center' }}
          >
            <div className="relative overflow-hidden rounded-[26px] border border-white/90 bg-[#F7F2EA] shadow-[0_22px_65px_-22px_rgba(74,35,51,0.28),0_5px_18px_rgba(74,35,51,0.07)]">

              {/* Burgundy top line */}
              <div className="h-[5px] w-full bg-[#4A2333]" />

              <div className="flex min-h-[345px] flex-col items-center justify-center px-6 py-7 sm:min-h-[370px] sm:px-10 sm:py-8">

                {/* Cat illustration with animated lock badge */}
                <motion.div
                  className="relative mb-4 flex h-[112px] w-[112px] items-center justify-center overflow-visible"
                  animate={
                    isOpening
                      ? { scale: 1.15, y: -5 }
                      : reduced
                        ? {}
                        : { y: [0, -3, 0] }
                  }
                  transition={
                    isOpening
                      ? { duration: 0.4 }
                      : {
                          duration: 4,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                  }
                >
                  <div className="h-full w-full overflow-hidden rounded-[24px]">
                    <img
                      src="/images/intro-cat.png"
                      alt="A little cat holding a bouquet"
                      loading="eager"
                      className="h-full w-full rounded-[24px] object-cover mix-blend-multiply"
                    />
                  </div>

                  {/* Small animated lock */}
                  <motion.div
                    className="absolute -bottom-1 -right-2 flex h-9 w-9 items-center justify-center rounded-full border border-[#E5D8CC] bg-[#F8F3EC] text-[#4A2333] shadow-[0_3px_10px_rgba(74,35,51,0.12)]"
                    animate={
                      isOpening
                        ? { scale: 1.25, rotate: -12 }
                        : { scale: 1, rotate: 0 }
                    }
                    transition={{ duration: 0.35 }}
                  >
                    <AnimatePresence mode="wait">
                      {isOpening ? (
                        <motion.div
                          key="unlocked"
                          initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
                          animate={{ opacity: 1, scale: 1, rotate: 0 }}
                          exit={{ opacity: 0 }}
                        >
                          <LockKeyholeOpen size={17} strokeWidth={1.7} />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="locked"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0, scale: 0.6 }}
                        >
                          <LockKeyhole size={17} strokeWidth={1.7} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </motion.div>

                {/* Heading */}
                <p className="font-serif text-[27px] italic leading-tight text-[#4A2333] sm:text-[30px]">
                  {intro.title || 'A Little Surprise'}
                </p>

                <p className="mt-2 text-center font-serif text-[13px] italic text-[#6E5A52]">
                  {intro.subtitle || `Made just for ${recipient} ❤️`}
                </p>

                {/* Instruction */}
                <p className="mt-8 text-center text-[9px] font-medium tracking-[0.17em] text-[#796B61] sm:text-[10px]">
                  {intro.instruction || 'ENTER YOUR SECRET CODE TO OPEN'}
                </p>

                {/* Six digit input */}
                <div
                  className="relative mt-5 w-full"
                  onClick={focusInput}
                >
                  <div
                    className="flex justify-center gap-[7px] sm:gap-[9px]"
                    aria-hidden="true"
                  >
                    {Array.from({ length: 6 }).map((_, index) => (
                      <motion.div
                        key={index}
                        animate={
                          error
                            ? { borderColor: '#C16A6A' }
                            : code.length === index && !isOpening
                              ? {
                                  borderColor: [
                                    'rgba(74,35,51,0.35)',
                                    'rgba(74,35,51,0.8)',
                                    'rgba(74,35,51,0.35)',
                                  ],
                                }
                              : {}
                        }
                        transition={{
                          duration: 1.5,
                          repeat: code.length === index && !error ? Infinity : 0,
                        }}
                        className={`
                          flex h-[43px] w-[39px] shrink-0 items-center justify-center
                          rounded-[9px] border bg-[#FBF8F3]
                          text-[19px] font-medium text-[#4A2333]
                          shadow-[0_2px_5px_rgba(74,35,51,0.04)]
                          transition-colors duration-200
                          sm:h-[47px] sm:w-[43px]
                          ${
                            code.length === index
                              ? 'border-[#4A2333]/60'
                              : 'border-[#D9C9C0]'
                          }
                          ${code[index] ? 'border-[#4A2333]/50' : ''}
                        `}
                      >
                        {code[index] ? (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.2 }}
                          >
                            {code[index]}
                          </motion.span>
                        ) : (
                          <span className="h-[5px] w-[5px] rounded-full bg-[#D9C9C0]" />
                        )}
                      </motion.div>
                    ))}
                  </div>

                  <input
                    ref={inputRef}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="off"
                    maxLength={6}
                    value={code}
                    onChange={handleChange}
                    disabled={phase !== 'idle'}
                    aria-label="Enter your six digit secret code"
                    className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
                  />
                </div>

                {/* Feedback */}
                <div className="mt-4 flex h-5 items-center justify-center">
                  <AnimatePresence mode="wait">
                    {error ? (
                      <motion.p
                        key="error"
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-[11px] text-[#A65B61]"
                      >
                        {intro.errorMessage || 'Not quite! Try again ❤️'}
                      </motion.p>
                    ) : isOpening ? (
                      <motion.p
                        key="success"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-[11px] text-[#4A2333]"
                      >
                        {intro.successMessage || 'You got it! ❤️'}
                      </motion.p>
                    ) : null}
                  </AnimatePresence>
                </div>

                {/* Hint */}
                <div className="mt-3 flex min-h-[25px] items-center justify-center">
                  <AnimatePresence mode="wait">
                    {showHint ? (
                      <motion.div
                        key="hint"
                        initial={{ opacity: 0, y: 7 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        className="flex items-center gap-2"
                      >
                        <p className="text-[11px] italic text-[#796B61]">
                          {intro.hint || 'Think of a special day ❤️'}
                        </p>

                        <button
                          type="button"
                          onClick={() => setShowHint(false)}
                          className="text-[#9B8279] transition hover:text-[#4A2333]"
                          aria-label="Hide hint"
                        >
                          <X size={12} />
                        </button>
                      </motion.div>
                    ) : (
                      <motion.button
                        key="hint-button"
                        type="button"
                        onClick={() => setShowHint(true)}
                        className="flex items-center gap-1.5 text-[10px] tracking-wide text-[#8C756C] transition-colors hover:text-[#4A2333]"
                        whileTap={{ scale: 0.96 }}
                      >
                        <CircleHelp size={12} strokeWidth={1.5} />
                        Need a hint?
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>

                {/* Bottom decoration */}
                <div className="mt-5 flex items-center gap-2 text-[#4A2333]">
                  <Heart size={10} fill="currentColor" strokeWidth={0} />
                  <span className="h-[3px] w-[3px] rotate-45 bg-[#B08D57]" />
                  <Heart size={10} fill="currentColor" strokeWidth={0} />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Footer */}
          <motion.p
            className="absolute bottom-8 left-0 right-0 text-center text-[9px] tracking-[0.12em] text-[#796B61]/70"
            animate={{ opacity: isOpening ? 0 : 1 }}
          >
            MADE WITH LOVE · GLIM
          </motion.p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
