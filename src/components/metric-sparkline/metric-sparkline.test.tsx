import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { MetricSparkline } from './metric-sparkline'

describe('MetricSparkline', () => {
  it('renders an inline SVG with explicit dimensions and accessible trend summary', async () => {
    const { container } = render(
      <MetricSparkline
        label="Weekly signups"
        data={[12, 18, 15, 22, 29]}
        value="29"
        delta="+141%"
        width={120}
        height={32}
      />,
    )

    const graphic = screen.getByRole('img', {
      name: /Weekly signups: 5 data points, min 12, max 29, trending up from 12 to 29/i,
    })
    expect(graphic).toHaveAttribute('width', '120')
    expect(graphic).toHaveAttribute('height', '32')
    expect(screen.getByText('Weekly signups')).toBeInTheDocument()
    expect(screen.getByText('29')).toBeInTheDocument()
    expect(screen.getByText('+141%')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('supports custom summary, empty data, and single-point series', async () => {
    const { container, rerender } = render(
      <MetricSparkline label="Error rate" data={[]} summary="Error rate has no observations" />,
    )

    expect(screen.getByRole('img', { name: 'Error rate has no observations' })).toBeInTheDocument()
    await expectNoA11yViolations(container)

    rerender(<MetricSparkline label="Latency" data={[42.5]} hideLabel />)
    expect(screen.getByRole('img', { name: 'Latency: single value 42.50' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('handles downward and flat trends cleanly', () => {
    const { rerender } = render(<MetricSparkline label="Churn" data={[10, 8, 6, 4]} />)
    expect(screen.getByRole('img', { name: /trending down from 10 to 4/i })).toBeInTheDocument()

    rerender(<MetricSparkline label="Uptime" data={[99, 99, 99]} />)
    expect(screen.getByRole('img', { name: /steady from 99 to 99/i })).toBeInTheDocument()
  })
})
