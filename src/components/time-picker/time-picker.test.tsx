import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { TimePicker } from './time-picker'

describe('TimePicker', () => {
  it('opens the time selector dialog, picks hour and minute, and clears selection', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<TimePicker label="Meeting time" defaultValue="09:00" onChange={onChange} />)

    const input = screen.getByRole('textbox', { name: 'Meeting time' })
    expect(input).toHaveValue('09:00')

    const trigger = screen.getByRole('button', { name: 'Choose time' })
    await user.click(trigger)

    expect(screen.getByRole('dialog', { name: 'Meeting time selector' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '14 hours' }))
    expect(onChange).toHaveBeenLastCalledWith('14:00')

    await user.click(screen.getByRole('button', { name: '30 minutes' }))
    expect(onChange).toHaveBeenLastCalledWith('14:30')
    expect(input).toHaveValue('14:30')

    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.queryByRole('dialog', { name: 'Meeting time selector' })).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Clear time' }))
    expect(onChange).toHaveBeenLastCalledWith(undefined)
    expect(input).toHaveValue('')
  })

  it('parses direct typed time input and steps with ArrowUp/ArrowDown', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<TimePicker label="Departure" minuteStep={15} onChange={onChange} />)

    const input = screen.getByRole('textbox', { name: 'Departure' })
    await user.click(input)
    await user.type(input, '1030{Enter}')

    expect(onChange).toHaveBeenLastCalledWith('10:30')
    expect(input).toHaveValue('10:30')

    await user.keyboard('{ArrowUp}')
    expect(onChange).toHaveBeenLastCalledWith('10:45')

    await user.keyboard('{ArrowDown}')
    expect(onChange).toHaveBeenLastCalledWith('10:30')
  })

  it('respects minTime/maxTime bounds and closes dialog on Escape', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <TimePicker
        label="Clinic slot"
        minTime="09:00"
        maxTime="17:00"
        defaultValue="10:00"
        onChange={onChange}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Choose time' })
    await user.click(trigger)

    expect(screen.getByRole('button', { name: '08 hours' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '18 hours' })).toBeDisabled()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Clinic slot selector' })).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('supports 12h format and has no axe-core violations', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <TimePicker
        label="Reminder"
        hint="Pick a daytime reminder"
        format="12h"
        defaultValue="14:30"
      />,
    )

    expect(screen.getByRole('textbox', { name: 'Reminder' })).toHaveValue('02:30 PM')
    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('button', { name: 'Choose time' }))
    await expectNoA11yViolations(container)
  })
})
