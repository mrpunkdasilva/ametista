import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Button } from '../button/button'
import { ResultBanner } from './result-banner'

describe('ResultBanner', () => {
  it('renders success outcome summary with metrics and passes axe-core', async () => {
    const { container } = render(
      <ResultBanner
        tone="success"
        title="Import completed"
        description="All records were validated and saved."
        showStatusBadge
        summaryItems={[
          { label: 'Processed', value: '128' },
          { label: 'Updated', value: '14' },
          { label: 'Errors', value: '0' },
        ]}
        actions={<Button size="sm">View report</Button>}
      />,
    )

    const banner = screen.getByRole('status')
    expect(banner).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Import completed' })).toBeInTheDocument()
    expect(screen.getByText('Success')).toBeInTheDocument()
    expect(screen.getByText('Processed')).toBeInTheDocument()
    expect(screen.getByText('128')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'View report' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('uses assertive alert role for error tone', async () => {
    const { container } = render(
      <ResultBanner
        tone="error"
        title="Sync failed"
        description="Check your credentials and try again."
      />,
    )

    const alert = screen.getByRole('alert')
    expect(alert).toHaveAttribute('aria-live', 'assertive')
    expect(screen.getByRole('heading', { level: 2, name: 'Sync failed' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('fires onDismiss when dismiss button is clicked', async () => {
    const user = userEvent.setup()
    const onDismiss = vi.fn()

    render(
      <ResultBanner
        tone="info"
        title="Draft saved"
        onDismiss={onDismiss}
        dismissLabel="Close summary"
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Close summary' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })
})
