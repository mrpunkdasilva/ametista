import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { DateRangePicker } from './date-range-picker'

describe('DateRangePicker', () => {
  it('selects start and end dates in the calendar grid', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <DateRangePicker
        label="Billing period"
        locale="en-US"
        minDate="2026-12-01"
        maxDate="2026-12-31"
        onChange={onChange}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Billing period' })
    expect(trigger).toHaveTextContent('Select date range')

    await user.click(trigger)
    expect(screen.getByRole('dialog', { name: 'Billing period' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /December 5, 2026/i }))
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-05', end: undefined })
    expect(screen.getByRole('status')).toHaveTextContent(/Start date selected/i)

    await user.click(screen.getByRole('button', { name: /December 12, 2026/i }))
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-05', end: '2026-12-12' })
    expect(trigger).toHaveTextContent('12/05/2026 – 12/12/2026')
    expect(screen.queryByRole('dialog', { name: 'Billing period' })).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it(
    'passes axe-core checks when closed and when calendar dialog is open',
    { timeout: 30000 },
    async () => {
      const user = userEvent.setup()
      const { container } = render(
        <DateRangePicker
          label="Billing period"
          locale="en-US"
          minDate="2026-12-01"
          maxDate="2026-12-31"
        />,
      )

      await expectNoA11yViolations(container)
      await user.click(screen.getByRole('button', { name: 'Billing period' }))
      await expectNoA11yViolations(container)
    },
  )

  it('automatically swaps inverted range selections and supports clearing', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <DateRangePicker
        label="Audit window"
        locale="en-US"
        minDate="2026-12-01"
        onChange={onChange}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Audit window' })
    await user.click(trigger)

    await user.click(screen.getByRole('button', { name: /December 18, 2026/i }))
    await user.click(screen.getByRole('button', { name: /December 10, 2026/i }))

    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-10', end: '2026-12-18' })
    expect(trigger).toHaveTextContent('12/10/2026 – 12/18/2026')

    await user.click(screen.getByRole('button', { name: 'Clear date range' }))
    expect(onChange).toHaveBeenLastCalledWith({})
    expect(trigger).toHaveTextContent('Select date range')
    expect(trigger).toHaveFocus()
  })

  it('supports keyboard arrow navigation within the grid and Escape dismissal', async () => {
    const user = userEvent.setup()

    render(
      <DateRangePicker
        label="Export range"
        locale="en-US"
        defaultValue={{ start: '2026-12-10', end: '2026-12-15' }}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Export range' })
    await user.click(trigger)

    const day10 = screen.getByRole('button', { name: /December 10, 2026/i })
    expect(day10).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: /December 11, 2026/i })).toHaveFocus()

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: /December 18, 2026/i })).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Export range' })).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('applies quick presets and exposes accessible error state', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    const { container } = render(
      <DateRangePicker
        label="Report timeframe"
        error="Please choose a range within the current quarter."
        onChange={onChange}
        presets={[
          {
            id: 'q4-sprint',
            label: 'Sprint 12',
            range: { start: '2026-12-01', end: '2026-12-14' },
          },
        ]}
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please choose a range within the current quarter.',
    )

    await user.click(screen.getByRole('button', { name: 'Report timeframe' }))
    await user.click(screen.getByRole('button', { name: 'Sprint 12' }))

    expect(onChange).toHaveBeenCalledWith({ start: '2026-12-01', end: '2026-12-14' })
    await expectNoA11yViolations(container)
  })
})
