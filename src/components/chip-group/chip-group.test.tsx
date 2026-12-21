import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TagIcon } from '../icon'
import { expectNoA11yViolations } from '../../tests/a11y'
import { ChipGroup } from './chip-group'

const options = [
  { value: 'all', label: 'All', count: 24 },
  {
    value: 'ui',
    label: 'UI Components',
    count: 14,
    icon: <TagIcon aria-hidden="true" className="size-3.5" />,
  },
  { value: 'a11y', label: 'Accessibility', count: 6 },
  { value: 'archived', label: 'Archived', disabled: true },
]

describe('ChipGroup', () => {
  it('renders toggle chips with aria-pressed and passes axe-core', async () => {
    const { container } = render(
      <ChipGroup label="Category filters" options={options} defaultValue={['ui']} />,
    )

    expect(screen.getByRole('group', { name: 'Category filters' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /All/i })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: /UI Components/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: /Archived/i })).toBeDisabled()

    await expectNoA11yViolations(container)
  })

  it('supports multi-select toggling and single-select mode', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    const { unmount } = render(
      <ChipGroup options={options} defaultValue={['all']} onValueChange={onValueChange} />,
    )

    await user.click(screen.getByRole('button', { name: /Accessibility/i }))
    expect(onValueChange).toHaveBeenLastCalledWith(['all', 'a11y'])

    await user.click(screen.getByRole('button', { name: /All/i }))
    expect(onValueChange).toHaveBeenLastCalledWith(['a11y'])

    unmount()

    const onSingleChange = vi.fn()
    render(
      <ChipGroup
        options={options}
        selectionMode="single"
        allowEmpty={false}
        defaultValue={['all']}
        onValueChange={onSingleChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: /All/i }))
    expect(onSingleChange).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: /Accessibility/i }))
    expect(onSingleChange).toHaveBeenCalledWith(['a11y'])
  })

  it('supports roving keyboard focus skipping disabled options', async () => {
    const user = userEvent.setup()

    render(<ChipGroup options={options} defaultValue={['all']} />)

    const allBtn = screen.getByRole('button', { name: /All/i })
    const uiBtn = screen.getByRole('button', { name: /UI Components/i })
    const a11yBtn = screen.getByRole('button', { name: /Accessibility/i })

    expect(allBtn).toHaveAttribute('tabindex', '0')
    expect(uiBtn).toHaveAttribute('tabindex', '-1')
    expect(a11yBtn).toHaveAttribute('tabindex', '-1')

    allBtn.focus()
    await user.keyboard('{ArrowRight}')
    expect(uiBtn).toHaveFocus()
    expect(uiBtn).toHaveAttribute('tabindex', '0')

    await user.keyboard('{ArrowRight}')
    expect(a11yBtn).toHaveFocus()

    // Wraps past disabled "Archived" back to "All"
    await user.keyboard('{ArrowRight}')
    expect(allBtn).toHaveFocus()

    await user.keyboard('{End}')
    expect(a11yBtn).toHaveFocus()

    await user.keyboard('{Home}')
    expect(allBtn).toHaveFocus()
  })
})
