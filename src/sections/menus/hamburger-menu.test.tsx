import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HamburgerMenu } from './hamburger-menu'

describe('HamburgerMenu', () => {
  it('abre o drawer ao clicar, executa item e fecha restaurando o foco', async () => {
    const user = userEvent.setup()
    const onNavigate = vi.fn()

    render(
      <HamburgerMenu
        title="Menu principal"
        items={[
          { id: 'home', label: 'Início', active: true, onClick: onNavigate },
          { id: 'about', label: 'Sobre', href: '#sobre' },
        ]}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Abrir menu' })
    await user.click(trigger)

    const dialog = await screen.findByRole('dialog', { name: 'Menu principal' })
    expect(dialog).toBeVisible()

    const homeButton = screen.getByRole('button', { name: 'Início' })
    expect(homeButton).toHaveAttribute('aria-current', 'page')
    await user.click(homeButton)

    expect(onNavigate).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })
})
