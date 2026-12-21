import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { MentionInput, type MentionOption } from './mention-input'

const people: MentionOption[] = [
  { id: '1', label: 'Ana Silva', handle: 'ana', subtitle: 'Product Design' },
  { id: '2', label: 'Bruno Costa', handle: 'bruno', subtitle: 'Engineering' },
  { id: '3', label: 'Clara Mendes', handle: 'clara', subtitle: 'Data Science', disabled: true },
]

describe('MentionInput', () => {
  it('opens suggestion list on @ trigger and filters by query', async () => {
    const user = userEvent.setup()
    render(<MentionInput label="Comment" options={people} />)

    const input = screen.getByRole('combobox', { name: 'Comment' })
    expect(input).toHaveAttribute('aria-expanded', 'false')

    await user.type(input, 'Hello @br')

    expect(input).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('listbox', { name: 'Comment suggestions' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /Bruno Costa/ })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /Ana Silva/ })).not.toBeInTheDocument()
  })

  it('inserts selected mention via keyboard navigation', async () => {
    const user = userEvent.setup()
    const onMentionSelect = vi.fn()
    const onValueChange = vi.fn()

    render(
      <MentionInput
        label="Assign reviewer"
        options={people}
        onValueChange={onValueChange}
        onMentionSelect={onMentionSelect}
      />,
    )

    const input = screen.getByRole('combobox', { name: 'Assign reviewer' })
    await user.type(input, 'Please review @')
    await user.keyboard('{ArrowDown}{Enter}')

    expect(input).toHaveValue('Please review @bruno ')
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(onMentionSelect).toHaveBeenCalledWith(people[1], 'Please review @bruno ')
    expect(onValueChange).toHaveBeenLastCalledWith('Please review @bruno ')
  })

  it('supports multiline mode, empty state, and Escape dismissal', async () => {
    const user = userEvent.setup()
    render(<MentionInput label="Notes" multiline options={people} emptyMessage="No users found." />)

    const textarea = screen.getByRole('combobox', { name: 'Notes' })
    expect(textarea.tagName).toBe('TEXTAREA')

    await user.type(textarea, '@zzz')
    expect(screen.getByText('No users found.')).toHaveAttribute('role', 'status')

    await user.keyboard('{Escape}')
    expect(textarea).toHaveAttribute('aria-expanded', 'false')
  })

  it('has no accessibility violations when closed and when open', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <MentionInput label="Message" hint="Use @ to mention teammates" options={people} />,
    )

    await expectNoA11yViolations(container)

    const input = screen.getByRole('combobox', { name: 'Message' })
    await user.type(input, '@')

    expect(input).toHaveAttribute('aria-expanded', 'true')
    await expectNoA11yViolations(container)
  })
})
