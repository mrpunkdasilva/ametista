import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { GaugeMeter } from './gauge-meter'

describe('GaugeMeter', () => {
  it('renders an accessible semicircle meter with aria-valuenow and passes axe-core', async () => {
    const { container } = render(
      <GaugeMeter
        label="CPU utilization"
        value={68}
        description="Average usage over the last 5 minutes."
      />,
    )

    const meter = screen.getByRole('meter', { name: 'CPU utilization' })
    expect(meter).toHaveAttribute('aria-valuemin', '0')
    expect(meter).toHaveAttribute('aria-valuemax', '100')
    expect(meter).toHaveAttribute('aria-valuenow', '68')
    expect(meter).toHaveAttribute('aria-valuetext', '68%')
    expect(meter).toHaveAccessibleDescription('Average usage over the last 5 minutes.')
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')

    await expectNoA11yViolations(container)
  })

  it('clamps out-of-range values to min and max bounds', () => {
    const { rerender } = render(<GaugeMeter label="Quota" value={150} min={0} max={100} />)
    expect(screen.getByRole('meter', { name: 'Quota' })).toHaveAttribute('aria-valuenow', '100')

    rerender(<GaugeMeter label="Quota" value={-20} min={0} max={100} />)
    expect(screen.getByRole('meter', { name: 'Quota' })).toHaveAttribute('aria-valuenow', '0')
  })

  it('renders linear SVG variant with custom bounds, unit, and passes axe-core', async () => {
    const { container } = render(
      <GaugeMeter
        variant="linear"
        label="Memory used"
        value={12}
        min={0}
        max={16}
        unit=" GB"
        showBounds
        tone="auto"
      />,
    )

    const meter = screen.getByRole('meter', { name: 'Memory used' })
    expect(meter).toHaveAttribute('aria-valuenow', '12')
    expect(meter).toHaveAttribute('aria-valuemax', '16')
    expect(meter).toHaveAttribute('aria-valuetext', '12 GB')
    expect(screen.getByText('12 GB')).toBeInTheDocument()
    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.getByText('16')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('supports auto tone thresholds and custom valueText', () => {
    const { rerender } = render(
      <GaugeMeter label="Health score" value={85} tone="auto" valueText="85 / 100 pts" />,
    )
    expect(screen.getByText('85 / 100 pts')).toHaveClass('text-am-success')

    rerender(<GaugeMeter label="Health score" value={50} tone="auto" />)
    expect(screen.getByText('50%')).toHaveClass('text-am-warning')

    rerender(<GaugeMeter label="Health score" value={20} tone="auto" />)
    expect(screen.getByText('20%')).toHaveClass('text-am-danger')
  })

  it('supports visually hidden label while maintaining accessible name', async () => {
    const { container } = render(<GaugeMeter label="Upload speed" value={40} hideLabel />)

    const meter = screen.getByRole('meter', { name: 'Upload speed' })
    expect(meter).toBeInTheDocument()
    expect(screen.getByText('Upload speed')).toHaveClass('sr-only')

    await expectNoA11yViolations(container)
  })
})
