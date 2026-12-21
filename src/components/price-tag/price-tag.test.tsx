import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { PriceTag } from './price-tag'

describe('PriceTag', () => {
  it('renders localized price and passes axe-core', async () => {
    const { container } = render(
      <PriceTag price={149.9} locale="en-US" currency="USD" suffix="/month" />,
    )

    expect(screen.getByText('$149.90')).toBeInTheDocument()
    expect(screen.getByText('/month')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders strikethrough original price with screen-reader context and discount badge', async () => {
    const { container } = render(
      <PriceTag
        price={150}
        originalPrice={200}
        locale="en-US"
        currency="USD"
        installmentText="or 12x of $12.50"
      />,
    )

    const del = container.querySelector('del')
    expect(del).toBeInTheDocument()
    expect(del).toHaveTextContent('Original price: $200.00')
    expect(screen.getByText('$150.00')).toHaveTextContent('Current price: $150.00')
    expect(screen.getByText('-25%')).toHaveTextContent('Discount: -25%')
    expect(screen.getByText('or 12x of $12.50')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('does not render strikethrough or discount when originalPrice is not greater than price', () => {
    const { container } = render(
      <PriceTag price={100} originalPrice={100} locale="en-US" currency="USD" />,
    )

    expect(container.querySelector('del')).not.toBeInTheDocument()
    expect(screen.queryByText(/Discount:/)).not.toBeInTheDocument()
  })

  it('supports freeLabel when price is zero', () => {
    render(<PriceTag price={0} freeLabel="Free" prefix="Starting at" />)

    expect(screen.getByText('Starting at')).toBeInTheDocument()
    expect(screen.getByText('Free')).toBeInTheDocument()
  })
})
