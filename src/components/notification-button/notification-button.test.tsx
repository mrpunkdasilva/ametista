import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { NotificationButton } from './notification-button'

describe('NotificationButton', () => {
  it('abre popover, exibe notificações e permite marcar todas como lidas', async () => {
    const user = userEvent.setup()

    render(
      <NotificationButton
        notifications={[
          { id: '1', title: 'Nova mensagem', description: 'Você recebeu um aviso.' },
          { id: '2', title: 'Build concluído', read: true },
        ]}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Notificações (1 não lidas)' })
    await user.click(trigger)

    expect(await screen.findByText('Nova mensagem')).toBeVisible()
    const markAll = screen.getByRole('button', { name: 'Marcar todas como lidas' })
    await user.click(markAll)

    expect(screen.getByRole('button', { name: 'Notificações' })).toBeInTheDocument()
  })
})
