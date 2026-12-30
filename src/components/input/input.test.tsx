import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Input } from './input'

describe('Input', () => {
  it('associa rótulo, dica e erro ao controle', () => {
    render(
      <Input
        label="E-mail"
        hint="Usado para confirmação"
        error="E-mail inválido"
        defaultValue="errado"
      />,
    )

    const input = screen.getByRole('textbox', { name: /E-mail/ })
    expect(input).toHaveAccessibleDescription(/Usado para confirmação.*E-mail inválido/)
    expect(input).toHaveAttribute('aria-invalid', 'true')
  })

  it('aceita texto por teclado', async () => {
    const user = userEvent.setup()
    render(<Input label="Nome" />)

    await user.type(screen.getByRole('textbox', { name: 'Nome' }), 'Ana')
    expect(screen.getByRole('textbox', { name: 'Nome' })).toHaveValue('Ana')
  })

  it('alterna visibilidade da senha com botão acessível', async () => {
    const user = userEvent.setup()
    render(<Input label="Senha" type="password" defaultValue="segredo" />)

    const input = screen.getByLabelText('Senha')
    expect(input).toHaveAttribute('type', 'password')

    const toggle = screen.getByRole('button', { name: 'Mostrar senha' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')

    await user.click(toggle)
    expect(input).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'Ocultar senha' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('mantém pl-10 e pr-10 quando prefix e suffix são informados sem conflito com px-*', () => {
    render(
      <Input
        label="Buscar"
        size="sm"
        prefix={<span data-testid="prefix-icon">@</span>}
        suffix={<span data-testid="suffix-icon">✓</span>}
      />,
    )

    const input = screen.getByRole('textbox', { name: 'Buscar' })
    expect(input).toHaveClass('pl-10', 'pr-10')
    expect(input).not.toHaveClass('pl-3', 'pr-3', 'px-3')
  })
})
