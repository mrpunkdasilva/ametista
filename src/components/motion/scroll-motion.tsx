import { type HTMLAttributes, type ReactNode, useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import { prefersReducedMotion } from './presets'

export interface RevealOnScrollProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  /** When true, keeps the element revealed after the first intersection. */
  once?: boolean
  /** IntersectionObserver visibility threshold (`0` to `1`). */
  threshold?: number
  /** IntersectionObserver root margin. */
  rootMargin?: string
  /** Optional vertical offset in pixels while hidden. */
  offsetY?: number
}

/**
 * Reveals children when they enter the viewport using IntersectionObserver,
 * respecting `prefers-reduced-motion: reduce`.
 */
export function RevealOnScroll({
  children,
  once = true,
  threshold = 0.1,
  rootMargin = '0px',
  offsetY = 16,
  className,
  style,
  ...props
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    if (prefersReducedMotion()) {
      setReduced(true)
      setVisible(true)
      return
    }

    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            if (once) {
              observer.unobserve(entry.target)
            }
          } else if (!once) {
            setVisible(false)
          }
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [once, threshold, rootMargin])

  const isShown = reduced || visible

  return (
    <div
      ref={ref}
      data-revealed={isShown ? 'true' : 'false'}
      style={{
        transform: isShown || reduced ? 'translate3d(0, 0, 0)' : `translate3d(0, ${offsetY}px, 0)`,
        ...style,
      }}
      className={cn(
        reduced ? 'opacity-100' : 'transition-[opacity,transform] duration-500 ease-out',
        isShown ? 'opacity-100' : 'opacity-0',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export interface ParallaxBoxProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  /** Parallax velocity factor relative to scroll distance. */
  speed?: number
  /** Maximum absolute vertical translation in pixels. */
  maxOffset?: number
}

/**
 * Applies a subtle GPU-composited vertical parallax transform on scroll,
 * automatically disabled under `prefers-reduced-motion: reduce`.
 */
export function ParallaxBox({
  children,
  speed = 0.15,
  maxOffset = 48,
  className,
  style,
  ...props
}: ParallaxBoxProps) {
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    if (prefersReducedMotion() || typeof window === 'undefined') {
      node.style.transform = 'translate3d(0, 0, 0)'
      node.dataset.parallaxOffset = '0'
      return
    }

    let rafId = 0

    const update = () => {
      const current = ref.current
      if (!current) return
      const rect = current.getBoundingClientRect()
      const viewportCenter = window.innerHeight / 2
      const elementCenter = rect.top + rect.height / 2
      const raw = (viewportCenter - elementCenter) * speed
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, raw))
      const rounded = Math.round(clamped * 100) / 100
      current.style.transform = `translate3d(0, ${rounded}px, 0)`
      current.dataset.parallaxOffset = String(rounded)
    }

    const onScroll = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [speed, maxOffset])

  return (
    <div
      ref={ref}
      data-parallax-offset="0"
      style={{
        transform: 'translate3d(0, 0, 0)',
        ...style,
      }}
      className={cn('will-change-transform', className)}
      {...props}
    >
      {children}
    </div>
  )
}

export interface ScrollProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible label used when `decorative` is `false`. */
  label?: string
  /** Hides the progress bar from assistive tech when purely decorative. */
  decorative?: boolean
  /** Positioning mode (`fixed` at viewport top or `sticky` inside a container). */
  position?: 'fixed' | 'sticky'
}

/**
 * Reading progress indicator tracking vertical page scroll (`0`–`100%`).
 */
export function ScrollProgressBar({
  label = 'Progresso de leitura',
  decorative = true,
  position = 'fixed',
  className,
  ...props
}: ScrollProgressBarProps) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return
    }

    let rafId = 0

    const update = () => {
      const doc = document.documentElement
      const scrollable = doc.scrollHeight - window.innerHeight
      const next =
        scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0
      setProgress(Math.round(next))
    }

    const onScroll = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div
      role={decorative ? undefined : 'progressbar'}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : label}
      aria-valuemin={decorative ? undefined : 0}
      aria-valuemax={decorative ? undefined : 100}
      aria-valuenow={decorative ? undefined : progress}
      className={cn(
        position === 'fixed' ? 'fixed top-0 right-0 left-0 z-50' : 'sticky top-0 z-40 w-full',
        'pointer-events-none h-1 bg-am-surface-muted',
        className,
      )}
      {...props}
    >
      <div
        data-testid="scroll-progress-fill"
        className="h-full origin-left bg-am-primary motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out"
        style={{ transform: `scaleX(${progress / 100})` }}
      />
    </div>
  )
}
