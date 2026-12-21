import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { InlineEdit } from './inline-edit'

describe('InlineEdit', () => {
  it('enters edit mode, saves valid changes, and restores focus to trigger', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()

    const { container } = render(
      <InlineEdit label="Project name" showLabel defaultValue="Ametista UI" onSave={onSave} />,
    )

    const trigger = screen.getByRole('button', { name: /Ametista UI, edit Project name/i })
    await expectNoA11yViolations(container)

    await user.click(trigger)
    const input = screen.getByRole('textbox', { name: /Project name/i })
    expect(input).toHaveFocus()
    await expectNoA11yViolations(container)

    await user.clear(input)
    await user.type(input, 'Opala Design System')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(onSave).toHaveBeenCalledWith('Opala Design System')
    const updatedTrigger = screen.getByRole('button', {
      name: /Opala Design System, edit Project name/i,
    })
    expect(updatedTrigger).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent('Changes saved.')
  })

  it('cancels on Escape without saving and restores original value and focus', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    const onCancel = vi.fn()

    render(
      <InlineEdit label="Title" defaultValue="Initial title" onSave={onSave} onCancel={onCancel} />,
    )

    const trigger = screen.getByRole('button', { name: /Initial title, edit Title/i })
    await user.click(trigger)

    const input = screen.getByRole('textbox', { name: 'Title' })
    await user.clear(input)
    await user.type(input, 'Unsaved draft')
    await user.keyboard('{Escape}')

    expect(onSave).not.toHaveBeenCalled()
    expect(onCancel).toHaveBeenCalledTimes(1)
    const restoredTrigger = screen.getByRole('button', { name: /Initial title, edit Title/i })
    expect(restoredTrigger).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent('Edit cancelled.')
  })

  it('displays validation error with aria-invalid and blocks saving invalid input', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()

    const { container } = render(
      <InlineEdit
        label="Endpoint slug"
        defaultValue="users"
        required
        validate={(val) => (val.includes(' ') ? 'Slug cannot contain spaces.' : undefined)}
        onSave={onSave}
      />,
    )

    await user.click(screen.getByRole('button', { name: /users, edit Endpoint slug/i }))
    const input = screen.getByRole('textbox', { name: 'Endpoint slug' })

    await user.clear(input)
    await user.type(input, 'invalid slug{Enter}')

    expect(onSave).not.toHaveBeenCalled()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Slug cannot contain spaces.')
    expect(input).toHaveFocus()
    await expectNoA11yViolations(container)

    await user.clear(input)
    await user.type(input, 'valid-slug{Enter}')
    expect(onSave).toHaveBeenCalledWith('valid-slug')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('supports multiline editing via Ctrl+Enter', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()

    render(
      <InlineEdit
        label="Summary"
        multiline
        defaultValue="Line 1"
        hint="Press Ctrl+Enter to save"
        onSave={onSave}
      />,
    )

    await user.click(screen.getByRole('button', { name: /Line 1, edit Summary/i }))
    const textarea = screen.getByRole('textbox', { name: 'Summary' })
    await user.type(textarea, ' updated{Control>}{Enter}{/Control}')

    expect(onSave).toHaveBeenCalledWith('Line 1 updated')
  })
})
