import { useEffect, useState } from 'react'

/** Tracks which section id is currently in view for the navigation dots. */
export function useActiveSection(ids, enabled = true) {
  const [active, setActive] = useState(ids[0] ?? '')
  const key = ids.join('|')

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') return
    const list = key.split('|').filter(Boolean)
    // Sections are code-split, so some may mount after this effect first runs.
    // Observe what exists now, then re-collect once the rest appear.
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.25, 0.5, 1] },
    )

    const observed = new Set()
    const collect = () => {
      for (const id of list) {
        if (observed.has(id)) continue
        const el = document.getElementById(id)
        if (el) {
          observer.observe(el)
          observed.add(id)
        }
      }
      return observed.size === list.length
    }

    let mutationObserver = null
    if (!collect() && list.length) {
      mutationObserver = new MutationObserver(() => {
        if (collect()) {
          mutationObserver?.disconnect()
          mutationObserver = null
        }
      })
      mutationObserver.observe(document.body, { childList: true, subtree: true })
    }

    return () => {
      observer.disconnect()
      mutationObserver?.disconnect()
    }
  }, [key, enabled])

  return active
}
