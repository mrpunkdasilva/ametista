import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Home, Layers } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'
import { Breadcrumb } from './breadcrumb'
import { FilterNavigation } from './filter-navigation'
import { MegaMenu } from './mega-menu'
import { NavigationRail } from './navigation-rail'
import { QuickDock } from './quick-dock'
import { SidebarNavigation } from './sidebar-navigation'
import { SkipLinks } from './skip-links'
import { TableOfContents } from './table-of-contents'

describe('Novos componentes de navegação', () => {
  it('SidebarNavigation alterna submenus e marca item ativo', async () => {
    const user = userEvent.setup()
    render(
      <SidebarNavigation
        groups={[
          {
            id: 'g1',
            title: 'Menu',
            items: [
              { id: 'home', label: 'Início', active: true },
              {
                id: 'cat',
                label: 'Catálogo',
                children: [{ id: 'meds', label: 'Medicamentos' }],
              },
            ],
          },
        ]}
      />,
    )

    expect(screen.getByRole('button', { name: 'Início' })).toHaveAttribute('aria-current', 'page')
    await user.click(screen.getByRole('button', { name: 'Catálogo' }))
    expect(screen.getByRole('button', { name: 'Medicamentos' })).toBeVisible()
  })

  it('Breadcrumb colapsa itens intermediários e expande ao clicar', async () => {
    const user = userEvent.setup()
    render(
      <Breadcrumb
        maxItems={3}
        items={[
          { id: '1', label: 'Início', href: '#1' },
          { id: '2', label: 'Meio', href: '#2' },
          { id: '3', label: 'Sub', href: '#3' },
          { id: '4', label: 'Atual', current: true },
        ]}
      />,
    )

    expect(screen.queryByText('Meio')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Mostrar caminho completo' }))
    expect(screen.getByText('Meio')).toBeVisible()
  })

  it('MegaMenu abre colunas ao clicar no gatilho', async () => {
    const user = userEvent.setup()
    render(
      <MegaMenu
        label="Produtos"
        columns={[{ title: 'UI', items: [{ id: '1', label: 'Botões', href: '#botoes' }] }]}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Produtos' }))
    expect(await screen.findByRole('link', { name: 'Botões' })).toBeVisible()
  })

  it('renderiza NavigationRail, TableOfContents, SkipLinks, QuickDock e FilterNavigation', async () => {
    const user = userEvent.setup()
    const onFilter = vi.fn()

    render(
      <div>
        <SkipLinks alwaysVisible />
        <NavigationRail
          items={[{ id: 'h', label: 'Início', icon: <Home aria-hidden="true" />, active: true }]}
        />
        <TableOfContents activeId="s1" items={[{ id: 's1', label: 'Seção 1' }]} />
        <QuickDock
          items={[
            { id: 'd1', label: 'Camadas', icon: <Layers aria-hidden="true" />, active: true },
          ]}
        />
        <FilterNavigation
          items={[{ id: 'all', label: 'Todos', count: 10, active: true, onClick: onFilter }]}
        />
      </div>,
    )

    expect(
      screen.getByRole('link', { name: 'Pular para o conteúdo principal' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Seção 1' })).toHaveAttribute(
      'aria-current',
      'location',
    )
    await user.click(screen.getByRole('button', { name: /Todos/i }))
    expect(onFilter).toHaveBeenCalledTimes(1)
  })
})
