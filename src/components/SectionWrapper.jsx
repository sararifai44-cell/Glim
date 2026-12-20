import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { EASE, viewportSoft } from '../utils/motion'

/**
 * Decorative divider between two sections that share the same background.
 * A slim line + a tiny heart, framing a soft gradient so the chapter change
 * still feels obvious.
 */
export function SectionDivider({ tone = 'ivory', className = '' }) {
  const tones = {
    ivory: 'from-ivory via-rose-soft/40 to-ivory',
    cream: 'from-cream via-rose-soft/40 to-cream',
    wine: 'from-wine via-rose-soft/40 to-wine',
  }

  const isDark = tone === 'wine'

  return (
    <div
      aria-hidden="true"
      className={`relative flex h-24 w-full items-center justify-center overflow-hidden ${tone === 'cream' ? 'bg-cream' : tone === 'wine' ? 'bg-wine' : 'bg-ivory'} ${className}`}
    >
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${tones[tone]} opacity-60`} />

      <motion.div
        initial={{ opacity: 0, scaleX: 0.4 }}
        whileInView={{ opacity: 1, scaleX: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.9, ease: EASE }}
        className={`relative flex items-center gap-4 ${isDark ? 'text-rose-soft/70' : 'text-gold/70'}`}
      >
        <span className="h-px w-16 bg-current sm:w-28" />
        <Heart size={11} className="fill-current" />
        <span className="h-px w-16 bg-current sm:w-28" />
      </motion.div>
    </div>
  )
}

/**
 * Shared section shell.
 * - Gives every chapter a consistent max-width and vertical rhythm.
 * - `tone` switches between ivory / cream / wine backgrounds.
 * - Provides `id` for nav tracking.
 */
export default function SectionWrapper({
  id,
  tone = 'ivory',
  className = '',
  children,
  bleed = false,
}) {
  const tones = {
    ivory: 'bg-ivory text-ink',
    cream: 'bg-cream text-ink',
    wine: 'bg-wine text-ivory',
  }

  return (
    <section
      id={id}
      className={`relative isolate w-full ${tones[tone]} ${className}`}
    >
      <div className={bleed ? '' : 'mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-14'}>
        {children}
      </div>
    </section>
  )
}

/** Chapter label + title + optional intro used to open each section. */
export function SectionHeading({ eyebrow, title, intro, align = 'left', light = false, children }) {
  const centered = align === 'center'
  return (
    <div className={`${centered ? 'mx-auto items-center text-center' : 'items-start'} flex max-w-2xl flex-col`}>
      {eyebrow && (
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportSoft}
          transition={{ duration: 0.7, ease: EASE }}
          className={`eyebrow flex items-center gap-3 ${light ? 'text-rose-soft' : 'text-gold'}`}
        >
          <span className={`block h-px w-8 ${light ? 'bg-rose-soft/60' : 'bg-gold/60'}`} />
          {eyebrow}
          {centered && <span className={`block h-px w-8 ${light ? 'bg-rose-soft/60' : 'bg-gold/60'}`} />}
        </motion.p>
      )}
      {title && (
        <motion.h2
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportSoft}
          transition={{ duration: 0.9, ease: EASE, delay: 0.08 }}
          className={`serif-display mt-5 text-[2.6rem] sm:text-6xl lg:text-[4.4rem] ${light ? 'text-ivory' : 'text-ink'}`}
        >
          {title}
        </motion.h2>
      )}
      {intro && (
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportSoft}
          transition={{ duration: 0.9, ease: EASE, delay: 0.16 }}
          className={`mt-6 max-w-xl text-[0.98rem] leading-relaxed sm:text-base ${light ? 'text-ivory/70' : 'text-ink-soft'}`}
        >
          {intro}
        </motion.p>
      )}
      {children}
    </div>
  )
}
