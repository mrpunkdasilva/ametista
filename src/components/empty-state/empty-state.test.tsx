import { render, screen } from '@testing-library/react'
import { FolderIcon } from '../icon'
import { describe, expect, it } from 'vitest'
import { Button } from '../button/button'
import { EmptyState } from './empty-state'

describe('EmptyState', () => {
  it('renderiza título, descrição e ações', () => {
    render(
      <EmptyState
        icon={<FolderIcon className="size-6" />}
        title="Nenhum item encontrado"
        description="Adicione um item para começar."
        action={<Button>Adicionar</Button>}
        secondaryAction={<Button variant="secondary">Saiba mais</Button>}
      />,
    )

    expect(
      screen.getByRole('heading', { level: 2, name: 'Nenhum item encontrado' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Adicione um item para começar.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Adicionar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Saiba mais' })).toBeInTheDocument()
  })

  it('oculta o contêiner do ícone para leitores de tela', () => {
    const { container } = render(
      <EmptyState icon={<FolderIcon className="size-6" />} title="Vazio" />,
    )

    const iconWrapper = container.querySelector('[aria-hidden="true"]')
    expect(iconWrapper).toBeInTheDocument()
  })

  it('aplica espaçamento compacto quando compact é true', () => {
    const { container } = render(<EmptyState title="Vazio" compact />)

    expect(container.firstChild).toHaveClass('py-6')
  })
})
