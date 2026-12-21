import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { BarChartIcon } from '../icon'
import { StatComparison } from './stat-comparison'

describe('StatComparison', () => {
  it('renders current and previous values with semantic labels and passes axe-core', async () => {
    const { container } = render(
      <StatComparison
        label="Monthly revenue"
        previousLabel="Last month"
        previousValue="$12,400"
        currentLabel="This month"
        currentValue="$15,500"
        delta="+25.0%"
        trend="up"
        description="Compared against previous 30-day billing cycle"
        icon={<BarChartIcon className="size-4" />}
      />,
    )

    expect(screen.getByRole('article', { name: 'Monthly revenue' })).toBeInTheDocument()
    expect(screen.getByText('Last month')).toBeInTheDocument()
    expect(screen.getByText('$12,400')).toBeInTheDocument()
    expect(screen.getByText('This month')).toBeInTheDocument()
    expect(screen.getByText('$15,500')).toBeInTheDocument()
    expect(screen.getByText('+25.0%')).toBeInTheDocument()
    expect(screen.getByText(/Increased:/)).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('infers downward trend and supports explicit positive sentiment for latency reductions', async () => {
    const { container } = render(
      <StatComparison
        label="P95 response latency"
        previousValue={420}
        currentValue={180}
        delta="-240 ms"
        sentiment="positive"
        previousLabel="Before optimization"
        currentLabel="After optimization"
      />,
    )

    const deltaText = screen.getByText('-240 ms')
    expect(deltaText.parentElement).toHaveClass('text-am-success')
    expect(screen.getByText(/Decreased:/)).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders stacked layout cleanly without delta', async () => {
    const { container } = render(
      <StatComparison label="Active seats" previousValue={42} currentValue={42} layout="stacked" />,
    )

    expect(screen.getByText('Previous')).toBeInTheDocument()
    expect(screen.getByText('Current')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
