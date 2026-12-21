import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { StatusDot } from './status-dot'

describe('StatusDot', () => {
  it('renders default status label and passes axe-core across statuses', async () => {
    const { container } = render(
      <div className="flex gap-4">
        <StatusDot status="online" />
        <StatusDot status="degraded" />
        <StatusDot status="offline" />
        <StatusDot status="busy" pulse />
        <StatusDot status="idle" appearance="pill" />
      </div>,
    )

    expect(screen.getByText('Online')).toBeInTheDocument()
    expect(screen.getByText('Degraded')).toBeInTheDocument()
    expect(screen.getByText('Offline')).toBeInTheDocument()
    expect(screen.getByText('Busy')).toBeInTheDocument()
    expect(screen.getByText('Idle')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('supports custom label, pill appearance, and polite live region mode', async () => {
    const { container } = render(
      <StatusDot status="online" label="API Operational" appearance="pill" live pulse />,
    )

    const liveStatus = screen.getByRole('status')
    expect(liveStatus).toHaveTextContent('API Operational')
    expect(liveStatus).toHaveAttribute('aria-live', 'polite')

    await expectNoA11yViolations(container)
  })

  it('does not expose status role when live is false', () => {
    render(<StatusDot status="degraded" label="High latency" />)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByText('High latency')).toBeInTheDocument()
  })
})
