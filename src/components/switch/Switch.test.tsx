import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Switch } from './Switch'

describe('Switch', () => {
  it('expõe o papel switch e alterna o estado', async () => {
    const user = userEvent.setup()
    render(<Switch label="Notificações" />)

    const control = screen.getByRole('switch', { name: 'Notificações' })
    expect(control).not.toBeChecked()

    await user.click(control)
    expect(control).toBeChecked()
  })

  it('associa a dica ao controle', () => {
    render(<Switch label="Notificações" hint="Pode mudar depois" />)

    expect(screen.getByRole('switch')).toHaveAccessibleDescription('Pode mudar depois')
  })
})
