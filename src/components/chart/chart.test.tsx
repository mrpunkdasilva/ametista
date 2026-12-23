import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Chart, type ChartDatum, type ChartSeries, type ChartType } from './chart'

const sampleData: ChartDatum[] = [
  { label: 'Jan', value: 120, secondaryValue: 80, target: 150, size: 30, x: 10, delta: 120 },
  { label: 'Feb', value: 185, secondaryValue: 110, target: 170, size: 55, x: 20, delta: 65 },
  { label: 'Mar', value: 150, secondaryValue: 95, target: 160, size: 40, x: 30, delta: -35 },
  { label: 'Apr', value: 240, secondaryValue: 140, target: 220, size: 70, x: 40, delta: 90 },
]

const sampleSeries: ChartSeries[] = [
  { id: 'alpha', label: 'Alpha', values: [120, 185, 150, 240] },
  { id: 'beta', label: 'Beta', values: [80, 110, 95, 140] },
]

const newChartTypes: ChartType[] = [
  'pie',
  'horizontal-bar',
  'stacked-bar',
  'grouped-bar',
  'smooth-line',
  'smooth-area',
  'step-line',
  'stacked-area',
  'multi-line',
  'scatter',
  'bubble',
  'radar',
  'radial-bar',
  'gauge',
  'funnel',
  'waterfall',
  'lollipop',
  'bullet',
  'treemap',
  'heatmap',
]

describe('Chart', () => {
  it('renderiza gráfico de barras com título, subtítulo e legenda', async () => {
    const { container } = render(
      <Chart
        type="bar"
        title="Receita mensal"
        subtitle="Primeiro quadrimestre"
        data={sampleData}
        formatValue={(v) => `R$ ${v}`}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Receita mensal' })).toBeInTheDocument()
    expect(screen.getByText('Primeiro quadrimestre')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Jan: R$ 120' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Apr: R$ 240' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('renderiza gráfico de linha sem violações de acessibilidade', async () => {
    const { container } = render(<Chart type="line" title="Usuários ativos" data={sampleData} />)

    expect(screen.getByRole('button', { name: 'Feb: 185' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('renderiza gráfico de área sem violações de acessibilidade', async () => {
    const { container } = render(<Chart type="area" title="Tráfego semanal" data={sampleData} />)

    expect(screen.getByRole('button', { name: 'Mar: 150' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('renderiza gráfico de rosca (donut) com total central e percentuais', async () => {
    const { container } = render(<Chart type="donut" title="Distribuição" data={sampleData} />)

    expect(screen.getByText('Total')).toBeInTheDocument()
    expect(screen.getByText('695')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Apr: 240 \(35%\)/ })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('atualiza a barra de resumo ao focar e passar o mouse em um ponto de dados', () => {
    render(<Chart type="bar" title="Vendas" data={sampleData} formatValue={(v) => `${v} un`} />)

    const febBar = screen.getByRole('button', { name: 'Feb: 185 un' })
    fireEvent.focus(febBar)

    expect(screen.getByText('Feb:')).toBeInTheDocument()
    expect(screen.getAllByText('185 un').length).toBeGreaterThanOrEqual(1)

    fireEvent.blur(febBar)
    expect(
      screen.getByText('Hover or focus a data point to inspect its value.'),
    ).toBeInTheDocument()

    const aprBar = screen.getByRole('button', { name: 'Apr: 240 un' })
    fireEvent.mouseEnter(aprBar)
    expect(screen.getByText('Apr:')).toBeInTheDocument()

    fireEvent.mouseLeave(aprBar)
    expect(
      screen.getByText('Hover or focus a data point to inspect its value.'),
    ).toBeInTheDocument()
  })

  it('exibe estado vazio quando não há dados', async () => {
    const { container } = render(
      <Chart type="line" title="Sem registros" data={[]} emptyMessage="Nenhum dado disponível." />,
    )

    expect(screen.getByText('Nenhum dado disponível.')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it.each(newChartTypes)('renderiza e permite inspeção interativa para o tipo %s', (chartType) => {
    const isMultiSeries =
      chartType === 'stacked-bar' ||
      chartType === 'grouped-bar' ||
      chartType === 'stacked-area' ||
      chartType === 'multi-line' ||
      chartType === 'heatmap'

    render(
      <Chart
        type={chartType}
        title={`Gráfico ${chartType}`}
        data={sampleData}
        series={isMultiSeries ? sampleSeries : undefined}
        max={250}
      />,
    )

    const buttons = screen.getAllByRole('button')
    expect(buttons.length).toBeGreaterThan(0)

    fireEvent.focus(buttons[0])
    expect(
      screen.queryByText('Hover or focus a data point to inspect its value.'),
    ).not.toBeInTheDocument()

    fireEvent.blur(buttons[0])
    expect(
      screen.getByText('Hover or focus a data point to inspect its value.'),
    ).toBeInTheDocument()
  })

  it('renderiza séries múltiplas com legenda dedicada e inspeção por série', async () => {
    const { container } = render(
      <Chart
        type="grouped-bar"
        title="Comparativo regional"
        data={sampleData}
        series={sampleSeries}
        formatValue={(v) => `R$ ${v}`}
      />,
    )

    expect(screen.getByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()

    const targetBar = screen.getByRole('button', { name: 'Feb (Beta): R$ 110' })
    fireEvent.mouseEnter(targetBar)
    expect(screen.getByText('Feb (Beta):')).toBeInTheDocument()
    expect(screen.getByText('R$ 110')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it.each<ChartType>(['pie', 'radar', 'gauge', 'funnel', 'bullet', 'treemap', 'heatmap'])(
    'não possui violações de acessibilidade para o tipo %s',
    async (chartType) => {
      const { container } = render(
        <Chart
          type={chartType}
          title={`Acessibilidade ${chartType}`}
          data={sampleData}
          series={chartType === 'heatmap' ? sampleSeries : undefined}
          max={250}
        />,
      )

      await expectNoA11yViolations(container)
    },
  )

  it('permite traduzir ou ocultar a barra de inspeção com inspectHint e showInspectHint', () => {
    const { rerender } = render(
      <Chart
        type="bar"
        title="Vendas"
        data={sampleData}
        inspectHint="Passe o mouse ou foque um ponto para inspecionar."
      />,
    )

    expect(
      screen.getByText('Passe o mouse ou foque um ponto para inspecionar.'),
    ).toBeInTheDocument()

    rerender(
      <Chart type="bar" title="Vendas" data={sampleData} showInspectHint={false} />,
    )

    expect(
      screen.queryByText('Hover or focus a data point to inspect its value.'),
    ).not.toBeInTheDocument()
  })

  it('usa cores distintas sem repetir --am-color-danger no índice 3 em gráficos donut com 4+ itens', () => {
    const { container } = render(<Chart type="donut" title="Estoque" data={sampleData} />)

    const legendDots = Array.from(container.querySelectorAll('ul li span[aria-hidden="true"]'))
    const colors = legendDots.map((dot) => (dot as HTMLElement).style.backgroundColor)

    expect(colors).toHaveLength(4)
    expect(new Set(colors).size).toBe(4)
    expect(colors[3]).not.toBe('var(--am-color-danger)')
  })
})
