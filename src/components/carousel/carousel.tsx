import { ChevronLeftIcon, ChevronRightIcon } from '../icon'
import { Children, useCallback, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Box, Inline, Region } from '../../primitives'
import { IconButton } from '../icon-button/icon-button'

export interface CarouselProps {
  /** Items to render inside the carousel. */
  items?: readonly ReactNode[]
  /** Alternative children elements when `items` is not provided. */
  children?: ReactNode
  /** Accessible label for the carousel region. */
  ariaLabel?: string
  /** Whether to display previous/next navigation buttons. */
  showArrows?: boolean
  /** Whether to display dot pagination indicators. */
  showDots?: boolean
  /** Optional class name for the outer container. */
  className?: string
  /** Optional class name for each slide wrapper. */
  itemClassName?: string
  /** Callback fired when the active slide index changes. */
  onIndexChange?: (index: number) => void
}

/**
 * Accessible horizontal snap carousel with keyboard navigation,
 * previous/next controls, and dot indicators.
 */
export function Carousel({
  items,
  children,
  ariaLabel = 'Carrossel de itens',
  showArrows = true,
  showDots = true,
  className,
  itemClassName,
  onIndexChange,
}: CarouselProps) {
  const slides = items ? [...items] : Children.toArray(children)
  const total = slides.length
  const [activeIndex, setActiveIndex] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<(HTMLDivElement | null)[]>([])

  const goTo = useCallback(
    (nextIndex: number) => {
      if (total === 0) return
      const clamped = Math.max(0, Math.min(nextIndex, total - 1))
      setActiveIndex(clamped)
      onIndexChange?.(clamped)

      const targetSlide = slideRefs.current[clamped]
      const track = trackRef.current
      if (targetSlide && track && typeof track.scrollTo === 'function') {
        track.scrollTo({
          left: targetSlide.offsetLeft,
          behavior: 'smooth',
        })
      }
    },
    [onIndexChange, total],
  )

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (total <= 1) return

    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goTo(activeIndex + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goTo(activeIndex - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      goTo(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      goTo(total - 1)
    }
  }

  if (total === 0) {
    return null
  }

  return (
    <Region
      aria-roledescription="carrossel"
      aria-label={ariaLabel}
      radius="lg"
      className={cn(
        'relative flex w-full flex-col gap-3',
        className,
      )}
    >
      <Box
        role="group"
        aria-label={`Controles de ${ariaLabel}`}
        onKeyDown={handleKeyDown}
        className={cn('relative', showArrows && total > 1 && 'px-12 sm:px-14')}
      >
        <Box
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((slide, index) => (
            <Box
              key={index}
              ref={(el) => {
                slideRefs.current[index] = el
              }}
              role="group"
              aria-roledescription="slide"
              aria-label={`Item ${index + 1} de ${total}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              className={cn('w-full shrink-0 snap-start', itemClassName)}
            >
              {slide}
            </Box>
          ))}
        </Box>

        {showArrows && total > 1 ? (
          <>
            <IconButton
              label="Item anterior"
              variant="secondary"
              size="md"
              disabled={activeIndex === 0}
              onClick={() => goTo(activeIndex - 1)}
              className="absolute top-1/2 left-0 z-10 -translate-y-1/2 shadow-am-sm"
              icon={<ChevronLeftIcon aria-hidden="true" className="size-4" />}
            />
            <IconButton
              label="Próximo item"
              variant="secondary"
              size="md"
              disabled={activeIndex === total - 1}
              onClick={() => goTo(activeIndex + 1)}
              className="absolute top-1/2 right-0 z-10 -translate-y-1/2 shadow-am-sm"
              icon={<ChevronRightIcon aria-hidden="true" className="size-4" />}
            />
          </>
        ) : null}
      </Box>

      {showDots && total > 1 ? (
        <Inline
          space={2.5}
          align="center"
          wrap={false}
          className="mt-2 justify-center"
          role="group"
          aria-label="Indicadores de slide"
        >
          {slides.map((_, index) => {
            const isActive = index === activeIndex
            return (
              <button
                key={index}
                type="button"
                aria-label={`Ir para o item ${index + 1} de ${total}`}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => goTo(index)}
                className={cn(
                  'h-2.5 rounded-am-full transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                  isActive ? 'w-6 bg-am-primary' : 'w-2.5 bg-am-border hover:bg-am-muted',
                )}
              />
            )
          })}
        </Inline>
      ) : null}
    </Region>
  )
}
