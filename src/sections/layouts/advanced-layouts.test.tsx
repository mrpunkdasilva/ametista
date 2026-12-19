import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AuthLayout } from './auth-layout'
import { DocsLayout } from './docs-layout'
import { KanbanBoardLayout } from './kanban-board-layout'
import { ProfileLayout } from './profile-layout'
import { SettingsLayout } from './settings-layout'
import { SidebarLayout } from './sidebar-layout'
import { WizardLayout } from './wizard-layout'

describe('Layouts avançados', () => {
  it('renderiza SidebarLayout e alterna modo recolhido', () => {
    render(
      <SidebarLayout
        brand={<span>Ametista</span>}
        items={[
          { id: 'home', label: 'Início', href: '#inicio', active: true },
          { id: 'config', label: 'Configurações', onClick: vi.fn() },
        ]}
      >
        <h1>Painel</h1>
      </SidebarLayout>,
    )

    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { name: 'Painel' }),
    )
    const toggle = screen.getByRole('button', { name: 'Recolher barra lateral' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')

    fireEvent.click(toggle)
    expect(screen.getByRole('button', { name: 'Expandir barra lateral' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    expect(screen.getByRole('link', { name: 'Início' })).toHaveAttribute('aria-current', 'page')
  })

  it('renderiza AuthLayout nos modos centered e split', () => {
    const { rerender } = render(
      <AuthLayout title="Entrar" description="Acesse sua conta" footer={<span>Rodapé</span>}>
        <button type="button">Enviar</button>
      </AuthLayout>,
    )

    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.getByText('Acesse sua conta')).toBeInTheDocument()
    expect(screen.getByText('Rodapé')).toBeInTheDocument()

    rerender(
      <AuthLayout variant="split" title="Cadastrar" aside={<div>Depoimento</div>}>
        <button type="button">Criar</button>
      </AuthLayout>,
    )

    expect(screen.getByRole('heading', { name: 'Cadastrar' })).toBeInTheDocument()
    expect(screen.getByLabelText('Destaques')).toHaveTextContent('Depoimento')
  })

  it('renderiza SettingsLayout e dispara seleção de seção', () => {
    const onSelectSection = vi.fn()
    render(
      <SettingsLayout
        title="Configurações"
        sections={[
          { id: 'geral', label: 'Geral' },
          { id: 'seguranca', label: 'Segurança' },
        ]}
        activeSection="geral"
        onSelectSection={onSelectSection}
        saveBar={<button type="button">Salvar</button>}
      >
        <div>Conteúdo de configurações</div>
      </SettingsLayout>,
    )

    expect(screen.getByRole('button', { name: 'Geral' })).toHaveAttribute('aria-current', 'page')
    fireEvent.click(screen.getByRole('button', { name: 'Segurança' }))
    expect(onSelectSection).toHaveBeenCalledWith('seguranca')
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeInTheDocument()
  })

  it('renderiza WizardLayout e navega entre etapas', () => {
    const onBack = vi.fn()
    const onNext = vi.fn()
    render(
      <WizardLayout
        steps={[
          { id: 's1', title: 'Etapa 1', description: 'Primeira etapa' },
          { id: 's2', title: 'Etapa 2' },
        ]}
        currentStep={0}
        onBack={onBack}
        onNext={onNext}
      >
        <div>Formulário</div>
      </WizardLayout>,
    )

    expect(screen.getByText('Etapa 1 de 2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(onNext).toHaveBeenCalledTimes(1)
  })

  it('renderiza KanbanBoardLayout com menu acessível para mover cards', () => {
    const onMoveCard = vi.fn()
    render(
      <KanbanBoardLayout
        columns={[
          {
            id: 'todo',
            title: 'A fazer',
            cards: [{ id: 'c1', title: 'Criar testes' }],
          },
          {
            id: 'done',
            title: 'Concluído',
            cards: [],
          },
        ]}
        onMoveCard={onMoveCard}
      />,
    )

    expect(screen.getByRole('heading', { name: 'A fazer' })).toBeInTheDocument()
    const moveTrigger = screen.getByRole('button', { name: 'Mover Criar testes' })
    fireEvent.click(moveTrigger)

    const moveOption = screen.getByRole('menuitem', { name: 'Mover para Concluído' })
    fireEvent.click(moveOption)
    expect(onMoveCard).toHaveBeenCalledWith('c1', 'done')

    onMoveCard.mockClear()
    const card = screen.getByText('Criar testes').closest('article')!
    const doneColumn = screen.getByRole('heading', { name: 'Concluído' }).closest('section')!
    const dataTransfer = {
      effectAllowed: 'move',
      dropEffect: 'move',
      setData: vi.fn(),
      getData: vi.fn(),
    }

    fireEvent.dragStart(card, { dataTransfer })
    fireEvent.dragOver(doneColumn, { dataTransfer })
    fireEvent.drop(doneColumn, { dataTransfer })
    expect(onMoveCard).toHaveBeenCalledWith('c1', 'done')
  })

  it('renderiza ProfileLayout com estatísticas e abas', () => {
    render(
      <ProfileLayout
        name="Marina Silva"
        subtitle="Engenheira"
        initials="MS"
        stats={[{ label: 'Projetos', value: '10' }]}
        tabs={[
          { value: 'sobre', label: 'Sobre', content: <div>Biografia</div> },
          { value: 'projetos', label: 'Projetos', content: <div>Lista</div> },
        ]}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Marina Silva' })).toBeInTheDocument()
    expect(screen.getByText('10')).toBeInTheDocument()
    expect(screen.getByText('Biografia')).toBeInTheDocument()
  })

  it('renderiza DocsLayout com barra lateral, conteúdo e índice', () => {
    render(
      <DocsLayout
        sidebar={<div>Menu docs</div>}
        toc={[
          { id: 'intro', label: 'Introdução', level: 2 },
          { id: 'uso', label: 'Uso', level: 3 },
        ]}
      >
        <h1>Documentação</h1>
      </DocsLayout>,
    )

    expect(screen.getByLabelText('Navegação da documentação')).toHaveTextContent('Menu docs')
    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { name: 'Documentação' }),
    )
    expect(screen.getByRole('link', { name: 'Introdução' })).toHaveAttribute('href', '#intro')
    expect(screen.getByRole('link', { name: 'Uso' })).toHaveAttribute('href', '#uso')
  })
})
