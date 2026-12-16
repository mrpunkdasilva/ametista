import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AvatarMenu } from './avatar-menu'

describe('AvatarMenu', () => {
  it('abre menu com dados do usuário, executa ação e fecha com Escape', async () => {
    const user = userEvent.setup()
    const onProfile = vi.fn()

    render(
      <AvatarMenu
        user={{ name: 'Ana Clara', email: 'ana@opala.dev', initials: 'AC' }}
        items={[
          { id: 'profile', label: 'Meu perfil', onSelect: onProfile },
          { id: 'logout', label: 'Sair', danger: true, separatorBefore: true, onSelect: vi.fn() },
        ]}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Menu de Ana Clara' })
    trigger.focus()
    await user.keyboard('{Enter}')

    expect(await screen.findByRole('menu')).toBeVisible()
    expect(screen.getByText('Ana Clara')).toBeVisible()
    expect(screen.getByText('ana@opala.dev')).toBeVisible()

    await user.click(screen.getByRole('menuitem', { name: 'Meu perfil' }))
    expect(onProfile).toHaveBeenCalledTimes(1)
    expect(trigger).toHaveFocus()

    await user.keyboard('{Enter}')
    await screen.findByRole('menu')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })
})
