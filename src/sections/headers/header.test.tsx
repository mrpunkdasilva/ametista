import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Header } from './header'

describe('Header', () => {
  it('renderiza landmark banner com marca, navegação e ações', () => {
    render(
      <Header
        brand={<a href="/">Ametista</a>}
        navigation={<nav aria-label="Principal">Links</nav>}
        actions={<button type="button">Entrar</button>}
      />,
    )

    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ametista' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('renderiza HamburgerMenu automático quando mobileMenuItems é informado', async () => {
    const user = userEvent.setup()
    render(
      <Header
        brand={<a href="/">Ametista</a>}
        mobileMenuTitle="Navegação"
        mobileMenuItems={[{ id: 'home', label: 'Início', href: '#inicio', active: true }]}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Abrir menu' })
    expect(trigger).toBeInTheDocument()

    await user.click(trigger)
    expect(screen.getByRole('link', { name: 'Início' })).toHaveAttribute('href', '#inicio')
  })
})
