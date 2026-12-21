import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AnnouncementBar } from './announcement-bar'

describe('AnnouncementBar', () => {
  it('renders top announcement region with polite live region and passes axe-core', async () => {
    const { container } = render(
      <AnnouncementBar
        badge="New"
        message="Workspace search now supports instant document summaries."
        href="https://example.com/changelog"
        actionLabel="Read changelog"
        external
      />,
    )

    expect(screen.getByRole('region', { name: 'Site announcement' })).toBeInTheDocument()
    expect(screen.getByText('New')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Workspace search now supports instant document summaries.',
    )

    const link = screen.getByRole('link', { name: 'Read changelog (opens in a new tab)' })
    expect(link).toHaveAttribute('href', 'https://example.com/changelog')
    expect(link).toHaveAttribute('rel', 'noreferrer noopener')

    await expectNoA11yViolations(container)
  })

  it('dismisses when clicked and updates the polite live region', async () => {
    const user = userEvent.setup()
    const onDismiss = vi.fn()

    const { container } = render(
      <AnnouncementBar
        tone="warning"
        message="Scheduled maintenance starts Sunday at 02:00 UTC."
        onDismiss={onDismiss}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Dismiss announcement' }))

    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('region')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Announcement dismissed.')

    await expectNoA11yViolations(container)
  })

  it('supports non-dismissible and controlled open states', async () => {
    const { container, rerender } = render(
      <AnnouncementBar tone="info" message="Version 2.1 is live." dismissible={false} open />,
    )

    expect(screen.queryByRole('button', { name: 'Dismiss announcement' })).not.toBeInTheDocument()
    await expectNoA11yViolations(container)

    rerender(
      <AnnouncementBar
        tone="info"
        message="Version 2.1 is live."
        dismissible={false}
        open={false}
      />,
    )

    expect(screen.queryByRole('region')).not.toBeInTheDocument()
  })
})
