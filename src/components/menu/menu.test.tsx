import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '../button/button'
import { Menu } from './menu'

describe('Menu', () => {
  it('abre com o gatilho, executa item e restaura o foco ao fechar com Escape', async () => {
    const user = userEvent.setup()
    const onSummarize = vi.fn()
    const onDelete = vi.fn()

    render(
      <Menu
        trigger={<Button>Ações</Button>}
        items={[
          { id: 'summarize', label: 'Resumir seleção', onSelect: onSummarize },
          {
            id: 'delete',
            label: 'Excluir',
            onSelect: onDelete,
            danger: true,
            separatorBefore: true,
          },
        ]}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Ações' })
    trigger.focus()
    await user.keyboard('{Enter}')

    const menu = await screen.findByRole('menu')
    expect(menu).toBeVisible()

    await user.click(screen.getByRole('menuitem', { name: 'Resumir seleção' }))
    expect(onSummarize).toHaveBeenCalledTimes(1)
    expect(trigger).toHaveFocus()

    await user.keyboard('{Enter}')
    await screen.findByRole('menu')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })
})
