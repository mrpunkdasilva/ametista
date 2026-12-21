import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AspectRatio } from './aspect-ratio'

describe('AspectRatio', () => {
  it('applies default 16 / 9 aspect ratio style and CLS-safe overflow rules', async () => {
    const { container } = render(
      <AspectRatio data-testid="frame">
        <img src="/hero.jpg" alt="Product workspace preview" />
      </AspectRatio>,
    )

    const frame = screen.getByTestId('frame')
    expect(frame).toHaveStyle({ aspectRatio: '16 / 9' })
    expect(frame).toHaveClass('relative', 'w-full', 'overflow-hidden', 'bg-am-surface-muted')
    expect(screen.getByRole('img', { name: 'Product workspace preview' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('supports numeric and custom fraction ratios and falls back safely on invalid ratios', () => {
    const { rerender } = render(
      <AspectRatio data-testid="frame" ratio={1}>
        <img src="/avatar.jpg" alt="Square artwork" />
      </AspectRatio>,
    )

    expect(screen.getByTestId('frame')).toHaveStyle({ aspectRatio: '1' })

    rerender(
      <AspectRatio data-testid="frame" ratio="21/9" radius="lg" objectFit="contain">
        <img src="/banner.jpg" alt="Ultrawide banner" />
      </AspectRatio>,
    )

    const frame = screen.getByTestId('frame')
    expect(frame).toHaveStyle({ aspectRatio: '21 / 9' })
    expect(frame).toHaveClass('rounded-am-lg')

    rerender(
      <AspectRatio data-testid="frame" ratio={-4}>
        <img src="/fallback.jpg" alt="Fallback frame" />
      </AspectRatio>,
    )

    expect(screen.getByTestId('frame')).toHaveStyle({ aspectRatio: '16 / 9' })
  })

  it('supports semantic figure container with accessible media', async () => {
    const { container } = render(
      <AspectRatio as="figure" ratio="4/3">
        <img src="/chart.png" alt="Quarterly performance chart" />
      </AspectRatio>,
    )

    expect(screen.getByRole('figure')).toHaveStyle({ aspectRatio: '4 / 3' })
    await expectNoA11yViolations(container)
  })
})
