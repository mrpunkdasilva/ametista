import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ActivityFeed } from './activity-feed'
import { DataToolbar } from './data-toolbar'
import { KeyValueList } from './key-value-list'
import { MetricStrip } from './metric-strip'
import { StatCard } from './stat-card'

describe('Seções de Dados', () => {
  it('renderiza StatCard e MetricStrip com valores, tendências e descrições', () => {
    render(
      <div className="space-y-4">
        <StatCard
          label="Conversão"
          value="4,8%"
          change="+0,6%"
          trend="up"
          description="vs. semana passada"
        />
        <MetricStrip
          label="Resumo financeiro"
          items={[
            { id: 'rev', label: 'Receita', value: 'R$ 80.000', change: '+10%', trend: 'up' },
            { id: 'churn', label: 'Cancelamentos', value: '1,2%', change: '-0,3%', trend: 'down' },
          ]}
        />
      </div>,
    )

    expect(screen.getByText('Conversão')).toBeInTheDocument()
    expect(screen.getByText('4,8%')).toBeInTheDocument()
    expect(screen.getByText('+0,6%')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Resumo financeiro' })).toBeInTheDocument()
    expect(screen.getByText('R$ 80.000')).toBeInTheDocument()
    expect(screen.getByText('1,2%')).toBeInTheDocument()
  })

  it('permite buscar, remover filtros e alternar visualização no DataToolbar', async () => {
    const user = userEvent.setup()
    const onSearchChange = vi.fn()
    const onRemoveFilter = vi.fn()
    const onViewModeChange = vi.fn()

    render(
      <DataToolbar
        searchValue=""
        onSearchChange={onSearchChange}
        searchPlaceholder="Filtrar itens"
        filters={[{ id: 'status', label: 'Ativo' }]}
        onRemoveFilter={onRemoveFilter}
        viewMode="grid"
        onViewModeChange={onViewModeChange}
        actions={<button type="button">Exportar</button>}
      />,
    )

    const input = screen.getByPlaceholderText('Filtrar itens')
    await user.type(input, 'opala')
    expect(onSearchChange).toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Remover filtro Ativo' }))
    expect(onRemoveFilter).toHaveBeenCalledWith('status')

    const listBtn = screen.getByRole('button', { name: 'Visualização em lista' })
    await user.click(listBtn)
    expect(onViewModeChange).toHaveBeenCalledWith('list')

    expect(screen.getByRole('button', { name: 'Exportar' })).toBeInTheDocument()
  })

  it('renderiza ActivityFeed com itens e estado vazio', () => {
    const { rerender } = render(
      <ActivityFeed
        label="Log de eventos"
        items={[
          {
            id: '1',
            actor: 'Maria',
            action: 'publicou',
            target: 'Relatório Q4',
            time: 'agora',
          },
        ]}
      />,
    )

    expect(screen.getByRole('region', { name: 'Log de eventos' })).toBeInTheDocument()
    expect(screen.getByText('Maria')).toBeInTheDocument()
    expect(screen.getByText('Relatório Q4')).toBeInTheDocument()

    rerender(<ActivityFeed items={[]} emptyMessage="Sem eventos recentes." />)
    expect(screen.getByText('Sem eventos recentes.')).toBeInTheDocument()
  })

  it('renderiza KeyValueList com termos e definições semânticos', () => {
    render(
      <KeyValueList
        columns={2}
        label="Metadados"
        items={[
          { label: 'Identificador', value: 'ORD-9921' },
          { label: 'Responsável', value: 'Equipe Comercial' },
        ]}
      />,
    )

    expect(screen.getByText('Identificador')).toBeInTheDocument()
    expect(screen.getByText('ORD-9921')).toBeInTheDocument()
    expect(screen.getByText('Responsável')).toBeInTheDocument()
    expect(screen.getByText('Equipe Comercial')).toBeInTheDocument()
  })
})
