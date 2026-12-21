import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { ProgressCircle } from './progress-circle'

describe('ProgressCircle', () => {
  it('renders determinate SVG progressbar with WAI-ARIA attributes and passes axe-core', async () => {
    const { container } = render(<ProgressCircle label="Upload progress" value={72} />)

    const bar = screen.getByRole('progressbar', { name: 'Upload progress' })
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '100')
    expect(bar).toHaveAttribute('aria-valuenow', '72')
    expect(bar).toHaveAttribute('aria-valuetext', '72%')
    expect(screen.getByText('72%')).toBeInTheDocument()

    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('width', '56')
    expect(svg).toHaveAttribute('height', '56')

    await expectNoA11yViolations(container)
  })

  it('clamps out-of-range values and supports custom min/max and valueText', () => {
    render(
      <ProgressCircle
        label="Completed steps"
        value={12}
        min={0}
        max={5}
        valueText="5/5"
        showLabel
      />,
    )

    const bar = screen.getByRole('progressbar', { name: 'Completed steps' })
    expect(bar).toHaveAttribute('aria-valuenow', '5')
    expect(bar).toHaveAttribute('aria-valuetext', '5/5')
    expect(screen.getByText('5/5')).toBeInTheDocument()
    expect(screen.getByText('Completed steps')).toBeInTheDocument()
  })

  it('omits aria-valuenow in indeterminate mode and passes axe-core', async () => {
    const { container } = render(
      <ProgressCircle label="Syncing workspace" indeterminate showLabel />,
    )

    const bar = screen.getByRole('progressbar', { name: 'Syncing workspace' })
    expect(bar).not.toHaveAttribute('aria-valuenow')
    expect(bar).toHaveAttribute('aria-valuetext', 'Loading')

    await expectNoA11yViolations(container)
  })
})
