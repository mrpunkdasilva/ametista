import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Home, Search } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'
import { BottomNavigation } from './bottom-navigation'

describe('BottomNavigation', () => {
  it('renderiza itens com ícone e rótulo, marca página atual e dispara onClick', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()

    render(
      <BottomNavigation
        items={[
          {
            id: 'home',
            label: 'Início',
            href: '#inicio',
            icon: <Home aria-hidden="true" />,
            active: true,
          },
          { id: 'search', label: 'Buscar', icon: <Search aria-hidden="true" />, onClick: onSearch },
        ]}
      />,
    )

    expect(screen.getByRole('navigation', { name: 'Navegação inferior' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Início' })).toHaveAttribute('aria-current', 'page')

    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(onSearch).toHaveBeenCalledTimes(1)
  })
})
