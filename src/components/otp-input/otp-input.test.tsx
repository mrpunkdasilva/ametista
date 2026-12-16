import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { OtpInput } from './otp-input'

describe('OtpInput', () => {
  it('avança o foco ao digitar e dispara onComplete ao preencher todos os dígitos', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const onComplete = vi.fn()

    render(
      <OtpInput
        label="Código de verificação"
        length={4}
        onChange={onChange}
        onComplete={onComplete}
      />,
    )

    const inputs = screen.getAllByRole('textbox')
    expect(inputs).toHaveLength(4)

    await user.click(inputs[0])
    await user.keyboard('1234')

    expect(inputs[0]).toHaveValue('1')
    expect(inputs[1]).toHaveValue('2')
    expect(inputs[2]).toHaveValue('3')
    expect(inputs[3]).toHaveValue('4')
    expect(onComplete).toHaveBeenCalledWith('1234')
  })

  it('permite colar o código completo em conformidade com WCAG 2.2', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()

    render(<OtpInput label="Código OTP" length={6} onComplete={onComplete} />)

    const inputs = screen.getAllByRole('textbox')
    await user.click(inputs[0])
    await user.paste('654321')

    expect(inputs.map((input) => (input as HTMLInputElement).value)).toEqual([
      '6',
      '5',
      '4',
      '3',
      '2',
      '1',
    ])
    expect(onComplete).toHaveBeenCalledWith('654321')
  })

  it('navega com setas e apaga com Backspace', async () => {
    const user = userEvent.setup()

    render(<OtpInput label="Código" length={4} defaultValue="12" />)

    const inputs = screen.getAllByRole('textbox')
    inputs[1].focus()

    await user.keyboard('{ArrowLeft}')
    expect(inputs[0]).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(inputs[1]).toHaveFocus()

    await user.keyboard('{Backspace}')
    expect(inputs[1]).toHaveValue('')

    await user.keyboard('{Backspace}')
    expect(inputs[0]).toHaveFocus()
    expect(inputs[0]).toHaveValue('')
  })

  it('exibe mensagem de erro com role alert e aria-invalid', () => {
    render(<OtpInput label="Código" error="Código inválido" />)

    expect(screen.getByRole('alert')).toHaveTextContent('Código inválido')
    screen.getAllByRole('textbox').forEach((input) => {
      expect(input).toHaveAttribute('aria-invalid', 'true')
    })
  })
})
