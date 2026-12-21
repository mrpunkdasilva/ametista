import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { EditableText } from './editable-text'

describe('EditableText', () => {
  it('renders display trigger cleanly and passes axe-core in both view and edit states', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <EditableText label="Project title" defaultValue="Quarterly roadmap" />,
    )

    const trigger = screen.getByRole('button', {
      name: 'Quarterly roadmap — Edit Project title',
    })
    expect(trigger).toBeInTheDocument()

    await expectNoA11yViolations(container)

    await user.click(trigger)
    expect(screen.getByRole('textbox', { name: 'Project title' })).toHaveFocus()

    await expectNoA11yViolations(container)
  })

  it('activates on Enter, saves edited text with Enter, and restores focus to the trigger', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()

    render(<EditableText label="Document name" defaultValue="Draft v1" onSave={onSave} />)

    const trigger = screen.getByRole('button', { name: /Draft v1/ })
    trigger.focus()
    await user.keyboard('{Enter}')

    const input = screen.getByRole('textbox', { name: 'Document name' })
    await user.clear(input)
    await user.type(input, 'Final specification{Enter}')

    expect(onSave).toHaveBeenCalledWith('Final specification')
    const updatedTrigger = screen.getByRole('button', { name: /Final specification/ })
    expect(updatedTrigger).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent('Changes saved.')
  })

  it('cancels editing with Escape or Cancel button without calling onSave', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    const onCancel = vi.fn()

    render(
      <EditableText
        label="Summary"
        defaultValue="Initial text"
        onSave={onSave}
        onCancel={onCancel}
      />,
    )

    await user.click(screen.getByRole('button', { name: /Initial text/ }))
    const input = screen.getByRole('textbox', { name: 'Summary' })
    await user.clear(input)
    await user.type(input, 'Unsaved change')
    await user.keyboard('{Escape}')

    expect(onSave).not.toHaveBeenCalled()
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: /Initial text/ })).toHaveFocus()

    await user.click(screen.getByRole('button', { name: /Initial text/ }))
    await user.type(screen.getByRole('textbox', { name: 'Summary' }), ' extra')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onSave).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: /Initial text/ })).toBeInTheDocument()
  })

  it('shows inline validation error when required and prevents saving empty text', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()

    render(<EditableText label="Title" defaultValue="Hello" required onSave={onSave} />)

    await user.click(screen.getByRole('button', { name: /Hello/ }))
    const input = screen.getByRole('textbox', { name: 'Title' })
    await user.clear(input)
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(onSave).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('This field cannot be empty.')
    expect(input).toHaveAttribute('aria-invalid', 'true')
  })
})
