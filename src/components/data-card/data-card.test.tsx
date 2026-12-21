import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { DollarSignIcon } from '../icon'
import { DataCard } from './data-card'

describe('DataCard', () => {
  it('renders KPI title, formatted value, directional delta, and passes axe-core', async () => {
    const { container } = render(
      <DataCard
        title="Monthly Recurring Revenue"
        value={48250}
        formatValue={(n) => `$${n.toLocaleString('en-US')}`}
        delta={{ value: '+14.2%', direction: 'up', label: 'vs. previous month' }}
        description="Active paid plans"
        icon={<DollarSignIcon className="size-4" />}
      />,
    )

    expect(screen.getByRole('article', { name: 'Monthly Recurring Revenue' })).toBeInTheDocument()
    expect(screen.getByText('$48,250')).toBeInTheDocument()
    expect(screen.getByText('+14.2%')).toBeInTheDocument()
    expect(screen.getByText(/Increased by/)).toBeInTheDocument()
    expect(screen.getByText('vs. previous month')).toBeInTheDocument()
    expect(screen.getByText('Active paid plans')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('supports inverted sentiment where downward trend is positive (e.g. churn)', async () => {
    const { container } = render(
      <DataCard
        title="Churn rate"
        value="1.8%"
        delta={{
          value: '-0.6%',
          direction: 'down',
          sentiment: 'positive',
          label: 'vs. Q3',
        }}
      />,
    )

    const deltaText = screen.getByText('-0.6%')
    expect(deltaText.parentElement).toHaveClass('text-am-success')
    expect(screen.getByText(/Decreased by/)).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders accessible loading state without violating a11y', async () => {
    const { container } = render(
      <DataCard
        title="Conversion rate"
        value="0%"
        loading
        loadingLabel="Fetching conversion metrics"
      />,
    )

    const article = screen.getByRole('article', { name: 'Conversion rate' })
    expect(article).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('status')).toHaveTextContent('Fetching conversion metrics')
    expect(screen.queryByText('0%')).not.toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
