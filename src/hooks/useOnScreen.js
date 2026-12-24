import { useEffect, useRef, useState } from 'react'

/**
 * Tracks whether the referenced element is intersecting the viewport.
 * Used to pause infinite (decorative) animations while they are scrolled
 * out of sight — identical visuals, far less main-thread / GPU work.
 *
 * An optional `rootRef` lets a parent pass the element to observe instead of
 * attaching the ref directly.
 */
export function useOnScreen({ rootMargin = '120px', threshold = 0 } = {}) {
  const ref = useRef(null)
  const [onScreen, setOnScreen] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setOnScreen(entry.isIntersecting)
      },
      { rootMargin, threshold },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [rootMargin, threshold])

  return [ref, onScreen]
}
