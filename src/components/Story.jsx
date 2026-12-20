import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { EASE } from '../utils/motion'
import SectionWrapper from './SectionWrapper'
import { useReducedMotion } from '../hooks/useReducedMotion'

const SLIDE_MS = 5000

// Same handwritten Arabic face used in the gallery (Aref Ruqaa from Google Fonts).
const HAND = { fontFamily: "'Aref Ruqaa', 'Amiri', serif" }

// Edit these, or pass them inside `story`.
const LABELS = {
  footer: 'ولسا بنكمّل...',
  ask: 'تذكّرت؟',
  last: 'يلا، شو منستنى؟',
  closing: 'وكل هاد... ولسّا أحلى الأيام جايّة.',
}

const ar = (n, pad = 0) =>
  n.toLocaleString('ar-EG', {
    minimumIntegerDigits: pad || 1,
    useGrouping: false,
  })

const slide = {
  enter: (d) => ({ opacity: 0, scale: 1.06, x: d > 0 ? 28 : -28 }),
  center: { opacity: 1, scale: 1, x: 0 },
  exit: (d) => ({ opacity: 0, scale: 1.02, x: d > 0 ? -20 : 20 }),
}

function Heart({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.6 5 6 5c2 0 3.4 1.1 4 2.4C10.6 6.1 12 5 14 5c3.4 0 5.1 3.4 3.6 6.8C19.5 16.4 12 21 12 21z" transform="translate(1 -.5)" />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  Header: centred, a "postmark" label, highlighter title and a route line   */
/*  from the first memory to the last (different from the gallery header).    */
/* -------------------------------------------------------------------------- */

function RouteLine({ from, to, reduced }) {
  const clipId = `route-${useId().replace(/:/g, '')}`
  return (
    <div dir="rtl" className="mt-6 w-full sm:mt-7">
      <svg
        viewBox="0 0 400 36"
        className="h-9 w-full overflow-visible text-[#b9955a]"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <motion.rect
              x="0"
              y="-10"
              height="60"
              initial={reduced ? { width: 400 } : { width: 0 }}
              whileInView={{ width: 400 }}
              viewport={{ once: true }}
              transition={{ duration: reduced ? 0 : 2, ease: EASE, delay: 0.4 }}
            />
          </clipPath>
        </defs>

        {/* Flipped so the journey starts on the right (Arabic reading order) */}
        <g transform="translate(400 0) scale(-1 1)" clipPath={`url(#${clipId})`}>
          <path
            d="M14 24 C 80 0, 130 40, 200 20 S 320 2, 384 12"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeDasharray="2 7"
            strokeLinecap="round"
          />
          <circle cx="14" cy="24" r="5.5" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="14" cy="24" r="2.1" fill="currentColor" />
          <path
            transform="translate(386 8) scale(0.85)"
            d="M0 8 C -12 -2 -7 -12 0 -4 C 7 -12 12 -2 0 8Z"
            className="text-wine"
            fill="currentColor"
            opacity="0.85"
          />
        </g>
      </svg>

      {(from || to) && (
        <div
          style={HAND}
          className="-mt-0.5 flex items-center justify-between text-base text-[#8a6f45] sm:text-lg"
        >
          <span>{from}</span>
          <span>{to}</span>
        </div>
      )}
    </div>
  )
}

function StoryHeader({ title, intro, from, to, reduced }) {
  return (
    <div className="mx-auto w-full max-w-xl text-center" dir="rtl">
      {/* Title with a rose highlighter stroke behind the lower part of the letters */}
      <motion.h2
        initial={reduced ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: reduced ? 0 : 0.9, ease: EASE, delay: 0.1 }}
        className="serif-display text-[2.6rem] leading-[1.15] text-ink sm:text-6xl lg:text-7xl"
      >
        <span className="relative inline-block px-2">
          <motion.span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-[0.34em] h-[0.26em] origin-right bg-[#d6a9ab]/55"
            initial={reduced ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: reduced ? 0 : 0.8, ease: EASE, delay: 0.5 }}
          />
          <span className="relative">{title}</span>
        </span>
      </motion.h2>

      <motion.p
        initial={reduced ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: reduced ? 0 : 0.8, ease: EASE, delay: 0.25 }}
        className="mx-auto mt-3 max-w-xs text-[15px] leading-[1.8] text-[#52443a] [text-wrap:balance] sm:mt-3 sm:max-w-sm sm:text-lg"
      >
        {intro}
      </motion.p>

      <RouteLine from={from} to={to} reduced={reduced} />
    </div>
  )
}

