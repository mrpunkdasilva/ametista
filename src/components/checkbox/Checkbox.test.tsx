import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Checkbox } from './Checkbox'

describe('Checkbox', () => {
  it('alterna com espaço e mantém o rótulo associado', async () => {
    const user = userEvent.setup()
    render(<Checkbox label="Aceito os termos" />)

    const checkbox = screen.getByRole('checkbox', { name: 'Aceito os termos' })
    checkbox.focus()
    await user.keyboard(' ')

    expect(checkbox).toBeChecked()
  })

  it('anuncia erro via descrição acessível', () => {
    render(<Checkbox label="Aceito os termos" error="Obrigatório" />)

    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription('Obrigatório')
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true')
  })
})
