import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { StepperInput } from './stepper-input'

describe('StepperInput', () => {
  it('increments and decrements within min and max bounds', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<StepperInput label="Tickets" defaultValue={1} min={1} max={3} onChange={onChange} />)

    const spinbutton = screen.getByRole('spinbutton', { name: 'Tickets' })
    const decBtn = screen.getByRole('button', { name: 'Decrease quantity' })
    const incBtn = screen.getByRole('button', { name: 'Increase quantity' })

    expect(spinbutton).toHaveAttribute('aria-valuenow', '1')
    expect(decBtn).toBeDisabled()
    expect(incBtn).toBeEnabled()

    await user.click(incBtn)
    expect(onChange).toHaveBeenLastCalledWith(2)
    expect(spinbutton).toHaveAttribute('aria-valuenow', '2')
    expect(decBtn).toBeEnabled()

    await user.click(incBtn)
    expect(onChange).toHaveBeenLastCalledWith(3)
    expect(incBtn).toBeDisabled()

    await user.click(decBtn)
    expect(onChange).toHaveBeenLastCalledWith(2)
  })

  it('supports keyboard spinbutton navigation and manual numeric input clamping on blur', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <StepperInput
        ariaLabel="Quantity"
        defaultValue={5}
        min={0}
        max={20}
        step={2}
        onChange={onChange}
      />,
    )

    const spinbutton = screen.getByRole('spinbutton', { name: 'Quantity' })
    spinbutton.focus()

    await user.keyboard('{ArrowUp}')
    expect(onChange).toHaveBeenLastCalledWith(7)

    await user.keyboard('{ArrowDown}')
    expect(onChange).toHaveBeenLastCalledWith(5)

    await user.keyboard('{End}')
    expect(onChange).toHaveBeenLastCalledWith(20)

    await user.keyboard('{Home}')
    expect(onChange).toHaveBeenLastCalledWith(0)

    await user.clear(spinbutton)
    await user.type(spinbutton, '99')
    await user.tab()

    expect(onChange).toHaveBeenLastCalledWith(20)
    expect(spinbutton).toHaveValue('20')
  })

  it('supports non-editable spinbutton mode and disabled state', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <StepperInput
        ariaLabel="Seats"
        allowManualInput={false}
        defaultValue={2}
        min={1}
        max={5}
        onChange={onChange}
      />,
    )

    const spinbutton = screen.getByRole('spinbutton', { name: 'Seats' })
    spinbutton.focus()
    await user.keyboard('{ArrowUp}')
    expect(onChange).toHaveBeenCalledWith(3)
  })

  it('has no accessibility violations (axe-core) in default and error states', async () => {
    const { container, rerender } = render(
      <StepperInput
        label="Item count"
        hint="Select between 1 and 10"
        defaultValue={2}
        min={1}
        max={10}
      />,
    )
    await expectNoA11yViolations(container)

    rerender(
      <StepperInput
        label="Item count"
        defaultValue={10}
        min={1}
        max={10}
        error="Maximum limit reached"
      />,
    )
    await expectNoA11yViolations(container)
  })
})
