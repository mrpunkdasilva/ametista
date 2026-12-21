import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Button } from '../button/button'
import { ErrorBoundaryFallback } from './error-boundary-fallback'

describe('ErrorBoundaryFallback', () => {
  it('renders accessible alert semantics with recovery actions and passes axe-core', async () => {
    const resetErrorBoundary = vi.fn()
    const { container } = render(
      <ErrorBoundaryFallback
        error={new Error('Network timeout')}
        resetErrorBoundary={resetErrorBoundary}
        secondaryAction={<Button variant="tertiary">Go home</Button>}
      />,
    )

    const alert = screen.getByRole('alert')
    expect(alert).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Something went wrong' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Go home' })).toBeInTheDocument()
    expect(screen.queryByText(/Network timeout/)).not.toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('calls resetErrorBoundary when Try again is clicked', async () => {
    const user = userEvent.setup()
    const resetErrorBoundary = vi.fn()

    render(<ErrorBoundaryFallback resetErrorBoundary={resetErrorBoundary} />)

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(resetErrorBoundary).toHaveBeenCalledTimes(1)
  })

  it('toggles technical error details accessibly when showDetails is enabled', async () => {
    const user = userEvent.setup()

    const { container } = render(
      <ErrorBoundaryFallback
        error={new Error('Unexpected token at line 42')}
        showDetails
        onRetry={vi.fn()}
      />,
    )

    const toggle = screen.getByRole('button', { name: 'Technical details' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText(/Unexpected token at line 42/)).not.toBeInTheDocument()

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/Unexpected token at line 42/)).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
