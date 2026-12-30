import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Img, Picture } from './img'

describe('Img', () => {
  it('renders an image with aspectRatio, fit, radius, and default lazy loading', async () => {
    const ref = createRef<HTMLImageElement>()
    const { container } = render(
      <Img
        ref={ref}
        src="/cars/civic.jpg"
        alt="Honda Civic 2024"
        aspectRatio="16/9"
        fit="cover"
        radius="md"
      />,
    )

    const img = screen.getByRole('img', { name: 'Honda Civic 2024' })
    expect(ref.current).toBe(img)
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('src', '/cars/civic.jpg')
    expect(img).toHaveStyle({ aspectRatio: '16 / 9' })
    expect(img).toHaveClass('object-cover', 'rounded-am-md', 'w-full')

    await expectNoA11yViolations(container)
  })

  it('swaps to string fallback URL when image fails to load', () => {
    const handleError = vi.fn()
    render(
      <Img
        src="/cars/missing.jpg"
        alt="Vehicle thumbnail"
        fallback="/cars/placeholder.jpg"
        onError={handleError}
      />,
    )

    const img = screen.getByRole('img', { name: 'Vehicle thumbnail' })
    fireEvent.error(img)

    expect(handleError).toHaveBeenCalledTimes(1)
    expect(img).toHaveAttribute('src', '/cars/placeholder.jpg')
  })

  it('renders ReactNode fallback when src is missing or errors', async () => {
    const { container } = render(
      <Img
        src="/cars/broken.jpg"
        alt="Unavailable vehicle"
        aspectRatio="4/3"
        radius="lg"
        fallback={<span>No photo</span>}
      />,
    )

    const img = screen.getByRole('img', { name: 'Unavailable vehicle' })
    fireEvent.error(img)

    const fallbackEl = screen.getByRole('img', { name: 'Unavailable vehicle' })
    expect(fallbackEl.tagName).toBe('DIV')
    expect(fallbackEl).toHaveTextContent('No photo')
    expect(fallbackEl).toHaveStyle({ aspectRatio: '4 / 3' })
    expect(fallbackEl).toHaveClass('rounded-am-lg')

    await expectNoA11yViolations(container)
  })

  it('shows skeleton while loading and reveals image on load', () => {
    render(<Img src="/cars/accord.jpg" alt="Honda Accord" aspectRatio="16/9" skeleton />)

    expect(screen.getByTestId('img-skeleton')).toBeInTheDocument()
    const img = screen.getByRole('img', { name: 'Honda Accord' })
    expect(img).toHaveAttribute('loading', 'eager')
    expect(img).toHaveClass('opacity-0')

    fireEvent.load(img)
    expect(screen.queryByTestId('img-skeleton')).not.toBeInTheDocument()
    expect(img).not.toHaveClass('opacity-0')
  })

  it('reveals cached image immediately via callback ref when complete and naturalWidth > 0', () => {
    const origComplete = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'complete')
    const origNaturalWidth = Object.getOwnPropertyDescriptor(
      HTMLImageElement.prototype,
      'naturalWidth',
    )

    Object.defineProperty(HTMLImageElement.prototype, 'complete', {
      configurable: true,
      get: () => true,
    })
    Object.defineProperty(HTMLImageElement.prototype, 'naturalWidth', {
      configurable: true,
      get: () => 320,
    })

    try {
      render(<Img src="/cars/cached.jpg" alt="Cached car" aspectRatio="16/9" skeleton />)
      const img = screen.getByRole('img', { name: 'Cached car' })
      expect(screen.queryByTestId('img-skeleton')).not.toBeInTheDocument()
      expect(img).not.toHaveClass('opacity-0')
    } finally {
      if (origComplete) {
        Object.defineProperty(HTMLImageElement.prototype, 'complete', origComplete)
      } else {
        Reflect.deleteProperty(HTMLImageElement.prototype, 'complete')
      }
      if (origNaturalWidth) {
        Object.defineProperty(HTMLImageElement.prototype, 'naturalWidth', origNaturalWidth)
      } else {
        Reflect.deleteProperty(HTMLImageElement.prototype, 'naturalWidth')
      }
    }
  })
})

describe('Picture', () => {
  it('renders a picture element with sources and inner Img', async () => {
    const { container } = render(
      <Picture
        sources={[
          { srcSet: '/cars/hero.avif', type: 'image/avif' },
          { srcSet: '/cars/hero.webp', type: 'image/webp', media: '(min-width: 768px)' },
        ]}
        src="/cars/hero.jpg"
        alt="Showroom hero"
        aspectRatio="21/9"
        fit="contain"
        loading="eager"
      />,
    )

    const picture = container.querySelector('picture')
    expect(picture).toBeInTheDocument()
    const sources = picture?.querySelectorAll('source')
    expect(sources).toHaveLength(2)
    expect(sources?.[0]).toHaveAttribute('srcset', '/cars/hero.avif')
    expect(sources?.[1]).toHaveAttribute('media', '(min-width: 768px)')

    const img = screen.getByRole('img', { name: 'Showroom hero' })
    expect(img).toHaveAttribute('loading', 'eager')
    expect(img).toHaveClass('object-contain')

    await expectNoA11yViolations(container)
  })
})
