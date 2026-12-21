import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { SplitButton } from './split-button'

describe('SplitButton', () => {
  it('renders primary action and dropdown trigger without axe violations', async () => {
    const onSave = vi.fn()
    const { container } = render(
      <SplitButton
        label="Publish"
        onClick={onSave}
        items={[
          { id: 'schedule', label: 'Schedule publish', onSelect: vi.fn() },
          { id: 'draft', label: 'Save as draft', onSelect: vi.fn() },
        ]}
      />,
    )

    expect(screen.getByRole('group', { name: 'Publish actions' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Publish' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'More Publish options' })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('invokes primary onClick independently of secondary menu', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const onSecondary = vi.fn()

    render(
      <SplitButton
        label="Save"
        onClick={onClick}
        items={[{ id: 'save-copy', label: 'Save a copy', onSelect: onSecondary }]}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onSecondary).not.toHaveBeenCalled()
  })

  it('opens secondary dropdown via keyboard, runs item action, and restores focus on Escape', async () => {
    const user = userEvent.setup()
    const onDuplicate = vi.fn()
    const onDelete = vi.fn()

    render(
      <SplitButton
        label="Export"
        onClick={vi.fn()}
        items={[
          { id: 'duplicate', label: 'Export as CSV', onSelect: onDuplicate },
          {
            id: 'delete',
            label: 'Clear export queue',
            onSelect: onDelete,
            danger: true,
            separatorBefore: true,
          },
        ]}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'More Export options' })
    trigger.focus()
    await user.keyboard('{Enter}')

    const menu = await screen.findByRole('menu')
    expect(menu).toBeVisible()

    await user.click(screen.getByRole('menuitem', { name: 'Export as CSV' }))
    expect(onDuplicate).toHaveBeenCalledTimes(1)
    expect(trigger).toHaveFocus()

    await user.keyboard('{Enter}')
    await screen.findByRole('menu')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('disables actions when loading or disabled', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()

    render(
      <SplitButton
        label="Deploy"
        loading
        onClick={onClick}
        items={[{ id: 'preview', label: 'Deploy preview', onSelect: vi.fn() }]}
      />,
    )

    const primary = screen.getByRole('button', { name: 'Deploy' })
    const trigger = screen.getByRole('button', { name: 'More Deploy options' })

    expect(primary).toBeDisabled()
    expect(primary).toHaveAttribute('aria-busy', 'true')
    expect(trigger).toBeDisabled()

    await user.click(primary)
    expect(onClick).not.toHaveBeenCalled()
  })
})
