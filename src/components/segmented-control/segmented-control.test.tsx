import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { LayoutGridIcon, ListIcon } from '../icon'
import { expectNoA11yViolations } from '../../tests/a11y'
import { SegmentedControl, type SegmentedControlOption } from './segmented-control'

const viewOptions: readonly SegmentedControlOption[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]

describe('SegmentedControl', () => {
  it('renders an accessible radiogroup with the first enabled option selected by default', async () => {
    const { container } = render(<SegmentedControl label="Calendar view" options={viewOptions} />)

    const group = screen.getByRole('radiogroup', { name: 'Calendar view' })
    expect(group).toHaveAttribute('aria-orientation', 'horizontal')

    const day = screen.getByRole('radio', { name: 'Day' })
    const week = screen.getByRole('radio', { name: 'Week' })
    const month = screen.getByRole('radio', { name: 'Month' })

    expect(day).toHaveAttribute('aria-checked', 'true')
    expect(day).toHaveAttribute('tabindex', '0')
    expect(week).toHaveAttribute('aria-checked', 'false')
    expect(week).toHaveAttribute('tabindex', '-1')
    expect(month).toHaveAttribute('aria-checked', 'false')
    expect(month).toHaveAttribute('tabindex', '-1')

    await expectNoA11yViolations(container)
  })

  it('updates selection on click and fires onValueChange', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    render(
      <SegmentedControl
        label="Billing cycle"
        options={viewOptions}
        defaultValue="day"
        onValueChange={onValueChange}
      />,
    )

    const week = screen.getByRole('radio', { name: 'Week' })
    await user.click(week)

    expect(onValueChange).toHaveBeenCalledWith('week')
    expect(week).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: 'Day' })).toHaveAttribute('aria-checked', 'false')
  })

  it('supports controlled state updates', async () => {
    const user = userEvent.setup()

    function ControlledWrapper() {
      const [mode, setMode] = useState('grid')
      return (
        <SegmentedControl
          label="Layout mode"
          value={mode}
          onValueChange={setMode}
          options={[
            {
              value: 'grid',
              label: 'Grid',
              icon: <LayoutGridIcon aria-hidden="true" className="size-4" />,
            },
            {
              value: 'list',
              label: 'List',
              icon: <ListIcon aria-hidden="true" className="size-4" />,
            },
          ]}
        />
      )
    }

    render(<ControlledWrapper />)

    const list = screen.getByRole('radio', { name: 'List' })
    await user.click(list)

    expect(list).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: 'Grid' })).toHaveAttribute('aria-checked', 'false')
  })

  it('supports Arrow, Home, and End keyboard navigation while skipping disabled options', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    const optionsWithDisabled: readonly SegmentedControlOption[] = [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week', disabled: true },
      { value: 'month', label: 'Month' },
      { value: 'year', label: 'Year' },
    ]

    render(
      <SegmentedControl
        label="Period"
        options={optionsWithDisabled}
        defaultValue="day"
        onValueChange={onValueChange}
      />,
    )

    const day = screen.getByRole('radio', { name: 'Day' })
    const month = screen.getByRole('radio', { name: 'Month' })
    const year = screen.getByRole('radio', { name: 'Year' })

    day.focus()
    expect(day).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(month).toHaveFocus()
    expect(month).toHaveAttribute('aria-checked', 'true')
    expect(onValueChange).toHaveBeenLastCalledWith('month')

    await user.keyboard('{End}')
    expect(year).toHaveFocus()
    expect(year).toHaveAttribute('aria-checked', 'true')

    await user.keyboard('{ArrowRight}')
    expect(day).toHaveFocus()
    expect(day).toHaveAttribute('aria-checked', 'true')

    await user.keyboard('{ArrowLeft}')
    expect(year).toHaveFocus()
    expect(year).toHaveAttribute('aria-checked', 'true')

    await user.keyboard('{Home}')
    expect(day).toHaveFocus()
    expect(day).toHaveAttribute('aria-checked', 'true')
  })
})
