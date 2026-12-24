import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, LazyMotion, m, useReducedMotion } from 'framer-motion'
// The lightbox card is draggable, which needs framer's heavier feature bundle.
// Loading it only when the lightbox opens keeps it out of the initial JS.
const loadDragFeatures = () => import('framer-motion').then((mod) => mod.domMax)
import { EASE, viewportOnce } from '../utils/motion'
import SectionWrapper from './SectionWrapper'

/* -------------------------------------------------------------------------- */
/*  Config                                                                    */
/* -------------------------------------------------------------------------- */

// Gentle tilt suited for hanging polaroids (origin-top).
const TILTS = [-1.5, 1.2, -0.8, 1.5, -1.2, 0.9]

// Washi tape: subtle corner accents.
const TAPES = [
  { bg: 'bg-[#c9b58e]/75', rot: -7 },
  { bg: 'bg-[#d6a9ab]/75', rot: 5 },
  { bg: 'bg-[#b7c1a0]/75', rot: -3 },
  { bg: 'bg-[#c9b58e]/75', rot: 8 },
  { bg: 'bg-[#d6a9ab]/75', rot: -5 },
  { bg: 'bg-[#b7c1a0]/75', rot: 4 },
]

// Edit these if you want different wording (or pass them inside `gallery`).
const LABELS = {
  album: 'مجموعة من اللحظات',
  footerStart: 'ذكرياتنا الصغيرة',
  footerEnd: 'للأبد وأكثر',
}

// Big faint numeral behind the title (matches "الفصل الثاني"). Pass gallery.chapterNumber to override.
const CHAPTER_NUMBER = '٢'

// Handwritten Arabic look. Add Aref Ruqaa from Google Fonts (see note).
const HAND = { fontFamily: "'Aref Ruqaa', 'Amiri', serif" }

const PAPER_NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E\")"

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const ar = (n, pad = 0) =>
  n.toLocaleString('ar-EG', { minimumIntegerDigits: pad || 1, useGrouping: false })

/* -------------------------------------------------------------------------- */
/*  Small pieces                                                              */
/* -------------------------------------------------------------------------- */

const STACK = [
  { left: '26%', top: '30%', rot: 2 }, // front
  { left: '0%', top: '12%', rot: -9 }, // middle
  { left: '46%', top: '0%', rot: 9 }, // back
]

function PhotoStack({ images, reduce, onOpen }) {
  const items = images.slice(0, 3)
  return (
    <div className="relative h-40 w-32 shrink-0 sm:h-64 sm:w-60" dir="ltr">
      {items.map((img, i) => {
        const p = STACK[i]
        return (
          <m.button
            key={img.src}
            type="button"
            onClick={(e) => onOpen(i, e)}
            aria-label={`عرض الصورة ${ar(i + 1)}`}
            className="absolute w-[54%] cursor-zoom-in bg-[#fffefa] p-1 pb-3 shadow-[0_1px_2px_rgba(48,34,24,0.16),0_10px_20px_-8px_rgba(48,34,24,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9955a] sm:p-1.5 sm:pb-5"
            style={{ left: p.left, top: p.top, rotate: p.rot, zIndex: 3 - i }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -34, scale: 1.1 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            whileHover={reduce ? undefined : { y: -6, rotate: p.rot * 0.4 }}
            viewport={viewportOnce}
            transition={{
              opacity: { duration: 0.5, delay: 0.3 + (2 - i) * 0.14 },
              default: {
                type: 'spring',
                stiffness: 100,
                damping: 13,
                delay: 0.3 + (2 - i) * 0.14,
              },
            }}
          >
            <img
              src={img.src}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              className="aspect-[3/4] w-full object-cover"
            />
            {i === 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-2 left-1/2 h-3.5 w-9 -translate-x-1/2 rotate-[-6deg] bg-[#d6a9ab]/70 shadow-[0_1px_2px_rgba(65,48,30,0.12)] sm:-top-3 sm:h-5 sm:w-14"
              />
            )}
          </m.button>
        )
      })}
    </div>
  )
}

function BrushUnderline() {
  return (
    <svg
      viewBox="0 0 220 14"
      className="mt-2 h-3 w-40 text-gold sm:w-56"
      style={{ transform: 'scaleX(-1)' }}
      fill="none"
      aria-hidden="true"
    >
      <m.path
        d="M3 9 C 40 3, 70 12, 110 7 S 180 4, 217 8"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 0.85 }}
        viewport={viewportOnce}
        transition={{ duration: 1.1, ease: EASE, delay: 0.55 }}
      />
    </svg>
  )
}