export default function Story({ story }) {
  const [[active, dir], setPage] = useState([0, 0])
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const reduced = useReducedMotion()

  const moments = story.moments
  const current = moments[active]
  const total = moments.length

  const labels = {
    note: story.noteLabel ?? LABELS.note,
    footer: story.footerNote ?? LABELS.footer,
    ask: story.askLine ?? LABELS.ask,
    last: story.lastLine ?? LABELS.last,
    closing: story.closing ?? LABELS.closing,
  }

  const go = (to, d) => setPage([(to + total) % total, d])
  const next = () => go(active + 1, 1)
  const previous = () => go(active - 1, -1)

  const autoplay = !reduced && total > 1
  const paused = userPaused || hovered || focused || dragging

  const transition = reduced
    ? { duration: 0 }
    : { duration: 0.7, ease: EASE }

  return (
    <SectionWrapper
      id="story"
      tone="cream"
      className="overflow-hidden py-12 sm:py-20 lg:py-28"
    >
      {/* Progress fill animation, driven by CSS so it can be paused */}
      <style>{`@keyframes story-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>

      <StoryHeader
        title={story.title}
        intro={story.intro}
        from={moments[0]?.date}
        to={total > 1 ? moments[total - 1]?.date : undefined}
        reduced={reduced}
      />

      <div className="mx-auto mt-7 w-full max-w-6xl sm:mt-10">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* ------------------------------------------------------------ */}
          {/*  Photo slider                                                */}
          {/* ------------------------------------------------------------ */}
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="ذكرياتنا"
            className="relative min-w-0 lg:col-span-7"
            // Only real mice pause on hover; on phones a tap would otherwise
            // leave the slider paused forever.
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            onFocus={() => setFocused(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)
            }}
          >
            {/* Photo frame (same paper feel as the gallery) */}
            <div className="relative mx-auto w-[97%] -rotate-[1deg] bg-[#fffefa] p-2 shadow-[0_2px_4px_rgba(44,26,23,0.12),0_28px_55px_-28px_rgba(44,26,23,0.5)] sm:p-3 lg:-rotate-[1.2deg]">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#e8dfd1] sm:aspect-[16/10]">
                {/* Swipeable image layer */}
                <motion.div
                  className="absolute inset-0 cursor-grab active:cursor-grabbing"
                  style={{ touchAction: 'pan-y' }}
                  drag={total > 1 ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.25}
                  dragSnapToOrigin
                  onDragStart={() => setDragging(true)}
                  onDragEnd={(_, { offset, velocity }) => {
                    setDragging(false)
                    if (offset.x < -70 || velocity.x < -500) next()
                    else if (offset.x > 70 || velocity.x > 500) previous()
                  }}
                >
                  <AnimatePresence mode="wait" custom={dir} initial={false}>
                    <motion.img
                      key={current.image}
                      src={current.image}
                      alt={current.alt}
                      draggable={false}
                      custom={dir}
                      variants={slide}
                      initial={reduced ? false : 'enter'}
                      animate="center"
                      exit={reduced ? undefined : 'exit'}
                      transition={transition}
                      className="absolute inset-0 h-full w-full select-none object-cover"
                    />
                  </AnimatePresence>
                </motion.div>

                {/* Legibility gradients */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/35 to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/35 to-transparent" />

                {/* Stories-style progress (also the navigation dots) */}
                <div
                  dir="rtl"
                  className="absolute inset-x-3 top-1.5 z-20 flex gap-1.5 sm:inset-x-4 sm:top-2"
                >
                  {moments.map((moment, index) => {
                    const done = index < active
                    const isActive = index === active
                    return (
                      <button
                        key={moment.title}
                        type="button"
                        onClick={() => go(index, index > active ? 1 : -1)}
                        aria-label={`انتقل إلى الذكرى ${ar(index + 1)}`}
                        aria-current={isActive}
                        className="group h-6 flex-1 py-2.5"
                      >
                        <span className="block h-[3px] overflow-hidden rounded-full bg-white/35 shadow-[0_0_2px_rgba(0,0,0,0.25)] transition-colors group-hover:bg-white/55">
                          {(done || isActive) && (
                            <span
                              key={isActive ? `active-${active}` : `done-${index}`}
                              className="block h-full origin-right rounded-full bg-white"
                              style={
                                isActive && autoplay
                                  ? {
                                      animation: `story-fill ${SLIDE_MS}ms linear forwards`,
                                      animationPlayState: paused
                                        ? 'paused'
                                        : 'running',
                                    }
                                  : undefined
                              }
                              onAnimationEnd={isActive ? next : undefined}
                            />
                          )}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {/* Arrows: in Arabic, "next" is on the left */}
                <button
                  type="button"
                  onClick={previous}
                  aria-label="الذكرى السابقة"
                  className="group absolute right-2.5 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/20 text-white/90 backdrop-blur-sm transition-all duration-300 hover:border-white/60 hover:bg-white/25 hover:text-white active:scale-95 sm:right-4 sm:h-12 sm:w-12"
                >
                  <ChevronRight
                    size={21}
                    strokeWidth={1.5}
                    className="transition-transform duration-300 group-hover:translate-x-0.5"
                  />
                </button>

                <button
                  type="button"
                  onClick={next}
                  aria-label="الذكرى التالية"
                  className="group absolute left-2.5 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/20 text-white/90 backdrop-blur-sm transition-all duration-300 hover:border-white/60 hover:bg-white/25 hover:text-white active:scale-95 sm:left-4 sm:h-12 sm:w-12"
                >
                  <ChevronLeft
                    size={21}
                    strokeWidth={1.5}
                    className="transition-transform duration-300 group-hover:-translate-x-0.5"
                  />
                </button>

                {/* Pause / play */}
                {autoplay && (
                  <div className="absolute bottom-3 right-3 z-20 sm:bottom-4 sm:right-4">
                    <button
                      type="button"
                      onClick={() => setUserPaused((v) => !v)}
                      aria-label={userPaused ? 'تشغيل العرض' : 'إيقاف العرض مؤقتاً'}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-black/25 text-white/95 backdrop-blur-sm transition hover:bg-black/40"
                    >
                      {userPaused ? (
                        <Play size={15} fill="currentColor" strokeWidth={0} />
                      ) : (
                        <Pause size={15} fill="currentColor" strokeWidth={0} />
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Washi tape on the frame */}
              <div className="pointer-events-none absolute -top-3 right-10 z-30 h-6 w-20 rotate-[6deg] bg-[#d6a9ab]/70 shadow-[0_2px_4px_rgba(65,48,30,0.12)] backdrop-blur-[1px] sm:-top-4 sm:h-7 sm:w-24" />
            </div>
          </div>

          {/* ------------------------------------------------------------ */}
          {/*  Memory paper (overlaps the photo on mobile so they connect) */}
          {/* ------------------------------------------------------------ */}
          <div
            className="relative mx-auto w-[92%] min-w-0 pt-5 sm:w-[86%] lg:col-span-5 lg:w-[92%] lg:ps-2"
            dir="rtl"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={
                  reduced
                    ? false
                    : {
                        opacity: 0,
                        y: 22,
                        rotate: active % 2 === 0 ? 2 : -2,
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                  rotate: active % 2 === 0 ? 0.8 : -0.8,
                }}
                exit={reduced ? undefined : { opacity: 0, y: -12, rotate: -1 }}
                transition={transition}
                className="relative"
              >
                {/* Top tape */}
                <div className="absolute -top-3 left-1/2 z-20 h-7 w-[76px] -translate-x-1/2 rotate-[-3deg] bg-[#c7ad79]/65 shadow-sm backdrop-blur-[1px]" />

                {/* Paper */}
                <div className="relative overflow-hidden border border-[#dfd1bb] bg-[#faf5eb] px-5 pb-8 pt-9 shadow-[0_2px_4px_rgba(44,26,23,0.08),0_22px_45px_-22px_rgba(44,26,23,0.35)] sm:px-7 sm:pb-9 sm:pt-10">
                  {/* Paper details */}
                  <div className="pointer-events-none absolute inset-0 opacity-40">
                    <div className="absolute inset-x-0 top-0 h-px bg-white" />
                    <div className="absolute bottom-0 left-0 h-20 w-20 rounded-full bg-[#e9d9bc]/30 blur-2xl" />
                  </div>

                  {/* Header */}
                  <div className="relative">
                    <span
                      style={HAND}
                      className="text-lg text-[#8a6f45] sm:text-xl"
                    >
                      {labels.note}
                    </span>
                  </div>

                  {/* Date */}
                  <div className="relative mt-5 flex items-center gap-3">
                    <span className="h-px w-8 bg-gold" />
                    <span className="text-base text-[#8f754b] sm:text-lg">
                      {current.date}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="serif-display relative mt-4 text-[2.1rem] leading-[1.4] text-ink sm:mt-5 sm:text-4xl lg:text-[2.8rem]">
                    {current.title}
                  </h3>

                  <div className="relative mt-5 h-px w-12 bg-gold/60" />

                  {/* Description */}
                  <p className="relative mt-5 text-lg leading-[1.95] text-[#4a3d33] sm:mt-6 sm:text-xl sm:leading-[2]">
                    {current.description}
                  </p>

                  {/* Personal ending (handwritten, no fake italic on Arabic) */}
                  <p
                    style={HAND}
                    className="relative mt-6 flex items-center gap-2 text-2xl text-wine/85 sm:mt-7 sm:text-3xl"
                  >
                    <span>{active === total - 1 ? labels.last : labels.ask}</span>
                    <Heart className="h-4 w-4 shrink-0 text-wine/60" />
                  </p>

                  {/* Footer */}
                  <div className="relative mt-7 flex items-center justify-between border-t border-[#d9cbb6] pt-4">
                    <span style={HAND} className="text-base text-[#9b8157]">
                      {labels.footer}
                    </span>
                  </div>
                </div>

                {/* Bottom tape */}
                <div className="absolute -bottom-3 left-1/2 z-20 h-7 w-[76px] -translate-x-1/2 rotate-[2deg] bg-[#c7ad79]/65 shadow-sm backdrop-blur-[1px]" />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Closing line */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduced ? 0 : 0.8 }}
          className="mt-16 flex flex-col items-center gap-4 sm:mt-20"
        >
          <div
            aria-hidden="true"
            className="flex items-center gap-3 text-[#b9a27a]"
          >
            <span className="h-px w-12 bg-current opacity-50" />
            <Heart className="h-3.5 w-3.5" />
            <span className="h-px w-12 bg-current opacity-50" />
          </div>
          <p
            style={HAND}
            className="text-center text-3xl leading-relaxed text-ink-soft [text-wrap:balance] sm:text-4xl"
          >
            {labels.closing}
          </p>
        </motion.div>
      </div>
    </SectionWrapper>
  )
}