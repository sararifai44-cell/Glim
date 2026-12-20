import { useMediaQuery } from './useMediaQuery'

/** Returns true when the visitor asked the OS to reduce motion. */
export function useReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}
