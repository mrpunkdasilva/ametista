import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { ListBox, type ListBoxOption } from './list-box'

const sampleOptions: ListBoxOption[] = [
  { value: 'alpha', label: 'Alpha Model', description: 'Fast deterministic reasoning' },
  { value: 'beta', label: 'Beta Vision', description: 'Multimodal image analysis' },
  { value: 'gamma', label: 'Gamma Legacy', disabled: true },
  { value: 'delta', label: 'Delta Pro', description: 'Deep research synthesis' },
]

describe('ListBox', () => {
  it('supports single-selection with keyboard navigation and passes axe-core', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    const { container } = render(
      <ListBox
        label="Reasoning model"
        hint="Use arrow keys to navigate and Enter or Space to select."
        options={sampleOptions}
        defaultValue="alpha"
        onValueChange={onValueChange}
      />,
    )

    const listbox = screen.getByRole('listbox', { name: 'Reasoning model' })
    expect(listbox).not.toHaveAttribute('aria-multiselectable')

    await user.tab()
    expect(listbox).toHaveFocus()

    await user.keyboard('{ArrowDown}')
    expect(listbox).toHaveAttribute('aria-activedescendant', expect.stringContaining('-option-1'))

    await user.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenCalledWith('beta')
    expect(screen.getByRole('option', { name: /Beta Vision/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )

    // ArrowDown skips disabled "Gamma Legacy" and lands on "Delta Pro"
    await user.keyboard('{ArrowDown}{ }')
    expect(onValueChange).toHaveBeenLastCalledWith('delta')

    await expectNoA11yViolations(container)
  })

  it('supports multi-selection toggling, Ctrl+A, and type-ahead search', async () => {
    const user = userEvent.setup()
    const onValuesChange = vi.fn()

    const { container } = render(
      <ListBox
        label="Capabilities"
        multiple
        showSelectionCount
        options={sampleOptions}
        onValuesChange={onValuesChange}
      />,
    )

    const listbox = screen.getByRole('listbox', { name: 'Capabilities' })
    expect(listbox).toHaveAttribute('aria-multiselectable', 'true')

    await user.click(screen.getByRole('option', { name: /Alpha Model/ }))
    expect(onValuesChange).toHaveBeenLastCalledWith(['alpha'])
    expect(screen.getByText('1 selected')).toBeInTheDocument()

    // Type-ahead jumps to Delta Pro
    await user.keyboard('d')
    await user.keyboard('{ }')
    expect(onValuesChange).toHaveBeenLastCalledWith(['alpha', 'delta'])
    expect(screen.getByText('2 selected')).toBeInTheDocument()

    // Ctrl+A selects all enabled options (skips disabled Gamma Legacy)
    await user.keyboard('{Control>}a{/Control}')
    expect(onValuesChange).toHaveBeenLastCalledWith(['alpha', 'beta', 'delta'])

    await expectNoA11yViolations(container)
  })

  it('renders accessible empty and error states without a11y violations', async () => {
    const { container } = render(
      <ListBox
        label="Regions"
        options={[]}
        emptyMessage="No regions configured."
        error="Select at least one region."
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent('No regions configured.')
    expect(screen.getByRole('alert')).toHaveTextContent('Select at least one region.')

    await expectNoA11yViolations(container)
  })
})
