import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from '../icon'
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import { cn } from '../../lib/cn'
import { Box, Inline, Region, Span } from '../../primitives'
import { IconButton } from '../icon-button/icon-button'
import { prefersReducedMotion } from '../motion/presets'

export type ParallaxCarouselVariant =
  'parallax' | 'coverflow' | 'deck' | 'tilt' | 'fade' | 'cards' | 'vertical' | 'minimal'

export type ParallaxCarouselIndicators = 'dots' | 'bars' | 'numbers' | 'progress' | 'none'

export interface ParallaxCarouselProps {
  items: readonly ReactNode[]
  variant?: ParallaxCarouselVariant
  indicators?: ParallaxCarouselIndicators
  size?: 'sm' | 'md' | 'lg'
  autoPlay?: boolean
  autoPlayInterval?: number
  ariaLabel?: string
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  className?: string
}

const stageHeights = {
  sm: 'min-h-[240px]',
  md: 'min-h-[300px]',
  lg: 'min-h-[430px]',
} as const

/**
 * Modern overlapping parallax carousel supporting 8 spatial variants, 5 indicator modes, pointer swipe, and accessible autoplay controls.
 */
export function ParallaxCarousel({
  items,
  variant = 'parallax',
  indicators = 'dots',
  size = 'md',
  autoPlay = false,
  autoPlayInterval = 4000,
  ariaLabel = 'Carrossel com sobreposição parallax',
  defaultIndex = 0,
  onIndexChange,
  className,
}: ParallaxCarouselProps) {
  const total = items.length
  const [activeIndex, setActiveIndex] = useState(() =>
    total > 0 ? Math.max(0, Math.min(defaultIndex, total - 1)) : 0,
  )
  const [paused, setPaused] = useState(false)
  const dragStartX = useRef<number | null>(null)

  const goTo = (next: number) => {
    if (total === 0) return
    const clamped = Math.max(0, Math.min(next, total - 1))
    setActiveIndex(clamped)
    onIndexChange?.(clamped)
  }

  useEffect(() => {
    if (!autoPlay || paused || total <= 1 || prefersReducedMotion()) return
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % total
        onIndexChange?.(next)
        return next
      })
    }, autoPlayInterval)
    return () => clearInterval(timer)
  }, [autoPlay, paused, total, autoPlayInterval, onIndexChange])

  if (total === 0) {
    return null
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      goTo(activeIndex + 1)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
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

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragStartX.current = event.clientX
  }

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return
    const delta = event.clientX - dragStartX.current
    dragStartX.current = null
    if (Math.abs(delta) > 40) {
      goTo(delta < 0 ? activeIndex + 1 : activeIndex - 1)
    }
  }

  const reduced = prefersReducedMotion()

  const getSlideStyle = (offset: number) => {
    const abs = Math.abs(offset)
    const isCurrent = offset === 0

    if (variant === 'fade') {
      return {
        zIndex: isCurrent ? 30 : 10,
        opacity: isCurrent ? 1 : 0,
        transform: isCurrent ? 'scale(1)' : 'scale(0.95)',
      }
    }

    if (variant === 'deck') {
      if (offset < -1 || offset > 3) return null
      const stackOffset = Math.max(0, offset)
      return {
        zIndex: 30 - abs * 5,
        opacity: offset < 0 ? 0 : 1 - stackOffset * 0.16,
        transform: `translateY(${stackOffset * 14}px) scale(${1 - stackOffset * 0.05})`,
      }
    }

    if (variant === 'vertical') {
      if (abs > 2) return null
      return {
        zIndex: 30 - abs * 10,
        opacity: isCurrent ? 1 : abs === 1 ? 0.72 : 0.3,
        transform: `translateY(${offset * 36}%) scale(${isCurrent ? 1 : abs === 1 ? 0.88 : 0.76})`,
      }
    }

    if (abs > 2) return null

    if (variant === 'coverflow') {
      return {
        zIndex: 30 - abs * 10,
        opacity: isCurrent ? 1 : abs === 1 ? 0.85 : 0.45,
        transform: `translateX(${offset * 52}%) scale(${isCurrent ? 1 : 0.84}) rotateY(${reduced ? 0 : offset * -24}deg)`,
      }
    }

    if (variant === 'tilt') {
      return {
        zIndex: 30 - abs * 10,
        opacity: isCurrent ? 1 : abs === 1 ? 0.82 : 0.4,
        transform: `translateX(${offset * 46}%) translateY(${abs * 12}px) scale(${isCurrent ? 1 : 0.88}) rotateZ(${reduced ? 0 : offset * 3}deg)`,
      }
    }

    if (variant === 'cards' || variant === 'minimal') {
      return {
        zIndex: 30 - abs * 10,
        opacity: isCurrent ? 1 : abs === 1 ? 0.65 : 0.25,
        transform: `translateX(${offset * 58}%) scale(${isCurrent ? 1 : 0.9})`,
      }
    }

    return {
      zIndex: 30 - abs * 10,
      opacity: isCurrent ? 1 : abs === 1 ? 0.8 : 0.35,
      transform: `translateX(${offset * 44}%) scale(${isCurrent ? 1 : abs === 1 ? 0.88 : 0.76}) rotateY(${reduced ? 0 : offset * -10}deg)`,
    }
  }

  return (
    <Region
      aria-roledescription="carrossel"
      aria-label={ariaLabel}
      className={cn('flex w-full flex-col items-center gap-5', className)}
    >
      <Box
        role="group"
        aria-label={`Controles de ${ariaLabel}`}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className={cn(
          'relative flex w-full touch-pan-y select-none items-center justify-center overflow-x-clip overflow-y-visible py-8 [perspective:1200px]',
          variant === 'vertical' ? 'min-h-[360px]' : stageHeights[size],
        )}
      >
        {items.map((item, index) => {
          const offset = index - activeIndex
          const isCurrent = offset === 0
          const slideStyle = getSlideStyle(offset)

          if (!slideStyle) {
            return null
          }

          return (
            <Box
              key={index}
              aria-hidden={!isCurrent}
              style={slideStyle}
              className={cn(
                'absolute flex w-full max-w-sm items-center justify-center transition-[transform,opacity] duration-300 ease-out',
                !isCurrent && 'pointer-events-none',
              )}
            >
              {item}
            </Box>
          )
        })}
      </Box>

      <Inline
        space={6}
        align="center"
        wrap={false}
        className="mt-2 w-full max-w-lg justify-between px-2"
      >
        <IconButton
          label="Item anterior"
          variant="secondary"
          size="md"
          disabled={activeIndex === 0}
          onClick={() => goTo(activeIndex - 1)}
          icon={<ChevronLeftIcon aria-hidden="true" className="size-4" />}
        />

        <Inline space={3} align="center" wrap={false} className="flex-1 justify-center">
          {indicators === 'dots' ? (
            <Inline
              space={2}
              align="center"
              wrap={false}
              role="group"
              aria-label="Indicadores de slide"
            >
              {items.map((_, index) => {
                const current = index === activeIndex
                return (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Ir para o item ${index + 1} de ${total}`}
                    aria-current={current ? 'true' : undefined}
                    onClick={() => goTo(index)}
                    className={cn(
                      'h-2.5 cursor-pointer rounded-am-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                      current ? 'w-6 bg-am-primary' : 'w-2.5 bg-am-border hover:bg-am-muted',
                    )}
                  />
                )
              })}
            </Inline>
          ) : null}

          {indicators === 'bars' ? (
            <Box
              className="flex items-center gap-1.5"
              role="group"
              aria-label="Indicadores de slide"
            >
              {items.map((_, index) => {
                const current = index === activeIndex
                return (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Ir para o item ${index + 1} de ${total}`}
                    aria-current={current ? 'true' : undefined}
                    onClick={() => goTo(index)}
                    className={cn(
                      'h-1.5 w-8 cursor-pointer rounded-am-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                      current ? 'bg-am-primary' : 'bg-am-border hover:bg-am-muted',
                    )}
                  />
                )
              })}
            </Box>
          ) : null}

          {indicators === 'numbers' ? (
            <Span className="min-w-12 text-center text-xs font-semibold text-am-muted">
              {activeIndex + 1} / {total}
            </Span>
          ) : null}

          {indicators === 'progress' ? (
            <Box background="muted" radius="full" className="h-1.5 w-32 overflow-hidden">
              <Box
                background="primary"
                radius="full"
                className="h-full transition-all duration-300"
                style={{ width: `${((activeIndex + 1) / total) * 100}%` }}
              />
            </Box>
          ) : null}
        </Inline>

        <Inline space={2} align="center" wrap={false}>
          <IconButton
            label="Próximo item"
            variant="secondary"
            size="md"
            disabled={activeIndex === total - 1}
            onClick={() => goTo(activeIndex + 1)}
            icon={<ChevronRightIcon aria-hidden="true" className="size-4" />}
          />

          {autoPlay ? (
            <IconButton
              label={paused ? 'Retomar rotação automática' : 'Pausar rotação automática'}
              variant="tertiary"
              size="md"
              onClick={() => setPaused((p) => !p)}
              icon={
                paused ? (
                  <PlayIcon aria-hidden="true" className="size-4" />
                ) : (
                  <PauseIcon aria-hidden="true" className="size-4" />
                )
              }
            />
          ) : null}
        </Inline>
      </Inline>
    </Region>
  )
}
