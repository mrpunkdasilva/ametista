import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './button'

describe('Button', () => {
  it('mantém o nome acessível e o tipo padrão seguro', () => {
    render(<Button>Salvar</Button>)

    const button = screen.getByRole('button', { name: 'Salvar' })
    expect(button).toHaveAttribute('type', 'button')
  })

  it('desativa e sinaliza carregamento sem perder o rótulo', () => {
    render(<Button loading>Enviando</Button>)

    const button = screen.getByRole('button', { name: 'Enviando' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
  })

  it('executa a ação por clique e por teclado', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Adicionar</Button>)

    await user.click(screen.getByRole('button', { name: 'Adicionar' }))
    expect(onClick).toHaveBeenCalledTimes(1)

    screen.getByRole('button', { name: 'Adicionar' }).focus()
    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(2)
  })
})
