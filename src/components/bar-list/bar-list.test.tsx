import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { BarList, type BarListItem } from './bar-list'

const sampleData: BarListItem[] = [
  { id: 'organic', name: 'Organic Search', value: 450 },
  { id: 'direct', name: 'Direct Traffic', value: 900 },
  {
    id: 'referral',
    name: 'Partner Referrals',
    value: 225,
    href: 'https://example.com',
    target: '_blank',
  },
]

describe('BarList', () => {
  it('renders proportional bars, formatted values, and passes axe-core checks', async () => {
    const { container } = render(
      <BarList
        data={sampleData}
        label="Traffic sources"
        valueFormatter={(val) => `${val} visits`}
      />,
    )

    expect(screen.getByRole('list', { name: 'Traffic sources' })).toBeInTheDocument()
    expect(screen.getByText('Organic Search')).toBeInTheDocument()
    expect(screen.getByText('450 visits')).toBeInTheDocument()
    expect(screen.getByText('900 visits')).toBeInTheDocument()

    const link = screen.getByRole('link', { name: /Partner Referrals/ })
    expect(link).toHaveAttribute('href', 'https://example.com')
    expect(link).toHaveAttribute('rel', 'noreferrer noopener')

    const bars = container.querySelectorAll('[style*="scaleX"]')
    expect(bars).toHaveLength(3)
    expect(bars[0]).toHaveStyle({ transform: 'scaleX(0.5)' })
    expect(bars[1]).toHaveStyle({ transform: 'scaleX(1)' })
    expect(bars[2]).toHaveStyle({ transform: 'scaleX(0.25)' })

    await expectNoA11yViolations(container)
  })

  it('sorts items in descending order when sortOrder is descending', () => {
    render(<BarList data={sampleData} sortOrder="descending" />)

    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('Direct Traffic')
    expect(items[1]).toHaveTextContent('Organic Search')
    expect(items[2]).toHaveTextContent('Partner Referrals')
  })

  it('sorts items in ascending order when sortOrder is ascending', () => {
    render(<BarList data={sampleData} sortOrder="ascending" />)

    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('Partner Referrals')
    expect(items[1]).toHaveTextContent('Organic Search')
    expect(items[2]).toHaveTextContent('Direct Traffic')
  })

  it('renders empty state message when data is empty', async () => {
    const { container } = render(<BarList data={[]} emptyLabel="No metrics recorded" />)

    expect(screen.getByText('No metrics recorded')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
