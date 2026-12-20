// Shared Framer Motion variants & easing.
// Every component imports from here so the motion language stays consistent.

export const EASE = [0.22, 1, 0.36, 1] // signature "soft expo out"
export const EASE_IN_OUT = [0.65, 0, 0.35, 1]

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
}

export const fadeIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 1.1, ease: EASE } },
}

export const revealMask = {
  hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
  show: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.3, ease: EASE } },
}

export const imageReveal = {
  hidden: { scale: 1.18, opacity: 0.35 },
  show: { scale: 1, opacity: 1, transition: { duration: 1.6, ease: EASE } },
}

export const stagger = (delayChildren = 0, staggerChildren = 0.1) => ({
  hidden: {},
  show: { transition: { delayChildren, staggerChildren } },
})

export const letterReveal = {
  hidden: { y: '110%', rotate: 4 },
  show: { y: '0%', rotate: 0, transition: { duration: 0.95, ease: EASE } },
}

export const viewportOnce = { once: true, amount: 0.25 }
export const viewportSoft = { once: true, amount: 0.15 }
