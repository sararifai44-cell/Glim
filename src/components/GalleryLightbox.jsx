import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { EASE } from '../utils/motion'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'

/** Full-screen lightbox viewer with keyboard + arrow navigation. */
export default function GalleryLightbox({ images, index, onClose, onStep }) {
  useLockBodyScroll(true)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onStep(1)
      if (e.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onStep])

  const current = images[index]
  const arrow =
    'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/20 text-ivory transition-colors hover:bg-ivory/10'

  return (
    <motion.div
      className="fixed inset-0 z-[75] flex flex-col items-center justify-center bg-wine/95 px-4 py-6 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
      role="dialog"
      aria-modal="true"
      aria-label={current.caption}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="إغلاق الصورة"
        className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-ivory/20 text-ivory transition-colors hover:bg-ivory/10"
      >
        <X size={18} strokeWidth={1.5} />
      </button>

      <button type="button" onClick={() => onStep(-1)} aria-label="الصورة السابقة" className={`${arrow} left-2 sm:left-6`}>
        <ChevronLeft size={20} strokeWidth={1.5} />
      </button>
      <button type="button" onClick={() => onStep(1)} aria-label="الصورة التالية" className={`${arrow} right-2 sm:right-6`}>
        <ChevronRight size={20} strokeWidth={1.5} />
      </button>

      <AnimatePresence mode="wait">
        <motion.figure
          key={current.src}
          className="flex max-h-full w-full max-w-4xl flex-col items-center"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <img
            src={current.src}
            alt={current.alt}
            className="max-h-[72vh] w-auto max-w-full rounded-[4px] object-contain shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]"
          />
          <figcaption className="mt-6 max-w-xl text-center">
            <p className="font-serif text-xl italic text-ivory sm:text-2xl">{current.caption}</p>
            <p className="eyebrow ltr mt-3 text-[0.6rem] text-ivory/50">
              {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
            </p>
          </figcaption>
        </motion.figure>
      </AnimatePresence>
    </motion.div>
  )
}
