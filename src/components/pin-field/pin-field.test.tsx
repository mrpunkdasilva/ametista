import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { PinField } from './pin-field'

describe('PinField', () => {
  it('renders accessible segmented slots and passes axe-core', async () => {
    const { container } = render(
      <PinField label="Security PIN" length={4} hint="Enter your 4-digit PIN." />,
    )

    expect(screen.getByRole('group', { name: 'Security PIN' })).toBeInTheDocument()
    const inputs = screen.getAllByRole('textbox')
    expect(inputs).toHaveLength(4)
    expect(inputs[0]).toHaveAttribute('aria-label', 'Security PIN, digit 1 of 4')
    expect(inputs[0]).toHaveAttribute('autocomplete', 'one-time-code')

    await expectNoA11yViolations(container)
  })

  it('advances focus while typing, filters non-digits in numeric mode, and fires onComplete', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const onComplete = vi.fn()

    render(<PinField label="PIN" length={4} onChange={onChange} onComplete={onComplete} />)

    const inputs = screen.getAllByRole('textbox')
    await user.click(inputs[0])
    await user.keyboard('1a234')

    expect(inputs.map((el) => (el as HTMLInputElement).value)).toEqual(['1', '2', '3', '4'])
    expect(onChange).toHaveBeenLastCalledWith('1234')
    expect(onComplete).toHaveBeenCalledWith('1234')
  })

  it('allows full code paste in compliance with WCAG 2.2 Accessible Authentication', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()

    render(
      <PinField
        label="Verification code"
        length={6}
        type="alphanumeric"
        separatorAt={3}
        onComplete={onComplete}
      />,
    )

    const inputs = screen.getAllByRole('textbox')
    await user.click(inputs[0])
    await user.paste('A1B2C3')

    expect(inputs.map((el) => (el as HTMLInputElement).value)).toEqual([
      'A',
      '1',
      'B',
      '2',
      'C',
      '3',
    ])
    expect(onComplete).toHaveBeenCalledWith('A1B2C3')
  })

  it('supports keyboard navigation (ArrowLeft, ArrowRight, Home, End, Backspace, Delete)', async () => {
    const user = userEvent.setup()

    render(<PinField label="PIN" length={4} defaultValue="1234" />)

    const inputs = screen.getAllByRole('textbox')
    inputs[2].focus()

    await user.keyboard('{Home}')
    expect(inputs[0]).toHaveFocus()

    await user.keyboard('{End}')
    expect(inputs[3]).toHaveFocus()

    await user.keyboard('{ArrowLeft}')
    expect(inputs[2]).toHaveFocus()

    await user.keyboard('{Delete}')
    expect(inputs[2]).toHaveValue('')

    await user.keyboard('{Backspace}')
    expect(inputs[1]).toHaveFocus()
    expect(inputs[1]).toHaveValue('')
  })

  it('masks characters when mask=true and exposes error state accessibly', async () => {
    const { container } = render(
      <PinField
        label="Secret PIN"
        length={4}
        mask
        defaultValue="1234"
        error="Incorrect PIN. Try again."
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Incorrect PIN. Try again.')
    const maskedInputs = container.querySelectorAll('input[type="password"]')
    expect(maskedInputs).toHaveLength(4)
    maskedInputs.forEach((input) => {
      expect(input).toHaveAttribute('aria-invalid', 'true')
    })

    await expectNoA11yViolations(container)
  })
})
