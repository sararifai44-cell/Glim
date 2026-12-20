import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { EASE } from '../utils/motion'

/** Full-screen chapter index shown on phones/tablets. */
export default function MobileIndex({ sections, labels, monogram, active, onClose, onGo }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex flex-col bg-ivory px-6 pb-10 pt-6 lg:hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      role="dialog"
      aria-modal="true"
      aria-label="الفصول"
    >
      <div className="flex items-center justify-between">
        <span className="eyebrow text-gold">{monogram}</span>
        <button
          type="button"
          onClick={onClose}
          className="eyebrow flex h-11 items-center rounded-full border border-ink/10 px-4 text-ink"
          aria-label="اغلقي قائمة الفصول"
        >
          سكّري
        </button>
      </div>

      <nav className="mt-6 flex flex-1 flex-col justify-center">
        {sections.map((s, i) => (
          <motion.button
            key={s.id}
            type="button"
            onClick={() => onGo(s.id)}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 + i * 0.05, duration: 0.6, ease: EASE }}
            className="flex items-baseline justify-between border-b border-ink/10 py-3 text-start"
          >
            <span className="flex items-baseline gap-4">
              <span className="eyebrow ltr w-6 text-[0.6rem] text-gold">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="serif-display text-[1.85rem] text-ink">
                {labels[s.id] ?? s.id}
              </span>
            </span>
            <span
              className={`block h-1.5 w-1.5 rounded-full ${active === s.id ? 'bg-gold' : 'bg-ink/15'}`}
            />
          </motion.button>
        ))}
      </nav>

      <p className="eyebrow text-center text-[0.6rem] text-ink-soft/60">
        دوسي على فصل لتنطي لهونيك
      </p>
    </motion.div>
  )
}
