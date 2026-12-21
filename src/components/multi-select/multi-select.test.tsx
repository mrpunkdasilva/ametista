import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { MultiSelect, type MultiSelectOption } from './multi-select'

const roleOptions: MultiSelectOption[] = [
  { value: 'admin', label: 'Admin', description: 'Full workspace access' },
  { value: 'editor', label: 'Editor', description: 'Create and edit content' },
  { value: 'viewer', label: 'Viewer', description: 'Read-only access' },
  { value: 'billing', label: 'Billing', disabled: true },
]

describe('MultiSelect', () => {
  it('opens dropdown, toggles multiple options, and removes selected tags', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    render(<MultiSelect label="Roles" options={roleOptions} onValueChange={onValueChange} />)

    const trigger = screen.getByRole('button', { name: 'Roles' })
    await user.click(trigger)

    const listbox = screen.getByRole('listbox', { name: 'Roles' })
    expect(listbox).toHaveAttribute('aria-multiselectable', 'true')

    await user.click(screen.getByRole('option', { name: /Admin/ }))
    expect(onValueChange).toHaveBeenLastCalledWith(['admin'])

    await user.click(screen.getByRole('option', { name: /Editor/ }))
    expect(onValueChange).toHaveBeenLastCalledWith(['admin', 'editor'])

    const removeAdminBtn = screen.getByRole('button', { name: 'Remove Admin' })
    await user.click(removeAdminBtn)
    expect(onValueChange).toHaveBeenLastCalledWith(['editor'])
    expect(screen.queryByRole('button', { name: 'Remove Admin' })).not.toBeInTheDocument()
  })

  it('filters options with the search input and clears all selections', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    render(
      <MultiSelect
        label="Roles"
        options={roleOptions}
        defaultValue={['admin', 'editor']}
        onValueChange={onValueChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: /Roles, 2 selected/ }))

    const search = screen.getByRole('searchbox', { name: 'Filter options...' })
    await user.type(search, 'view')

    expect(screen.getByRole('option', { name: /Viewer/ })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /Admin/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear all' }))
    expect(onValueChange).toHaveBeenLastCalledWith([])
  })

  it('supports keyboard navigation without search input and closes on Escape', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    render(
      <MultiSelect
        label="Roles"
        options={roleOptions}
        searchable={false}
        onValueChange={onValueChange}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Roles' })
    trigger.focus()
    await user.keyboard('{Enter}')

    expect(screen.getByRole('listbox', { name: 'Roles' })).toHaveFocus()
    await user.keyboard('{ArrowDown}{Enter}')

    expect(onValueChange).toHaveBeenCalledWith(['editor'])

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('has no accessibility violations closed and open', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <MultiSelect
        label="Permissions"
        hint="Choose one or more roles"
        defaultValue={['admin']}
        options={roleOptions}
      />,
    )

    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('button', { name: /Permissions, 1 selected/ }))
    expect(screen.getByRole('listbox', { name: 'Permissions' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
