import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AiTokenMeter, resolveMeterStatus } from './ai-token-meter'

describe('AiTokenMeter', () => {
  it('computes human-friendly status tiers from usage thresholds', () => {
    expect(resolveMeterStatus(40)).toBe('normal')
    expect(resolveMeterStatus(75)).toBe('warning')
    expect(resolveMeterStatus(95)).toBe('critical')
  })

  it('renders an accessible meter without raw token jargon and passes axe-core', async () => {
    const { container } = render(
      <AiTokenMeter used={450} limit={1000} resetLabel="Resets in 5 days" />,
    )

    const meter = screen.getByRole('meter', { name: 'Conversation capacity' })
    expect(meter).toHaveAttribute('aria-valuemin', '0')
    expect(meter).toHaveAttribute('aria-valuemax', '100')
    expect(meter).toHaveAttribute('aria-valuenow', '45')
    expect(meter).toHaveAttribute('aria-valuetext', '45% used. Plenty of room available.')
    expect(screen.getByText('45% used')).toBeInTheDocument()
    expect(screen.getByText('Resets in 5 days')).toBeInTheDocument()
    expect(container.textContent).not.toMatch(/tokens?/i)

    await expectNoA11yViolations(container)
  })

  it('displays warning and critical guidance cleanly with action slot', async () => {
    const { container, rerender } = render(<AiTokenMeter used={820} limit={1000} />)

    expect(screen.getByText('Getting close to your current capacity.')).toBeInTheDocument()
    await expectNoA11yViolations(container)

    rerender(
      <AiTokenMeter
        used={1000}
        limit={1000}
        compact
        action={
          <button type="button" className="text-xs font-semibold underline">
            Start new chat
          </button>
        }
      />,
    )

    expect(
      screen.getByText('Limit reached. Start a fresh conversation or free up space.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start new chat' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
