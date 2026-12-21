import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge } from '../badge'
import { expectNoA11yViolations } from '../../tests/a11y'
import { SeparatorLabel } from './separator-label'

describe('SeparatorLabel', () => {
  it('renders a semantic horizontal separator with centered label and passes axe-core', async () => {
    const { container } = render(<SeparatorLabel label="Or continue with" />)

    const separator = screen.getByRole('separator')
    expect(separator).toHaveAttribute('aria-orientation', 'horizontal')
    expect(screen.getByText('Or continue with')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('supports badge and pill variants with tones and custom children', async () => {
    const { container } = render(
      <div className="flex flex-col gap-4">
        <SeparatorLabel variant="pill" tone="primary" label="Today" />
        <SeparatorLabel variant="badge" tone="success" label="New messages" />
        <SeparatorLabel align="start">
          <Badge tone="warning">Archived</Badge>
        </SeparatorLabel>
      </div>,
    )

    expect(screen.getByText('Today')).toBeInTheDocument()
    expect(screen.getByText('New messages')).toBeInTheDocument()
    expect(screen.getByText('Archived')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('supports decorative mode without exposing a separator role', () => {
    const { container } = render(<SeparatorLabel label="Section break" decorative />)

    expect(screen.queryByRole('separator')).not.toBeInTheDocument()
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  })

  it('renders start and end alignments with only the appropriate divider line', () => {
    const { rerender, container } = render(<SeparatorLabel label="Start" align="start" />)
    expect(container.querySelectorAll('span[aria-hidden="true"]')).toHaveLength(1)

    rerender(<SeparatorLabel label="End" align="end" />)
    expect(container.querySelectorAll('span[aria-hidden="true"]')).toHaveLength(1)

    rerender(<SeparatorLabel label="Center" align="center" />)
    expect(container.querySelectorAll('span[aria-hidden="true"]')).toHaveLength(2)
  })
})
