import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { GridLayout } from './grid-layout'

describe('GridLayout', () => {
  it('renders responsive breakpoint grid classes by default and passes axe-core', async () => {
    const { container } = render(
      <GridLayout data-testid="grid">
        <div>Item 1</div>
        <div>Item 2</div>
        <div>Item 3</div>
      </GridLayout>,
    )

    const grid = screen.getByTestId('grid')
    expect(grid).toHaveClass('grid', 'grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3', 'gap-4')

    await expectNoA11yViolations(container)
  })

  it('supports semantic list elements and GridLayout.Item spans', async () => {
    const { container } = render(
      <GridLayout
        as="ul"
        columns={{ mobile: 1, tablet: 2, desktop: 4 }}
        gap={{ mobile: 2, desktop: 6 }}
      >
        <GridLayout.Item as="li" colSpan={{ mobile: 1, desktop: 2 }} rowSpan={2}>
          Featured card
        </GridLayout.Item>
        <GridLayout.Item as="li">Regular card</GridLayout.Item>
      </GridLayout>,
    )

    const list = screen.getByRole('list')
    expect(list).toHaveClass(
      'list-none',
      'grid-cols-1',
      'md:grid-cols-2',
      'lg:grid-cols-4',
      'gap-2',
      'lg:gap-6',
    )

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveClass('col-span-1', 'lg:col-span-2', 'row-span-2')

    await expectNoA11yViolations(container)
  })

  it('supports intrinsic auto-fit columns via minItemWidth', () => {
    render(
      <GridLayout data-testid="auto-grid" minItemWidth="240px" align="center" justify="start">
        <div>Auto 1</div>
        <div>Auto 2</div>
      </GridLayout>,
    )

    const grid = screen.getByTestId('auto-grid')
    expect(grid).toHaveStyle({
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
    })
    expect(grid).toHaveClass('items-center', 'justify-items-start')
  })
})
