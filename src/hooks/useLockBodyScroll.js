import { useEffect } from 'react'

/** Locks page scroll while a modal / overlay is open. */
export function useLockBodyScroll(locked) {
  useEffect(() => {
    if (!locked) return
    const original = document.body.style.overflow
    const originalPad = document.body.style.paddingRight
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`
    return () => {
      document.body.style.overflow = original
      document.body.style.paddingRight = originalPad
    }
  }, [locked])
}
