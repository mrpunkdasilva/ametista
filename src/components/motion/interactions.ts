import { animate } from 'animejs'
import { useCallback, useEffect, useRef } from 'react'
import { prefersReducedMotion } from './presets'

/**
 * Provides subtle compositor-only press physics powered by animejs,
 * automatically disabled when `prefers-reduced-motion: reduce` is active.
 */
export function usePressMotion<T extends HTMLElement>(disabled = false) {
  const ref = useRef<T | null>(null)
  const activeAnimRef = useRef<{ revert: () => void } | null>(null)

  useEffect(() => {
    return () => {
      activeAnimRef.current?.revert()
    }
  }, [])

  const onPointerDown = useCallback(() => {
    const el = ref.current
    if (!el || disabled || prefersReducedMotion()) return
    activeAnimRef.current?.revert()
    activeAnimRef.current = animate(el, {
      scale: 0.96,
      duration: 110,
      ease: 'outQuad',
    })
  }, [disabled])

  const onPointerRelease = useCallback(() => {
    const el = ref.current
    if (!el || disabled || prefersReducedMotion()) return
    activeAnimRef.current?.revert()
    activeAnimRef.current = animate(el, {
      scale: 1,
      duration: 240,
      ease: 'outBack(1.8)',
    })
  }, [disabled])

  return {
    ref,
    pressProps: {
      onPointerDown,
      onPointerUp: onPointerRelease,
      onPointerLeave: onPointerRelease,
      onPointerCancel: onPointerRelease,
    },
  }
}
