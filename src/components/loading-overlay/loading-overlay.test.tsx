import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { LoadingOverlay } from './loading-overlay'

describe('LoadingOverlay', () => {
  it('sets aria-busy on scoped content and announces status without blocking focus outside', async () => {
    const { container, rerender } = render(
      <LoadingOverlay loading label="Refreshing metrics" detail="This may take a few seconds">
        <div data-testid="scoped-content">
          <p>Revenue: $42,000</p>
        </div>
      </LoadingOverlay>,
    )

    const busyRegion = screen.getByTestId('scoped-content').parentElement
    expect(busyRegion).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('status')).toHaveTextContent(
      'Refreshing metrics This may take a few seconds',
    )
    expect(screen.getByText('Revenue: $42,000')).toBeInTheDocument()

    await expectNoA11yViolations(container)

    rerender(
      <LoadingOverlay loading={false} label="Refreshing metrics">
        <div data-testid="scoped-content">
          <p>Revenue: $42,000</p>
        </div>
      </LoadingOverlay>,
    )

    expect(busyRegion).toHaveAttribute('aria-busy', 'false')
    expect(screen.getByRole('status')).toHaveTextContent('')
    expect(screen.queryByText('Refreshing metrics')).not.toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('keeps scoped interaction non-blocking by default and supports cancel callback', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()
    const onAction = vi.fn()

    const { container } = render(
      <LoadingOverlay loading label="Syncing" onCancel={onCancel} cancelLabel="Stop sync">
        <button type="button" onClick={onAction}>
          Inspect row
        </button>
      </LoadingOverlay>,
    )

    await user.click(screen.getByRole('button', { name: 'Inspect row' }))
    expect(onAction).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Stop sync' }))
    expect(onCancel).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })

  it('applies inert when blockInteraction is enabled', async () => {
    const { container } = render(
      <LoadingOverlay loading blockInteraction label="Saving changes">
        <button type="button">Submit</button>
      </LoadingOverlay>,
    )

    const busyWrapper = screen.getByRole('button', { name: 'Submit' }).parentElement
    expect(busyWrapper).toHaveAttribute('inert')

    await expectNoA11yViolations(container)
  })
})
