import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { CurrencyInput, MaskedInput, applyInputMask, unmaskValue } from './masked-input'

describe('MaskedInput', () => {
  it('aplica máscara de CPF ao digitar', async () => {
    const user = userEvent.setup()
    render(<MaskedInput label="CPF" mask="cpf" />)

    const input = screen.getByRole('textbox', { name: 'CPF' })
    await user.type(input, '12345678900')

    expect(input).toHaveValue('123.456.789-00')
  })

  it('aplica máscara dinâmica de telefone para 10 e 11 dígitos', async () => {
    const user = userEvent.setup()
    render(<MaskedInput label="Telefone" mask="phone" />)

    const input = screen.getByRole('textbox', { name: 'Telefone' })
    await user.type(input, '1133334444')
    expect(input).toHaveValue('(11) 3333-4444')

    await user.clear(input)
    await user.type(input, '11988887777')
    expect(input).toHaveValue('(11) 98888-7777')
  })

  it('dispara onValueChange com valor mascarado e valor bruto', async () => {
    const user = userEvent.setup()
    const handleValueChange = vi.fn()
    render(<MaskedInput label="CEP" mask="cep" onValueChange={handleValueChange} />)

    const input = screen.getByRole('textbox', { name: 'CEP' })
    await user.type(input, '01310100')

    expect(handleValueChange).toHaveBeenLastCalledWith('01310-100', '01310100')
  })

  it('associa mensagem de erro e estado inválido ao controle', () => {
    render(
      <MaskedInput
        label="CPF"
        mask="cpf"
        defaultValue="123456"
        hint="Somente números"
        error="CPF incompleto"
      />,
    )

    const input = screen.getByRole('textbox', { name: 'CPF' })
    expect(input).toHaveValue('123.456')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription(/Somente números.*CPF incompleto/)
    expect(screen.getByRole('alert')).toHaveTextContent('CPF incompleto')
  })

  it('formata e remove máscara corretamente pelos utilitários', () => {
    expect(applyInputMask('12345678000199', 'cnpj')).toBe('12.345.678/0001-99')
    expect(applyInputMask('4111111111111111', 'card')).toBe('4111 1111 1111 1111')
    expect(applyInputMask('25122026', 'date')).toBe('25/12/2026')
    expect(applyInputMask('ABC1234', 'AAA-9999')).toBe('ABC-1234')
    expect(applyInputMask('ABC1D23', 'AAA-#A##')).toBe('ABC-1D23')
    expect(applyInputMask('abc', (v) => v.toUpperCase())).toBe('ABC')
    expect(unmaskValue('(11) 98888-7777')).toBe('11988887777')
  })

  it('formata valores monetários com mask="currency" e CurrencyInput', async () => {
    const user = userEvent.setup()
    const handleNumericChange = vi.fn()
    render(<CurrencyInput label="Valor da transferência" onNumericChange={handleNumericChange} />)

    const input = screen.getByRole('textbox', { name: 'Valor da transferência' })
    await user.type(input, '123456')

    expect(input).toHaveValue('R$ 1.234,56')
    expect(handleNumericChange).toHaveBeenLastCalledWith(1234.56)
  })

  it('não possui violações de acessibilidade', async () => {
    const { container } = render(
      <MaskedInput
        label="CPF"
        mask="cpf"
        defaultValue="12345678900"
        hint="Digite os 11 dígitos do documento"
      />,
    )

    await expectNoA11yViolations(container)
  })
})
