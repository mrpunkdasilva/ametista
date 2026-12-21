import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { CalendarGrid } from './calendar-grid'

describe('CalendarGrid', () => {
  it('renders a semantic grid with weekday headers, selected state, and passes axe-core', async () => {
    const { container } = render(<CalendarGrid defaultValue="2026-12-16" defaultMonth="2026-12" />)

    expect(screen.getByRole('grid', { name: 'December 2026' })).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader')).toHaveLength(7)

    const selectedButton = screen.getByRole('button', {
      name: /Wednesday, December 16, 2026/i,
    })
    expect(selectedButton).toHaveAttribute('tabindex', '0')
    expect(selectedButton.closest('[role="gridcell"]')).toHaveAttribute('aria-selected', 'true')

    await expectNoA11yViolations(container)
  })

  it('navigates across days, weeks, and month boundaries using keyboard arrows', async () => {
    const user = userEvent.setup()

    render(<CalendarGrid defaultValue="2026-12-15" defaultMonth="2026-12" />)

    const dec15 = screen.getByRole('button', { name: /December 15, 2026/i })
    dec15.focus()
    expect(dec15).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: /December 16, 2026/i })).toHaveFocus()

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: /December 23, 2026/i })).toHaveFocus()

    await user.keyboard('{ArrowUp}')
    expect(screen.getByRole('button', { name: /December 16, 2026/i })).toHaveFocus()

    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('button', { name: /December 15, 2026/i })).toHaveFocus()

    await user.keyboard('{Home}')
    expect(screen.getByRole('button', { name: /December 13, 2026/i })).toHaveFocus()

    await user.keyboard('{End}')
    expect(screen.getByRole('button', { name: /December 19, 2026/i })).toHaveFocus()

    await user.keyboard('{PageDown}')
    expect(screen.getByRole('grid', { name: 'January 2027' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /January 19, 2027/i })).toHaveFocus()

    await user.keyboard('{PageUp}')
    expect(screen.getByRole('grid', { name: 'December 2026' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /December 19, 2026/i })).toHaveFocus()
  })

  it('moves across months when pressing ArrowRight on the last day of the month', async () => {
    const user = userEvent.setup()

    render(<CalendarGrid defaultValue="2026-12-31" defaultMonth="2026-12" />)

    const dec31 = screen.getByRole('button', { name: /December 31, 2026/i })
    dec31.focus()

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('grid', { name: 'January 2027' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /January 1, 2027/i })).toHaveFocus()
  })

  it('respects minDate/maxDate and invokes onChange only for enabled dates', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <CalendarGrid
        defaultMonth="2026-12"
        minDate="2026-12-10"
        maxDate="2026-12-20"
        onChange={onChange}
      />,
    )

    const disabledDay = screen.getByRole('button', { name: /December 9, 2026/i })
    expect(disabledDay).toHaveAttribute('aria-disabled', 'true')
    await user.click(disabledDay)
    expect(onChange).not.toHaveBeenCalled()

    const validDay = screen.getByRole('button', { name: /December 12, 2026/i })
    await user.click(validDay)
    expect(onChange).toHaveBeenCalledWith('2026-12-12')
  })

  it('switches months via header navigation buttons and supports showOutsideDays', async () => {
    const user = userEvent.setup()
    const onMonthChange = vi.fn()

    const { container } = render(
      <CalendarGrid
        defaultMonth="2026-12"
        showOutsideDays
        weekStartsOn={1}
        onMonthChange={onMonthChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Next month' }))
    expect(onMonthChange).toHaveBeenCalledWith('2027-01')
    expect(screen.getByRole('grid', { name: 'January 2027' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Previous month' }))
    expect(onMonthChange).toHaveBeenLastCalledWith('2026-12')

    await expectNoA11yViolations(container)
  })
})
