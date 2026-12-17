import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  EcommerceDomain,
  StorefrontShowcase,
  calculateAreaBoxesWithWaste,
  calculateProgressiveDiscountRate,
  formatEcommerceCurrency,
} from './index'

describe('EcommerceDomain', () => {
  it('calculates progressive discounts, area boxes with 10% waste, and formats currency', () => {
    expect(calculateProgressiveDiscountRate(1)).toBe(0)
    expect(calculateProgressiveDiscountRate(2)).toBe(0.1)
    expect(calculateProgressiveDiscountRate(3)).toBe(0.15)

    const calc = calculateAreaBoxesWithWaste(4, 5, 2.2)
    expect(calc.rawArea).toBe(20)
    expect(calc.areaWithWaste).toBeCloseTo(22)
    expect(calc.boxesNeeded).toBe(10)

    expect(formatEcommerceCurrency(199.9, 'BRL')).toContain('199,90')
    expect(formatEcommerceCurrency(199.9, 'USD')).toContain('$199.90')
    expect(EcommerceDomain.orderStatusMeta.delivered.tone).toBe('success')
  })

  it('re-exports e-commerce sections cleanly and passes axe-core', async () => {
    const { container } = render(
      <StorefrontShowcase
        products={[
          {
            id: 'd1',
            title: 'Produto Domínio',
            imageUrl: 'https://placehold.co/400x300?text=Domain',
            imageAlt: 'Produto Domínio',
            pixPrice: 120,
            installmentPrice: 135,
          },
        ]}
      />,
    )

    expect(screen.getByText('Produto Domínio')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