function Arrow({ dir }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {dir === 'left' ? <path d="M15 5l-7 7 7 7" /> : <path d="M9 5l7 7-7 7" />}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  Lightbox (tap a photo to open, swipe or use arrows to move)               */
/* -------------------------------------------------------------------------- */

const slide = {
  enter: (d) => ({ x: d > 0 ? 90 : -90, opacity: 0, scale: 0.96 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (d) => ({ x: d > 0 ? -90 : 90, opacity: 0, scale: 0.96 }),
}

function Lightbox({ images, start, onClose }) {
  const [[index, dir], setPage] = useState([start, 0])
  const closeRef = useRef(null)
  const n = images.length
  const img = images[index]

  const paginate = useCallback(
    (d) => setPage(([i]) => [(i + d + n) % n, d]),
    [n],
  )

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') paginate(1)
      if (e.key === 'ArrowRight') paginate(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, paginate])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    ;[index + 1, index - 1].forEach((j) => {
      const target = images[(j + n) % n]
      if (target) new Image().src = target.src
    })
  }, [index, images, n])

  return createPortal(
    <m.div
      role="dialog"
      aria-modal="true"
      aria-label="عرض الصورة"
      dir="rtl"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#241a12]/90 px-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      {/* Close */}
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="إغلاق"
        className="absolute end-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white/90 transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e3cfa6]"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      {/* Photo */}
      <div
        className="relative flex w-full max-w-md items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <m.figure
            key={img.src}
            custom={dir}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.35}
            onDragEnd={(_, { offset, velocity }) => {
              if (offset.x < -80 || velocity.x < -500) paginate(1)
              else if (offset.x > 80 || velocity.x > 500) paginate(-1)
            }}
            className="w-full cursor-grab bg-[#fffefa] p-3 pb-5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] active:cursor-grabbing"
          >
            <img
              src={img.src}
              alt={img.alt}
              decoding="async"
              draggable={false}
              className="max-h-[66vh] w-full select-none bg-[#e8dfd1] object-contain"
            />
            {img.caption && (
              <figcaption
                style={HAND}
                className="mt-4 px-1 text-center text-xl leading-relaxed text-[#6a5841]"
              >
                {img.caption}
              </figcaption>
            )}
          </m.figure>
        </AnimatePresence>
      </div>

      {/* Controls */}
      {n > 1 && (
        <div
          className="mt-6 flex items-center gap-5 text-white/90"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => paginate(-1)}
            aria-label="الصورة السابقة"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e3cfa6]"
          >
            <Arrow dir="right" />
          </button>

          <div className="flex min-w-[88px] flex-col items-center gap-2">
            <span dir="ltr" style={HAND} className="text-lg tabular-nums">
              {ar(index + 1)} / {ar(n)}
            </span>
            <div className="flex gap-1.5" aria-hidden="true">
              {images.map((_, j) => (
                <span
                  key={j}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    j === index ? 'w-4 bg-[#e3cfa6]' : 'w-1.5 bg-white/35'
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => paginate(1)}
            aria-label="الصورة التالية"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e3cfa6]"
          >
            <Arrow dir="left" />
          </button>
        </div>
      )}
    </m.div>,
    document.body,
  )
}

/* -------------------------------------------------------------------------- */
/*  Gallery                                                                   */
/* -------------------------------------------------------------------------- */

