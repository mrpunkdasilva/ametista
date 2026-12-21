import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { CurrencyInput } from './currency-input'

describe('CurrencyInput', () => {
  it('formats initial numeric value according to locale and currency and passes axe-core', async () => {
    const { container } = render(
      <CurrencyInput
        label="Invoice total"
        locale="en-US"
        currency="USD"
        defaultValue={1234.5}
        hint="Enter the gross amount."
      />,
    )

    const input = screen.getByLabelText('Invoice total')
    expect(input).toHaveValue('$1,234.50')
    expect(input).toHaveAttribute('inputmode', 'decimal')
    expect(screen.getByText('USD')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('switches to editable numeric text on focus and formats pt-BR BRL on blur', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    render(
      <CurrencyInput
        label="Valor da transferência"
        locale="pt-BR"
        currency="BRL"
        onValueChange={onValueChange}
      />,
    )

    const input = screen.getByLabelText('Valor da transferência')
    await user.click(input)
    await user.type(input, '2500,75')

    expect(onValueChange).toHaveBeenLastCalledWith(2500.75, 'R$ 2.500,75')

    await user.tab()
    expect(input).toHaveValue('R$ 2.500,75')
  })

  it('clamps to min/max on blur and supports ArrowUp/ArrowDown stepping', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    render(
      <CurrencyInput
        label="Deposit limit"
        locale="en-US"
        currency="USD"
        defaultValue={10}
        min={5}
        max={20}
        step={5}
        onValueChange={onValueChange}
      />,
    )

    const input = screen.getByLabelText('Deposit limit')
    await user.click(input)
    await user.keyboard('{ArrowUp}')
    expect(onValueChange).toHaveBeenLastCalledWith(15, '$15.00')

    await user.clear(input)
    await user.type(input, '99')
    await user.tab()

    expect(onValueChange).toHaveBeenLastCalledWith(20, '$20.00')
    expect(input).toHaveValue('$20.00')
  })

  it('supports clearing value and renders accessible error state', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    const { container } = render(
      <CurrencyInput
        label="Budget"
        defaultValue={500}
        clearable
        error="Budget exceeds quarterly limit."
        onValueChange={onValueChange}
      />,
    )

    const input = screen.getByLabelText('Budget')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Budget exceeds quarterly limit.')

    const clearBtn = screen.getByRole('button', { name: 'Clear amount' })
    await user.click(clearBtn)

    expect(onValueChange).toHaveBeenLastCalledWith(null, '')
    expect(input).toHaveValue('')
    expect(input).toHaveFocus()

    await expectNoA11yViolations(container)
  })
})
