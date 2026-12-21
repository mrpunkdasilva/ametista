import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AiContextPill } from './ai-context-pill'

describe('AiContextPill', () => {
  it('renders context attachment with separate accessible remove button and passes axe-core', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    const onClick = vi.fn()

    const { container } = render(
      <AiContextPill
        label="Q4-Financials.pdf"
        detail="12 pages"
        kind="file"
        onClick={onClick}
        onRemove={onRemove}
      />,
    )

    const previewBtn = screen.getByRole('button', { name: /^Q4-Financials\.pdf/i })
    const removeBtn = screen.getByRole('button', { name: 'Remove Q4-Financials.pdf' })

    await user.click(previewBtn)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onRemove).not.toHaveBeenCalled()

    await user.click(removeBtn)
    expect(onRemove).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })

  it('supports toggleable selection state with aria-pressed', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()

    const { container } = render(
      <AiContextPill
        label="Workspace Docs"
        kind="knowledge"
        defaultSelected={false}
        onToggle={onToggle}
      />,
    )

    const toggleBtn = screen.getByRole('button', { name: 'Workspace Docs' })
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false')

    await user.click(toggleBtn)
    expect(onToggle).toHaveBeenCalledWith(true)
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'true')

    await expectNoA11yViolations(container)
  })

  it('renders loading and error status states without violating accessibility', async () => {
    const { container, rerender } = render(
      <AiContextPill label="Repository index" detail="Indexing..." status="loading" />,
    )

    expect(screen.getByText('Repository index')).toBeInTheDocument()
    await expectNoA11yViolations(container)

    rerender(
      <AiContextPill
        label="Broken-link.md"
        detail="Failed to read"
        status="error"
        onRemove={vi.fn()}
      />,
    )
    expect(screen.getByRole('button', { name: 'Remove Broken-link.md' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
