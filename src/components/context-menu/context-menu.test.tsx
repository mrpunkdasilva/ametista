import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { ContextMenu } from './context-menu'

describe('ContextMenu', () => {
  it('opens on right-click, executes an action, and passes axe-core', async () => {
    const user = userEvent.setup()
    const onCopy = vi.fn()
    const onDelete = vi.fn()

    const { container } = render(
      <ContextMenu
        ariaLabel="Document card"
        items={[
          { id: 'copy', label: 'Copy link', shortcut: 'Ctrl+C', onSelect: onCopy },
          {
            id: 'delete',
            label: 'Delete',
            danger: true,
            separatorBefore: true,
            onSelect: onDelete,
          },
        ]}
      >
        <div className="p-4">Right-click this card</div>
      </ContextMenu>,
    )

    await expectNoA11yViolations(container)

    const region = screen.getByRole('region', { name: 'Document card' })
    await user.pointer({ keys: '[MouseRight]', target: region })

    const menu = await screen.findByRole('menu', { name: 'Context menu' })
    expect(menu).toBeVisible()
    await expectNoA11yViolations(document.body)

    await user.click(screen.getByRole('menuitem', { name: /Copy link/i }))
    expect(onCopy).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('opens via Shift+F10 and ContextMenu key and restores focus on Escape', async () => {
    const user = userEvent.setup()
    const onEdit = vi.fn()

    render(
      <ContextMenu
        ariaLabel="Editable item"
        groups={[
          {
            id: 'actions',
            label: 'Item actions',
            items: [
              { id: 'edit', label: 'Rename', onSelect: onEdit },
              { id: 'archive', label: 'Archive', disabled: true, onSelect: vi.fn() },
            ],
          },
        ]}
      >
        <div className="p-4">Press Shift+F10 here</div>
      </ContextMenu>,
    )

    const region = screen.getByRole('region', { name: 'Editable item' })
    region.focus()
    expect(region).toHaveFocus()

    await user.keyboard('{Shift>}{F10}{/Shift}')
    expect(await screen.findByRole('menu')).toBeVisible()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(region).toHaveFocus()

    await user.keyboard('{ContextMenu}')
    expect(await screen.findByRole('menu')).toBeVisible()

    await user.click(screen.getByRole('menuitem', { name: 'Rename' }))
    expect(onEdit).toHaveBeenCalledTimes(1)
  })
})
