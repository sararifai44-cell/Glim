
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, m } from 'framer-motion'
import { X } from 'lucide-react'
import { EASE } from '../utils/motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'

function CertificateContent({ onClose }) {
  const reduced = useReducedMotion()
  const closeRef = useRef(null)
  const previousFocus = useRef(null)

  useLockBodyScroll(true)

  useEffect(() => {
    previousFocus.current = document.activeElement
    closeRef.current?.focus({ preventScroll: true })

    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKey)

    return () => {
      window.removeEventListener('keydown', handleKey)
      previousFocus.current?.focus?.({ preventScroll: true })
    }
  }, [onClose])

  const certificateImage = `${import.meta.env.BASE_URL}images/certificate.webp`

  return createPortal(
    <m.div
      className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-ink/80 px-3 py-6 backdrop-blur-sm sm:px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClose}
    >
      <m.div
        role="dialog"
        aria-modal="true"
        aria-label="شهادة تقدير"
        onClick={(event) => event.stopPropagation()}
        className="relative my-auto w-full max-w-[900px]"
        initial={
          reduced
            ? { opacity: 0 }
            : { opacity: 0, y: 24, scale: 0.97 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        {/* Close button */}
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute -left-2 -top-2 z-30 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#6A655D]/60 bg-[#F5F1E3] text-[#2B1C1B] shadow-md transition hover:bg-[#4A2333] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9535F]"
        >
          <X size={15} />
        </button>

        {/* Final Certificate Image */}
        <img
          src={certificateImage}
          alt="شهادة أجمل بنت بالعالم"
          width={1200}
          height={800}
          decoding="async"
          draggable="false"
          className="block h-auto max-h-[85vh] w-full rounded-sm object-contain shadow-2xl"
        />
      </m.div>
    </m.div>,
    document.body,
  )
}

export default function CertificateModal({
  open,
  onClose,
}) {
  return (
    <AnimatePresence>
      {open && (
        <CertificateContent onClose={onClose} />
      )}
    </AnimatePresence>
  )
}
