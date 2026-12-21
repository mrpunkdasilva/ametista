import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { CopyIcon, EditIcon, ShareIcon, TrashIcon } from '../icon'
import { OverflowMenu, type OverflowMenuItem } from './overflow-menu'

const buildItems = (): OverflowMenuItem[] => [
  {
    id: 'edit',
    label: 'Editar',
    icon: <EditIcon aria-hidden="true" className="size-4" />,
    onSelect: vi.fn(),
  },
  {
    id: 'copy',
    label: 'Duplicar',
    icon: <CopyIcon aria-hidden="true" className="size-4" />,
    onSelect: vi.fn(),
  },
  {
    id: 'share',
    label: 'Compartilhar',
    icon: <ShareIcon aria-hidden="true" className="size-4" />,
    onSelect: vi.fn(),
  },
  {
    id: 'delete',
    label: 'Excluir',
    icon: <TrashIcon aria-hidden="true" className="size-4" />,
    danger: true,
    separatorBefore: true,
    alwaysOverflow: true,
    onSelect: vi.fn(),
  },
]

describe('OverflowMenu', () => {
  it('exibe itens inline conforme maxVisible, move excedentes para o menu e passa no axe-core', async () => {
    const user = userEvent.setup()
    const items = buildItems()

    const { container } = render(
      <OverflowMenu items={items} maxVisible={2} showMoreCount label="Ações do documento" />,
    )

    expect(screen.getByRole('toolbar', { name: 'Ações do documento' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Editar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Duplicar' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Compartilhar' })).not.toBeInTheDocument()

    await expectNoA11yViolations(container)

    const moreButton = screen.getByRole('button', { name: 'Mais ações (2)' })
    await user.click(moreButton)

    const menu = await screen.findByRole('menu')
    expect(menu).toBeVisible()

    const shareItem = screen.getByRole('menuitem', { name: 'Compartilhar' })
    await user.click(shareItem)
    expect(items[2].onSelect).toHaveBeenCalledTimes(1)
    expect(moreButton).toHaveFocus()
  })

  it('navega entre os botões da barra de ferramentas com ArrowRight, ArrowLeft, Home e End', async () => {
    const user = userEvent.setup()
    const items = buildItems()

    render(<OverflowMenu items={items} maxVisible={3} />)

    const editBtn = screen.getByRole('button', { name: 'Editar' })
    const copyBtn = screen.getByRole('button', { name: 'Duplicar' })
    const moreBtn = screen.getByRole('button', { name: 'Mais ações' })

    editBtn.focus()
    expect(editBtn).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(copyBtn).toHaveFocus()

    await user.keyboard('{End}')
    expect(moreBtn).toHaveFocus()

    await user.keyboard('{Home}')
    expect(editBtn).toHaveFocus()

    await user.keyboard('{ArrowLeft}')
    expect(moreBtn).toHaveFocus()
  })

  it('fecha o menu de overflow com Escape e restaura o foco no gatilho', async () => {
    const user = userEvent.setup()
    const items = buildItems()

    render(<OverflowMenu items={items} maxVisible={1} />)

    const moreBtn = screen.getByRole('button', { name: 'Mais ações' })
    moreBtn.focus()
    await user.keyboard('{Enter}')

    await screen.findByRole('menu')
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(moreBtn).toHaveFocus()
  })
})
