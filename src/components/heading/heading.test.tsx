import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Heading } from './heading'

describe('Heading', () => {
  it('renders an h2 by default with matching typographic scale and passes axe-core', async () => {
    const { container } = render(<Heading>Dashboard overview</Heading>)

    const heading = screen.getByRole('heading', { level: 2, name: 'Dashboard overview' })
    expect(heading.tagName).toBe('H2')
    expect(heading).toHaveClass('font-am-display', 'text-2xl', 'text-am-foreground')

    await expectNoA11yViolations(container)
  })

  it('supports polymorphic as="h1"..as="h6" and decouples visual size from semantic level', async () => {
    const { container } = render(
      <div>
        <Heading as="h1" size="display" balance>
          Main title
        </Heading>
        <Heading as="h2" size="sm" color="muted">
          Compact section heading
        </Heading>
        <Heading level={3} size="xs" align="center">
          Eyebrow level 3
        </Heading>
      </div>,
    )

    const h1 = screen.getByRole('heading', { level: 1, name: 'Main title' })
    expect(h1).toHaveClass('text-4xl', 'text-balance')

    const h2 = screen.getByRole('heading', { level: 2, name: 'Compact section heading' })
    expect(h2).toHaveClass('text-base', 'text-am-muted')

    const h3 = screen.getByRole('heading', { level: 3, name: 'Eyebrow level 3' })
    expect(h3).toHaveClass('text-xs', 'uppercase', 'text-center')

    await expectNoA11yViolations(container)
  })

  it('supports truncate and weight overrides', () => {
    render(
      <Heading as="h4" weight="bold" color="primary" truncate>
        Very long heading title
      </Heading>,
    )

    const h4 = screen.getByRole('heading', { level: 4, name: 'Very long heading title' })
    expect(h4).toHaveClass('truncate', 'font-bold', 'text-am-primary')
  })
})
