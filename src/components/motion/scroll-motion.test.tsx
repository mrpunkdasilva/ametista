import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ParallaxBox, RevealOnScroll, ScrollProgressBar } from './scroll-motion'

const originalMatchMedia = window.matchMedia
const originalIO = globalThis.IntersectionObserver

function mockReducedMotion(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion') ? matches : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}

describe('scroll motion primitives', () => {
  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', { writable: true, value: originalMatchMedia })
    globalThis.IntersectionObserver = originalIO
  })

  it('reveals immediately when prefers-reduced-motion is active', () => {
    mockReducedMotion(true)
    render(
      <RevealOnScroll>
        <span>Conteúdo acessível</span>
      </RevealOnScroll>,
    )

    const wrapper = screen.getByText('Conteúdo acessível').parentElement
    expect(wrapper).toHaveAttribute('data-revealed', 'true')
    expect(wrapper).toHaveClass('opacity-100')
  })

  it('reveals element when IntersectionObserver triggers', () => {
    mockReducedMotion(false)
    let callback: IntersectionObserverCallback | undefined

    globalThis.IntersectionObserver = class {
      constructor(cb: IntersectionObserverCallback) {
        callback = cb
      }
      observe = vi.fn()
      unobserve = vi.fn()
      disconnect = vi.fn()
      takeRecords = vi.fn(() => [])
      root = null
      rootMargin = ''
      thresholds = []
    } as unknown as typeof IntersectionObserver

    render(
      <RevealOnScroll>
        <span>Animado</span>
      </RevealOnScroll>,
    )

    const wrapper = screen.getByText('Animado').parentElement as HTMLElement
    expect(wrapper).toHaveAttribute('data-revealed', 'false')

    act(() => {
      callback?.(
        [{ isIntersecting: true, target: wrapper } as unknown as IntersectionObserverEntry],
        {} as IntersectionObserver,
      )
    })

    expect(wrapper).toHaveAttribute('data-revealed', 'true')
  })

  it('keeps ParallaxBox at zero offset under prefers-reduced-motion', () => {
    mockReducedMotion(true)
    render(
      <ParallaxBox speed={0.5}>
        <span>Layer</span>
      </ParallaxBox>,
    )

    const box = screen.getByText('Layer').parentElement
    expect(box).toHaveAttribute('data-parallax-offset', '0')
  })

  it('renders ScrollProgressBar with progressbar semantics when decorative is false', () => {
    render(<ScrollProgressBar decorative={false} label="Leitura do artigo" />)

    const bar = screen.getByRole('progressbar', { name: 'Leitura do artigo' })
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '100')
    expect(bar).toHaveAttribute('aria-valuenow', '0')
  })
})
