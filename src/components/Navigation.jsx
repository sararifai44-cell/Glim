
import { AnimatePresence, m } from 'framer-motion'
import { useState } from 'react'
import { EASE } from '../utils/motion'
import { useActiveSection } from '../hooks/useActiveSection'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'
import MobileIndex from './MobileIndex'

/**
 * Desktop: slim vertical chapter rail.
 * Mobile: menu button appears only after leaving the hero.
 */
export default function Navigation({ sections, monogram, labels, visible }) {
  const ids = sections.map((s) => s.id)
  const active = useActiveSection(ids, visible)
  const [open, setOpen] = useState(false)

  useLockBodyScroll(open)

  const go = (id) => {
    setOpen(false)

    // Sections are code-split; if a chapter is still streaming in, retry for
    // a few frames instead of doing nothing.
    let attempts = 0
    const scroll = () => {
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      } else if (attempts++ < 40) {
        requestAnimationFrame(scroll)
      }
    }
    requestAnimationFrame(scroll)
  }

  return (
    <>
      {/* Desktop navigation rail */}
      <m.nav
        aria-label="الفصول"
        initial={{ opacity: 0, x: 24 }}
        animate={{
          opacity: visible ? 1 : 0,
          x: visible ? 0 : 24,
        }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.4 }}
        className={`
          fixed right-5 top-1/2 z-40
          hidden -translate-y-1/2
          lg:flex lg:flex-col lg:items-end lg:gap-4
          ${visible ? 'pointer-events-auto' : 'pointer-events-none'}
        `}
      >
        <span className="
          eyebrow mb-1 text-right
          text-[0.6rem] tracking-[0.28em]
          text-ink/45
        ">
          {monogram}
        </span>

        {sections.map((s) => {
          const isActive = active === s.id

          return (
            <button
              key={s.id}
              type="button"
              onClick={() => go(s.id)}
              className="
                group flex cursor-pointer
                items-center justify-end gap-3 py-1
                focus:outline-none
              "
              aria-label={`روح لـ ${labels[s.id] ?? s.id}`}
              aria-current={isActive ? 'true' : undefined}
            >
              <span
                className={`
                  eyebrow text-[0.6rem]
                  transition-all duration-500
                  ${
                    isActive
                      ? 'translate-x-0 text-ink opacity-100'
                      : 'translate-x-2 text-ink-soft opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                  }
                `}
              >
                {labels[s.id] ?? s.id}
              </span>

              <span
                className={`
                  block rounded-full
                  transition-all duration-500
                  ${
                    isActive
                      ? 'h-[7px] w-[7px] bg-gold shadow-[0_0_0_4px_rgba(176,141,87,0.18)]'
                      : 'h-[5px] w-[5px] bg-ink/25 group-hover:bg-ink/55'
                  }
                `}
              />
            </button>
          )
        })}
      </m.nav>

      {/* Mobile menu button — hidden during hero */}
      <AnimatePresence>
        {visible && active !== 'hero' && (
          <m.button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="افتح قائمة الفصول"
            initial={{ opacity: 0, scale: 0.85, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: -8 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="
              fixed right-4 top-4 z-40
              flex h-11 w-11 items-center justify-center
              rounded-full border border-ink/10
              bg-ivory/85 text-ink
              shadow-[0_8px_24px_-12px_rgba(44,26,23,0.45)]
              backdrop-blur-md lg:hidden
            "
          >
            <span className="flex flex-col gap-[5px]">
              <span className="block h-px w-4 bg-ink/80" />
              <span className="block h-px w-4 bg-ink/80" />
              <span className="block h-px w-2.5 self-end bg-gold" />
            </span>
          </m.button>
        )}
      </AnimatePresence>

      {/* Mobile chapter index */}
      <AnimatePresence>
        {open && (
          <MobileIndex
            sections={sections}
            labels={labels}
            monogram={monogram}
            active={active}
            onClose={() => setOpen(false)}
            onGo={go}
          />
        )}
      </AnimatePresence>
    </>
  )
}
