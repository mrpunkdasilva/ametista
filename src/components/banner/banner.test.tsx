import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Button } from '../button/button'
import { Banner } from './banner'

describe('Banner', () => {
  it('renders contextual status banner with title, description, and action', async () => {
    const { container } = render(
      <Banner
        tone="info"
        title="Scheduled maintenance"
        action={
          <Button size="sm" variant="secondary">
            View status
          </Button>
        }
      >
        Systems will be briefly unavailable this Sunday at 02:00 UTC.
      </Banner>,
    )

    const banner = screen.getByRole('status')
    expect(banner).toHaveTextContent('Scheduled maintenance')
    expect(banner).toHaveTextContent('Systems will be briefly unavailable')
    expect(screen.getByRole('button', { name: 'View status' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('uses alert role for danger tone', async () => {
    const { container } = render(
      <Banner tone="danger" title="Payment failed">
        Update your billing details to restore access.
      </Banner>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Payment failed')
    await expectNoA11yViolations(container)
  })

  it('dismisses cleanly in uncontrolled mode and notifies onDismiss', async () => {
    const user = userEvent.setup()
    const onDismiss = vi.fn()

    const { container } = render(
      <Banner tone="warning" title="Trial ending soon" onDismiss={onDismiss}>
        3 days left on your workspace trial.
      </Banner>,
    )

    await expectNoA11yViolations(container)

    const dismissButton = screen.getByRole('button', { name: 'Dismiss banner' })
    await user.click(dismissButton)

    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('respects controlled open state', async () => {
    const user = userEvent.setup()
    const onDismiss = vi.fn()

    render(
      <Banner open={true} dismissible onDismiss={onDismiss} title="Controlled banner">
        Still visible until parent sets open=false.
      </Banner>,
    )

    await user.click(screen.getByRole('button', { name: 'Dismiss banner' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })
})
