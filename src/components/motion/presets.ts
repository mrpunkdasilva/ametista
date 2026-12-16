import type { AnimationParams } from 'animejs'

export type MotionPresetName = 'fadeIn' | 'slideUp' | 'slideDown' | 'scaleIn' | 'pop'

/**
 * Compositor-only animation presets (opacity and transform only) to avoid layout shifts and reflows.
 */
export const motionPresets: Record<MotionPresetName, AnimationParams> = {
  fadeIn: {
    opacity: [0, 1],
    duration: 280,
    ease: 'outQuad',
  },
  slideUp: {
    opacity: [0, 1],
    translateY: [16, 0],
    duration: 320,
    ease: 'outCubic',
  },
  slideDown: {
    opacity: [0, 1],
    translateY: [-16, 0],
    duration: 320,
    ease: 'outCubic',
  },
  scaleIn: {
    opacity: [0, 1],
    scale: [0.96, 1],
    duration: 260,
    ease: 'outCubic',
  },
  pop: {
    opacity: [0, 1],
    scale: [0.9, 1],
    duration: 340,
    ease: 'outBack(1.4)',
  },
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
