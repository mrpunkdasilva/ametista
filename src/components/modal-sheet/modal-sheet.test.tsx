import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { ModalSheet, ModalSheetClose } from './modal-sheet'

describe('ModalSheet', () => {
  it('opens from trigger, exposes accessible dialog semantics, and restores focus on Escape', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()

    render(
      <ModalSheet
        title="Filter results"
        description="Narrow down orders by status and date."
        trigger={<button type="button">Open filters</button>}
        onOpenChange={onOpenChange}
        footer={<ModalSheetClose render={<button type="button">Apply</button>} />}
      >
        <p>Filter controls go here.</p>
      </ModalSheet>,
    )

    const trigger = screen.getByRole('button', { name: 'Open filters' })
    await user.click(trigger)

    const dialog = screen.getByRole('dialog', { name: 'Filter results' })
    expect(dialog).toBeInTheDocument()
    expect(dialog).toHaveAttribute('data-presentation', 'responsive')
    expect(screen.getByText('Narrow down orders by status and date.')).toBeInTheDocument()
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything())

    await expectNoA11yViolations(document.body)

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('closes when clicking the close button and supports explicit sheet presentation', async () => {
    const user = userEvent.setup()

    render(
      <ModalSheet title="Quick actions" defaultOpen presentation="sheet" closeLabel="Dismiss sheet">
        <p>Sheet content</p>
      </ModalSheet>,
    )

    const dialog = screen.getByRole('dialog', { name: 'Quick actions' })
    expect(dialog).toHaveAttribute('data-presentation', 'sheet')

    await user.click(screen.getByRole('button', { name: 'Dismiss sheet' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
