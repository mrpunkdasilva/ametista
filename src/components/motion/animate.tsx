import { animate } from 'animejs'
import { useEffect, useRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react'
import { motionPresets, prefersReducedMotion, type MotionPresetName } from './presets'

export interface AnimateProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode
  /** Motion preset using compositor-only properties. */
  preset?: MotionPresetName
  duration?: number
  delay?: number
  /** Disables animation and renders immediately at final state. */
  disabled?: boolean
  as?: ElementType
}

/**
 * Declarative wrapper powered by animejs that respects `prefers-reduced-motion` and cleans up on unmount.
 */
export function Animate({
  children,
  preset = 'slideUp',
  duration,
  delay = 0,
  disabled = false,
  as: Component = 'div',
  ...props
}: AnimateProps) {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const element = ref.current
    if (!element || disabled || prefersReducedMotion()) return

    const base = motionPresets[preset]
    const anim = animate(element, {
      ...base,
      ...(duration !== undefined ? { duration } : {}),
      delay,
    })

    return () => {
      anim.revert()
    }
  }, [preset, duration, delay, disabled])

  return (
    <Component ref={ref} {...props}>
      {children}
    </Component>
  )
}
