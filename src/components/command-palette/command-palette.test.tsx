import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '../button/button'
import { CommandPalette } from './command-palette'

describe('CommandPalette', () => {
  it('abre pelo trigger, filtra comandos e seleciona via teclado', async () => {
    const user = userEvent.setup()
    const onHome = vi.fn()
    const onSettings = vi.fn()

    render(
      <CommandPalette
        trigger={<Button>Abrir comandos</Button>}
        groups={[
          {
            heading: 'Navegação',
            items: [
              { id: 'home', label: 'Início', onSelect: onHome },
              { id: 'settings', label: 'Configurações', shortcut: 'Ctrl+,', onSelect: onSettings },
            ],
          },
        ]}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Abrir comandos' }))

    const input = screen.getByRole('combobox', { name: 'Buscar comando...' })
    expect(input).toBeInTheDocument()

    await user.type(input, 'Config')
    expect(screen.queryByRole('option', { name: /Início/i })).not.toBeInTheDocument()
    expect(screen.getByRole('option', { name: /Configurações/i })).toBeInTheDocument()

    await user.keyboard('{Enter}')
    expect(onSettings).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('navega com setas e exibe estado vazio quando não há correspondências', async () => {
    const user = userEvent.setup()
    const onFirst = vi.fn()
    const onSecond = vi.fn()

    render(
      <CommandPalette
        defaultOpen
        groups={[
          {
            heading: 'Ações',
            items: [
              { id: '1', label: 'Primeiro item', onSelect: onFirst },
              { id: '2', label: 'Segundo item', onSelect: onSecond },
            ],
          },
        ]}
      />,
    )

    const input = screen.getByRole('combobox')
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onSecond).toHaveBeenCalledTimes(1)
    expect(onFirst).not.toHaveBeenCalled()
    expect(input).not.toBeInTheDocument()
  })

  it('exibe mensagem vazia quando nenhum comando corresponde à busca', async () => {
    const user = userEvent.setup()

    render(
      <CommandPalette
        defaultOpen
        emptyMessage="Nada encontrado."
        groups={[
          {
            heading: 'Ações',
            items: [{ id: '1', label: 'Exportar', onSelect: vi.fn() }],
          },
        ]}
      />,
    )

    await user.type(screen.getByRole('combobox'), 'xyz')
    expect(screen.getByText('Nada encontrado.')).toBeInTheDocument()
  })
})
