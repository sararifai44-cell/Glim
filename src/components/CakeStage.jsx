import { useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { Flame, Wind } from 'lucide-react'
import { EASE, viewportSoft } from '../utils/motion'
import { useOnScreen } from '../hooks/useOnScreen'
import CakeSvg from './CakeSvg'
import ConfettiBurst from './ConfettiBurst'

function Star({ size, ...rest }) {
  return (
    <m.svg viewBox="0 0 24 24" width={size} height={size} {...rest}>
      <path d="M12 0 L14.2 9.8 L24 12 L14.2 14.2 L12 24 L9.8 14.2 L0 12 L9.8 9.8 Z" fill="currentColor" />
    </m.svg>
  )
}

export default function CakeStage({ cake, reduced, confettiRef, cakeWrapRef, state }) {
  const {
    candles,
    confettiColors,
    blown,
    litCount,
    allOut,
    celebrating,
    sparkles,
    celebrate,
    blowCandles,
    replay,
  } = state

  const [wishLocked, setWishLocked] = useState(false)
  // Flame flicker + cake shimmer pause while the cake is scrolled away.
  const [stageRef, onScreen] = useOnScreen()

  const shimmer = !reduced && !celebrating && onScreen
  const statusText = wishLocked ? 'تمني أمنية' : 'اضغطي على الكيكة لنبلش الاحتفال'

  const handleBlowCandles = () => {
    setWishLocked(true)
    blowCandles()
  }

  return (
    <>
      <ConfettiBurst ref={confettiRef} colors={confettiColors} />

      <m.div
        ref={stageRef}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportSoft}
        transition={{ duration: 0.85, ease: EASE, delay: 0.08 }}
        className="relative mx-auto mt-2 flex w-full max-w-[24rem] flex-col items-center sm:mt-3"
      >
        {/* sparkle pops */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <AnimatePresence>
            {sparkles.map((s) => (
              <Star
                key={s.id}
                size={s.size}
                className="absolute text-gold"
                style={{ left: `${s.left}%`, top: `${s.top}%` }}
                initial={{ opacity: 0, scale: 0, rotate: s.rotate }}
                animate={{ opacity: [0, 1, 1, 0], scale: [0, 1, 0.7, 0], rotate: s.rotate + 90 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.1, ease: 'easeOut', delay: s.delay }}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* clickable cake */}
        <m.button
          type="button"
          onClick={celebrate}
          whileHover={reduced ? undefined : { y: -3 }}
          whileTap={reduced ? undefined : { scale: 0.97 }}
          animate={
            reduced
              ? undefined
              : celebrating
                ? { rotate: [0, -2.4, 2.4, -1.6, 1.6, 0], scale: [1, 1.04, 1.02, 1.03, 1], y: [0, -8, 0] }
                : { rotate: 0, scale: 1, y: 0 }
          }
          transition={celebrating ? { duration: 0.9, ease: EASE } : { duration: 0.5, ease: EASE }}
          aria-label={statusText}
          className="group relative block w-full cursor-pointer touch-manipulation select-none rounded-[24px] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-cream"
        >
          <m.div
            animate={shimmer ? { rotate: [-1.2, 1.2, -1.2] } : { rotate: 0 }}
            transition={shimmer ? { duration: 6, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.4 }}
            className="origin-bottom transition-[filter] duration-500 group-hover:drop-shadow-[0_18px_26px_rgba(176,141,87,0.28)]"
          >
            <div ref={cakeWrapRef} className="aspect-[400/380] w-full">
              <CakeSvg candles={candles} colors={cake.colors} blown={blown} active={onScreen} />
            </div>
          </m.div>
        </m.button>

        {/* persistent wish/hint line */}
        <div className="relative mt-1 flex h-8 items-center justify-center">
          <p
            aria-live="polite"
            className={
              wishLocked
                ? 'font-serif text-2xl italic leading-none text-wine sm:text-[1.75rem]'
                : 'font-serif text-base italic leading-none text-ink-soft/75'
            }
          >
            {statusText}
          </p>
        </div>

        {/* controls */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <AnimatePresence>
            {allOut && (
              <m.button
                key="replay"
                type="button"
                onClick={replay}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.45, ease: EASE }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-gold/55 bg-[#3d1620] px-6 py-2.5 text-sm font-medium text-ivory shadow-[0_16px_32px_-16px_rgba(61,22,32,0.75)] transition-all hover:border-gold hover:bg-[#521d2b] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                {cake.replayLabel ?? 'شغّلي الشمعات'}
              </m.button>
            )}
          </AnimatePresence>

          {!allOut && (
            <m.button
              type="button"
              onClick={handleBlowCandles}
              whileHover={reduced ? undefined : { y: -2 }}
              whileTap={reduced ? undefined : { scale: 0.97 }}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-gold/65 bg-gradient-to-r from-wine via-[#581d2c] to-[#3d1620] px-7 py-2.5 text-sm font-medium text-ivory shadow-[0_16px_32px_-14px_rgba(61,22,32,0.68)] transition-all hover:border-gold hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              {cake.blowLabel ?? 'اطفي الشمعات'}
            </m.button>
          )}
        </div>

       
      </m.div>
    </>
  )
}