import {
  Children,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type ReactNode,
} from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { PauseIcon, PlayIcon } from '../icon'
import { prefersReducedMotion } from '../motion/presets'

export type MarqueeTickerDirection = 'left' | 'right'
export type MarqueeTickerSpeed = 'slow' | 'normal' | 'fast'
export type MarqueeTickerGap = 'sm' | 'md' | 'lg'

const speedDurationSeconds: Record<MarqueeTickerSpeed, number> = {
  slow: 36,
  normal: 24,
  fast: 14,
}

const gapClasses: Record<MarqueeTickerGap, string> = {
  sm: 'gap-4',
  md: 'gap-6',
  lg: 'gap-10',
}

const paddingRightForLoop: Record<MarqueeTickerGap, string> = {
  sm: 'pr-4',
  md: 'pr-6',
  lg: 'pr-10',
}

export interface MarqueeTickerProps {
  /** Array of items rendered inside the ticker track. */
  items?: readonly ReactNode[]
  /** Alternative children elements when `items` is not provided. */
  children?: ReactNode
  /** Accessible landmark label for the ticker region. */
  ariaLabel?: string
  /** Scroll direction when motion is enabled. */
  direction?: MarqueeTickerDirection
  /** Preset animation speed (`slow` = 36s, `normal` = 24s, `fast` = 14s). */
  speed?: MarqueeTickerSpeed
  /** Explicit loop duration in seconds (overrides `speed`). */
  durationSeconds?: number
  /** Spacing between ticker items. */
  gap?: MarqueeTickerGap
  /** Pauses scrolling while hovered with a pointer. */
  pauseOnHover?: boolean
  /** Pauses scrolling while any descendant holds keyboard focus. */
  pauseOnFocus?: boolean
  /** Displays the accessible pause/play control (WCAG 2.2.2). */
  showControls?: boolean
  /** Controlled pause state. */
  paused?: boolean
  /** Initial uncontrolled pause state. */
  defaultPaused?: boolean
  /** Callback fired when the user toggles pause/play. */
  onPausedChange?: (paused: boolean) => void
  /** Applies subtle edge fade masks on horizontal overflow. */
  fadeEdges?: boolean
  /** How items lay out when `prefers-reduced-motion: reduce` is active. */
  reducedMotionLayout?: 'wrap' | 'scroll'
  /** Accessible label for the pause button. */
  pauseLabel?: string
  /** Accessible label for the play button. */
  playLabel?: string
  className?: string
  itemClassName?: string
}

const marqueeKeyframes = `
@keyframes am-marquee-scroll {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-50%, 0, 0); }
}
`

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => prefersReducedMotion())

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mediaQuery.matches)

    const handleChange = (event: MediaQueryListEvent) => {
      setReduced(event.matches)
    }

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    }

    mediaQuery.addListener(handleChange)
    return () => mediaQuery.removeListener(handleChange)
  }, [])

  return reduced
}

/**
 * Reduced-motion-respecting horizontal ticker with GPU-composited translation,
 * WCAG 2.2.2 pause/play controls, pause-on-hover/focus, and non-duplicated screen reader items.
 */
