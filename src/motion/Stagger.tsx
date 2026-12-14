import { animate, stagger } from 'animejs'
import { useEffect, useRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react'
import { motionPresets, prefersReducedMotion, type MotionPresetName } from './presets'

export interface StaggerProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode
  preset?: MotionPresetName
  /** Delay step in milliseconds between each direct child. */
  staggerMs?: number
  duration?: number
  disabled?: boolean
  as?: ElementType
}

/**
 * Staggers direct children with animejs while respecting `prefers-reduced-motion`.
 */
export function Stagger({
  children,
  preset = 'slideUp',
  staggerMs = 55,
  duration,
  disabled = false,
  as: Component = 'div',
  ...props
}: StaggerProps) {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const container = ref.current
    if (!container || disabled || prefersReducedMotion()) return

    const targets = Array.from(container.children)
    if (targets.length === 0) return

    const base = motionPresets[preset]
    const anim = animate(targets, {
      ...base,
      ...(duration !== undefined ? { duration } : {}),
      delay: stagger(staggerMs),
    })

    return () => {
      anim.revert()
    }
  }, [preset, staggerMs, duration, disabled])

  return (
    <Component ref={ref} {...props}>
      {children}
    </Component>
  )
}