export default function Gallery({ gallery }) {
  const images = gallery.images
  const reduce = useReducedMotion()
  const [openIndex, setOpenIndex] = useState(null)
  const triggerRef = useRef(null)

  const labels = {
    album: gallery.albumLabel ?? LABELS.album,
    footerStart: gallery.footerStart ?? LABELS.footerStart,
    footerEnd: gallery.footerEnd ?? LABELS.footerEnd,
  }

  const openAt = (i, e) => {
    triggerRef.current = e.currentTarget
    setOpenIndex(i)
  }

  const close = useCallback(() => {
    setOpenIndex(null)
    triggerRef.current?.focus?.()
  }, [])

  return (
    <SectionWrapper
      id="gallery"
      tone="ivory"
      className="overflow-hidden py-20 sm:py-28 lg:py-32"
    >
      {/* Section heading */}
      <div className="relative mx-auto max-w-6xl" dir="rtl">
        {/* Faint chapter numeral behind the title */}
        <span
          aria-hidden="true"
          className="serif-display pointer-events-none absolute -top-6 left-2 select-none text-[10rem] leading-none text-gold/[0.13] sm:-top-10 sm:left-24 sm:text-[15rem]"
        >
          {gallery.chapterNumber ?? CHAPTER_NUMBER}
        </span>

        <div className="relative flex items-center justify-between gap-4 sm:gap-10">
          <div className="min-w-0 max-w-xl">
            <m.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.7, ease: EASE }}
              className="mb-4 flex items-center gap-3"
            >
              <span className="h-px w-8 bg-gold/80 sm:w-10" />
              <span className="text-base font-medium text-[#8a6f45] sm:text-lg">
                {gallery.eyebrow}
              </span>
            </m.div>

            <m.h2
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
              className="serif-display text-5xl leading-[1.3] text-ink sm:text-6xl lg:text-7xl"
            >
              {gallery.title}
            </m.h2>

            <BrushUnderline />
          </div>

          <PhotoStack images={images} reduce={reduce} onOpen={openAt} />
        </div>

        <m.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.8, ease: EASE, delay: 0.25 }}
          style={HAND}
          className="relative mt-6 max-w-md text-xl leading-[2] text-[#52443a] [text-wrap:balance] sm:mt-8 sm:text-2xl"
        >
          {gallery.subtitle}
        </m.p>
      </div>

      {/* Album entrance */}
      <m.div
        initial={{ opacity: 0, y: 45, rotate: 0.5 }}
        whileInView={{ opacity: 1, y: 0, rotate: 0 }}
        viewport={viewportOnce}
        transition={{ duration: 1, ease: EASE, delay: 0.2 }}
        className="relative mx-auto mt-10 max-w-6xl sm:mt-14"
      >
        {/* Album page */}
        <div className="relative overflow-hidden rounded-[4px] border border-[#e5dac8] bg-[#f4eddf] px-4 pb-14 pt-9 shadow-[0_2px_4px_rgba(55,37,25,0.06),0_25px_70px_-35px_rgba(55,37,25,0.35)] sm:px-10 sm:pb-16 sm:pt-11 lg:px-14">
          {/* Paper texture: fine dots + grain */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.17]"
            style={{
              backgroundImage:
                'radial-gradient(#a88d69 0.55px, transparent 0.55px)',
              backgroundSize: '7px 7px',
            }}
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-multiply"
            style={{ backgroundImage: PAPER_NOISE }}
          />

          {/* Album binding (on the right, the spine side for Arabic books) */}
          <div className="pointer-events-none absolute inset-y-0 right-3 w-px bg-[#d6c6ad]/70 sm:right-5" />
          <div className="pointer-events-none absolute inset-y-0 right-5 w-px bg-white/70 sm:right-7" />

          {/* Album header */}
          <m.div
            dir="rtl"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.7, ease: EASE, delay: 0.45 }}
            className="relative mb-10 flex items-center justify-between border-b border-[#d8c9b2]/70 pb-4 sm:mb-12"
          >
            <span style={HAND} className="text-lg text-[#8a6f45] sm:text-xl">
              {labels.album}
            </span>
          </m.div>

          {/* Photos - Hanging Polaroids */}
          <div className="relative grid grid-cols-2 items-start gap-x-3 gap-y-12 sm:gap-x-8 sm:gap-y-16 lg:gap-x-12 lg:gap-y-20">
            {images.map((img, i) => {
              const tilt = TILTS[i % TILTS.length]
              const tape = TAPES[i % TAPES.length]
              const delay = (i % 2) * 0.12 + 0.1
              const isRightCol = i % 2 === 1

              return (
                <div
                  key={img.src}
                  className={`relative ${isRightCol ? 'mt-5 sm:mt-10' : ''}`}
                >
                  {/* String line above each photo */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-5 -left-3 -right-3 z-0 sm:-top-6 sm:-left-6 sm:-right-6"
                  >
                    <svg
                      viewBox="0 0 240 18"
                      fill="none"
                      className="h-4 w-full text-[#b9955a]/75 sm:h-5"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M0 4 Q 120 17 240 4"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  {/* Card: hangs from the top and straightens gently on hover */}
                  <m.div
                    initial={
                      reduce
                        ? { opacity: 0, rotate: tilt }
                        : {
                            opacity: 0,
                            y: 45,
                            scale: 1.04,
                            rotate: tilt + (i % 2 === 0 ? -4 : 4),
                          }
                    }
                    whileInView={{ opacity: 1, y: 0, scale: 1, rotate: tilt }}
                    whileHover={
                      reduce
                        ? undefined
                        : {
                            rotate: 0,
                            y: -4,
                            transition: { type: 'spring', stiffness: 220, damping: 16 },
                          }
                    }
                    whileTap={
                      reduce
                        ? undefined
                        : { rotate: 0, y: -2, transition: { duration: 0.2 } }
                    }
                    viewport={viewportOnce}
                    transition={{
                      opacity: { duration: 0.5, delay },
                      default: {
                        type: 'spring',
                        stiffness: 90,
                        damping: 14,
                        mass: 0.9,
                        delay,
                      },
                    }}
                    className="group relative mx-auto w-full origin-top"
                  >
                    {/* Wooden clothespin */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-5 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center sm:-top-6"
                    >
                      <span className="h-3.5 w-2.5 rounded-sm border border-[#8f6d43]/40 bg-[#c9a87c] shadow-[0_2px_4px_rgba(48,34,24,0.22)] sm:h-5 sm:w-3.5" />
                      <span className="-mt-1 h-1.5 w-3.5 rounded-full bg-[#6a4e2f]/45 sm:w-5" />
                    </div>

                    {/* Printed photo */}
                    <div className="relative bg-[#fffefa] p-1.5 pb-2.5 shadow-[0_2px_3px_rgba(48,34,24,0.14),0_14px_24px_-10px_rgba(48,34,24,0.38)] transition-shadow duration-500 group-hover:shadow-[0_4px_8px_rgba(48,34,24,0.16),0_26px_42px_-12px_rgba(48,34,24,0.45)] sm:p-3 sm:pb-4">
                      {/* Image (opens the lightbox) */}
                      <button
                        type="button"
                        onClick={(e) => openAt(i, e)}
                        aria-label={`عرض الصورة ${ar(i + 1)} بحجم كبير`}
                        className="relative block aspect-[3/4] w-full cursor-zoom-in overflow-hidden bg-[#e8dfd1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9955a]"
                      >
                        <img
                          src={img.src}
                          alt={img.alt}
                          width={800}
                          height={1000}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                        />
                      </button>

                      {/* Caption + fixed numbering */}
                      <div
                        dir="rtl"
                        className="mt-2 flex items-start justify-between gap-2 px-0.5 sm:mt-4 sm:gap-3"
                      >
                        <span
                          style={HAND}
                          className="line-clamp-2 min-w-0 flex-1 text-sm leading-tight text-[#5f4e3a] sm:text-2xl sm:leading-snug"
                        >
                          {img.caption}
                        </span>
                        <span
                          dir="ltr"
                          style={HAND}
                          className="shrink-0 pt-0.5 text-xs tabular-nums text-[#a08a67] sm:pt-2 sm:text-sm"
                        >
                          {ar(i + 1, 2)}
                        </span>
                      </div>
                    </div>

                    {/* Subtle corner washi tape */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -bottom-2 right-3 z-10 h-3 w-10 ${tape.bg} shadow-[0_1px_2px_rgba(48,34,24,0.16)] sm:h-4 sm:w-14`}
                      style={{ transform: `rotate(${tape.rot * -0.7}deg)` }}
                    />
                  </m.div>
                </div>
              )
            })}
          </div>

          {/* Album footer */}
          <div
            dir="rtl"
            className="pointer-events-none relative mt-14 flex items-center justify-between border-t border-[#d8c9b2]/70 pt-4 sm:mt-16"
          >
            <span style={HAND} className="text-base text-[#a08a67]">
              {labels.footerStart}
            </span>
            <span style={HAND} className="text-base text-[#a08a67]">
              {labels.footerEnd}
            </span>
          </div>
        </div>
      </m.div>

      {/* Lightbox */}
      <AnimatePresence>
        {openIndex !== null && (
          <LazyMotion features={loadDragFeatures}>
            <Lightbox images={images} start={openIndex} onClose={close} />
          </LazyMotion>
        )}
      </AnimatePresence>
    </SectionWrapper>
  )
}