export function MarqueeTicker({
  items,
  children,
  ariaLabel = 'Ticker announcements',
  direction = 'left',
  speed = 'normal',
  durationSeconds,
  gap = 'md',
  pauseOnHover = true,
  pauseOnFocus = true,
  showControls = true,
  paused,
  defaultPaused = false,
  onPausedChange,
  fadeEdges = true,
  reducedMotionLayout = 'wrap',
  pauseLabel = 'Pause ticker',
  playLabel = 'Play ticker',
  className,
  itemClassName,
}: MarqueeTickerProps) {
  const trackId = useId()
  const reducedMotion = usePrefersReducedMotion()

  const [userPaused, setUserPaused] = useControllableState<boolean>({
    value: paused,
    defaultValue: defaultPaused,
    onChange: onPausedChange,
  })

  const [isHovered, setIsHovered] = useState(false)
  const [isFocusedWithin, setIsFocusedWithin] = useState(false)
  const cloneRef = useRef<HTMLDivElement>(null)

  const resolvedItems = items ? [...items] : Children.toArray(children)
  const effectiveDuration = durationSeconds ?? speedDurationSeconds[speed]
  const effectivePaused =
    reducedMotion || userPaused || (pauseOnHover && isHovered) || (pauseOnFocus && isFocusedWithin)

  useEffect(() => {
    if (reducedMotion || resolvedItems.length === 0) return
    const cloneNode = cloneRef.current
    if (!cloneNode) return

    const focusables = cloneNode.querySelectorAll<HTMLElement>(
      'a[href], button, input, select, textarea, [tabindex]',
    )
    focusables.forEach((element) => {
      element.setAttribute('tabindex', '-1')
    })
  }, [reducedMotion, resolvedItems.length])

  if (resolvedItems.length === 0) {
    return null
  }

  const handleFocus = () => {
    if (pauseOnFocus) {
      setIsFocusedWithin(true)
    }
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (pauseOnFocus && !event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsFocusedWithin(false)
    }
  }

  return (
    <section
      aria-roledescription="ticker"
      aria-label={ariaLabel}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      data-paused={effectivePaused ? 'true' : 'false'}
      className={cn(
        'relative flex w-full items-center gap-3 rounded-am-lg border border-am-border bg-am-surface px-3 py-2 text-am-foreground shadow-am-sm',
        className,
      )}
    >
      {!reducedMotion ? <style>{marqueeKeyframes}</style> : null}

      {showControls && !reducedMotion ? (
        <button
          type="button"
          aria-controls={trackId}
          aria-pressed={userPaused}
          aria-label={userPaused ? playLabel : pauseLabel}
          onClick={() => setUserPaused((prev) => !prev)}
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface-muted text-am-foreground transition-colors hover:bg-am-secondary hover:text-am-secondary-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
        >
          {userPaused ? (
            <PlayIcon aria-hidden="true" className="size-3.5" />
          ) : (
            <PauseIcon aria-hidden="true" className="size-3.5" />
          )}
        </button>
      ) : null}

      <div
        id={trackId}
        onMouseEnter={() => {
          if (pauseOnHover) setIsHovered(true)
        }}
        onMouseLeave={() => {
          if (pauseOnHover) setIsHovered(false)
        }}
        onFocus={handleFocus}
        onBlur={handleBlur}
        style={
          !reducedMotion && fadeEdges
            ? {
                maskImage:
                  'linear-gradient(to right, transparent, black 24px, black calc(100% - 24px), transparent)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent, black 24px, black calc(100% - 24px), transparent)',
              }
            : undefined
        }
        className={cn(
          'min-w-0 flex-1',
          reducedMotion
            ? reducedMotionLayout === 'scroll'
              ? 'overflow-x-auto'
              : 'overflow-visible'
            : 'overflow-hidden',
        )}
      >
        {reducedMotion ? (
          <ul
            className={cn(
              'm-0 flex list-none items-center p-0',
              gapClasses[gap],
              reducedMotionLayout === 'wrap' ? 'flex-wrap gap-y-2' : 'w-max flex-nowrap',
            )}
          >
            {resolvedItems.map((item, index) => (
              <li key={index} className={cn('shrink-0', itemClassName)}>
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <div
            className="flex w-max items-center will-change-transform"
            style={{
              animationName: 'am-marquee-scroll',
              animationDuration: `${effectiveDuration}s`,
              animationTimingFunction: 'linear',
              animationIterationCount: 'infinite',
              animationDirection: direction === 'right' ? 'reverse' : 'normal',
              animationPlayState: effectivePaused ? 'paused' : 'running',
            }}
          >
            <ul
              className={cn(
                'm-0 flex shrink-0 list-none items-center p-0',
                gapClasses[gap],
                paddingRightForLoop[gap],
              )}
            >
              {resolvedItems.map((item, index) => (
                <li key={index} className={cn('shrink-0', itemClassName)}>
                  {item}
                </li>
              ))}
            </ul>

            <div
              ref={cloneRef}
              aria-hidden="true"
              inert={true}
              className={cn(
                'flex shrink-0 items-center',
                gapClasses[gap],
                paddingRightForLoop[gap],
              )}
            >
              {resolvedItems.map((item, index) => (
                <div key={`clone-${index}`} className={cn('shrink-0', itemClassName)}>
                  {item}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
