import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { PasswordInput } from './password-input'

describe('PasswordInput', () => {
  it('renderiza campo de senha com medidor de força acessível e passa no axe-core', async () => {
    const { container } = render(
      <PasswordInput
        label="Nova senha"
        hint="Use uma combinação única."
        showRequirements
        defaultValue=""
      />,
    )

    const input = screen.getByLabelText('Nova senha')
    expect(input).toHaveAttribute('type', 'password')
    expect(input).toHaveAttribute('autocomplete', 'new-password')

    const progress = screen.getByRole('progressbar', { name: 'Força da senha' })
    expect(progress).toHaveAttribute('aria-valuenow', '0')
    expect(progress).toHaveAttribute('aria-valuetext', 'Digite uma senha')

    await expectNoA11yViolations(container)
  })

  it('alterna visibilidade da senha mantendo aria-pressed e foco acessível', async () => {
    const user = userEvent.setup()
    render(<PasswordInput label="Senha" showStrength={false} defaultValue="S3nhaForte!" />)

    const input = screen.getByLabelText('Senha')
    expect(input).toHaveAttribute('type', 'password')
    expect(input).toHaveAttribute('autocomplete', 'current-password')

    const toggle = screen.getByRole('button', { name: 'Mostrar senha' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')

    await user.click(toggle)
    expect(input).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'Ocultar senha' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('atualiza força da senha em tempo real e permite colar texto (WCAG 3.3.8)', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<PasswordInput label="Criar senha" showRequirements onChange={onChange} />)

    const input = screen.getByLabelText('Criar senha')
    await user.click(input)
    await user.paste('Opala#2026Seguro')

    expect(input).toHaveValue('Opala#2026Seguro')
    expect(onChange).toHaveBeenLastCalledWith('Opala#2026Seguro')

    const progress = screen.getByRole('progressbar', { name: 'Força da senha' })
    expect(progress).toHaveAttribute('aria-valuenow', '4')
    expect(progress).toHaveAttribute('aria-valuetext', 'Forte')
  })

  it('associa mensagem de erro e passa no axe-core', async () => {
    const { container } = render(
      <PasswordInput label="Senha" error="A senha precisa de pelo menos 8 caracteres." />,
    )

    const input = screen.getByLabelText('Senha')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent(
      'A senha precisa de pelo menos 8 caracteres.',
    )

    await expectNoA11yViolations(container)
  })
})
