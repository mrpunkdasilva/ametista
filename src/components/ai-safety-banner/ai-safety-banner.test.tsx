import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AiSafetyBanner } from './ai-safety-banner'

describe('AiSafetyBanner', () => {
  it('renders a modeless region notice with title, description, and passes axe-core', async () => {
    const { container } = render(
      <AiSafetyBanner
        tone="warning"
        title="Verify financial figures before sharing"
        description="Summaries may omit recent adjustments from external spreadsheets."
        action={
          <button type="button" className="text-xs font-semibold underline">
            Review sources
          </button>
        }
      />,
    )

    const region = screen.getByRole('region', {
      name: 'Verify financial figures before sharing',
    })
    expect(region).toBeInTheDocument()
    expect(
      screen.getByText('Summaries may omit recent adjustments from external spreadsheets.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Review sources' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('uses role="alert" for danger guardrail notices', async () => {
    const { container } = render(
      <AiSafetyBanner
        tone="danger"
        title="Action paused for safety review"
        description="Sensitive records cannot be exported automatically."
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Action paused for safety review')

    await expectNoA11yViolations(container)
  })

  it('dismisses cleanly and announces dismissal via polite live region', async () => {
    const user = userEvent.setup()
    const onDismiss = vi.fn()

    const { container } = render(
      <AiSafetyBanner
        title="Check citations before publishing"
        dismissible
        onDismiss={onDismiss}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Dismiss notice' }))

    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('region')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Notice dismissed.')

    await expectNoA11yViolations(container)
  })
})
