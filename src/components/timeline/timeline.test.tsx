import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Span } from '../../primitives'
import { expectNoA11yViolations } from '../../tests/a11y'
import { StepTracker, Timeline, type TimelineItem } from './timeline'

const timelineItems: TimelineItem[] = [
  {
    id: 'ordered',
    title: 'Pedido confirmado',
    description: 'Pagamento aprovado via cartão.',
    timestamp: '10 de dez, 09:15',
    dateTime: '2026-12-10T09:15:00Z',
    status: 'completed',
  },
  {
    id: 'transit',
    title: 'Em trânsito',
    description: 'Pacote saiu para entrega na região.',
    timestamp: '11 de dez, 14:30',
    dateTime: '2026-12-11T14:30:00Z',
    status: 'current',
    meta: 'Código de rastreio: BR123456',
  },
  {
    id: 'delivered',
    title: 'Entregue',
    description: 'Previsão até o fim do dia.',
    status: 'upcoming',
  },
]

const collapsibleItems: TimelineItem[] = [
  {
    id: 'spec',
    title: 'Especificação aprovada',
    description: 'Revisão técnica concluída.',
    details: <Span>ADR-014 publicado</Span>,
    timestamp: '08 de dez',
    dateTime: '2026-12-08',
    status: 'completed',
  },
  {
    id: 'canary',
    title: 'Liberação gradual',
    description: 'Tráfego em 10% na região principal.',
    details: <Span>Taxa de erro 0,02%</Span>,
    timestamp: '11 de dez',
    dateTime: '2026-12-11',
    status: 'current',
  },
  {
    id: 'ga',
    title: 'Disponibilidade geral',
    status: 'upcoming',
  },
]

const trackerSteps = [
  {
    id: 'step-1',
    title: 'Cadastro',
    description: 'Dados iniciais',
    timestamp: '09:00',
    dateTime: '2026-12-10T09:00:00Z',
  },
  {
    id: 'step-2',
    title: 'Verificação',
    description: 'Validação de documentos',
    timestamp: '09:20',
    dateTime: '2026-12-10T09:20:00Z',
  },
  {
    id: 'step-3',
    title: 'Aprovação',
    description: 'Liberação final',
  },
]

describe('Timeline', () => {
  it('renderiza linha do tempo vertical em lista ordenada com região acessível', () => {
    render(<Timeline items={timelineItems} ariaLabel="Acompanhamento do pedido" />)

    const region = screen.getByRole('region', { name: 'Acompanhamento do pedido' })
    expect(region).toBeInTheDocument()

    const list = screen.getByRole('list')
    expect(list.tagName).toBe('OL')

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(screen.getByText('Pedido confirmado')).toBeInTheDocument()
    expect(screen.getByText('Pagamento aprovado via cartão.')).toBeInTheDocument()
    expect(screen.getByText('Código de rastreio: BR123456')).toBeInTheDocument()
  })

  it('marca o item atual com aria-current="step" apenas quando status é current', () => {
    render(<Timeline items={timelineItems} />)

    const items = screen.getAllByRole('listitem')
    expect(items[0]).not.toHaveAttribute('aria-current')
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    expect(items[2]).not.toHaveAttribute('aria-current')
  })

  it('renderiza timestamp dentro de elemento semântico <time> com atributo dateTime', () => {
    render(<Timeline items={timelineItems} />)

    const firstTime = screen.getByText('10 de dez, 09:15')
    expect(firstTime.tagName).toBe('TIME')
    expect(firstTime).toHaveAttribute('dateTime', '2026-12-10T09:15:00Z')

    const secondTime = screen.getByText('11 de dez, 14:30')
    expect(secondTime.tagName).toBe('TIME')
    expect(secondTime).toHaveAttribute('dateTime', '2026-12-11T14:30:00Z')
  })

  it('suporta orientação horizontal sem violações de acessibilidade', async () => {
    const { container } = render(
      <Timeline items={timelineItems} orientation="horizontal" ariaLabel="Etapas horizontais" />,
    )

    expect(screen.getByRole('region', { name: 'Etapas horizontais' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('não apresenta violações de acessibilidade na orientação vertical', async () => {
    const { container } = render(<Timeline items={timelineItems} />)
    await expectNoA11yViolations(container)
  })

  it('renderiza variante alternating com layout em grade responsiva e acessibilidade', async () => {
    const { container } = render(
      <Timeline items={timelineItems} variant="alternating" ariaLabel="Roadmap alternado" />,
    )

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveClass('md:grid-cols-[1fr_auto_1fr]')
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    await expectNoA11yViolations(container)
  })

  it('renderiza variante compact com registros densos e timestamps semânticos', async () => {
    const { container } = render(
      <Timeline items={timelineItems} variant="compact" ariaLabel="Registro de atividades" />,
    )

    expect(screen.getByRole('region', { name: 'Registro de atividades' })).toBeInTheDocument()
    expect(screen.getByText('10 de dez, 09:15').tagName).toBe('TIME')
    expect(screen.getAllByRole('listitem')[1]).toHaveAttribute('aria-current', 'step')
    await expectNoA11yViolations(container)
  })

  it('renderiza variante cards com destaque para itens current e error', async () => {
    const itemsWithError: TimelineItem[] = [
      ...timelineItems.slice(0, 2),
      {
        id: 'error-step',
        title: 'Falha na entrega',
        description: 'Endereço não localizado.',
        status: 'error',
      },
    ]

    const { container } = render(
      <Timeline items={itemsWithError} variant="cards" ariaLabel="Eventos em cartões" />,
    )

    const items = screen.getAllByRole('listitem')
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    expect(screen.getByText('Falha na entrega')).toHaveClass('text-am-danger')
    await expectNoA11yViolations(container)
  })

  it('renderiza variante milestone com barra de progresso acessível', async () => {
    const { container } = render(
      <Timeline items={timelineItems} variant="milestone" ariaLabel="Marcos do projeto" />,
    )

    const progressbar = screen.getByRole('progressbar', { name: 'Marcos do projeto progress' })
    expect(progressbar).toHaveAttribute('aria-valuenow', '33')
    expect(progressbar).toHaveAttribute('aria-valuemin', '0')
    expect(progressbar).toHaveAttribute('aria-valuemax', '100')
    expect(screen.getByText('1 of 3 milestones completed')).toBeInTheDocument()
    expect(screen.getByText('33%')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')[1]).toHaveAttribute('aria-current', 'step')
    await expectNoA11yViolations(container)
  })

  it('renderiza variante collapsible com expansão padrão para current e alternância por botão', async () => {
    const { container } = render(
      <Timeline
        items={collapsibleItems}
        variant="collapsible"
        ariaLabel="Histórico expansível"
      />,
    )

    const specButton = screen.getByRole('button', { name: 'Especificação aprovada' })
    const canaryButton = screen.getByRole('button', { name: 'Liberação gradual' })

    expect(specButton).toHaveAttribute('aria-expanded', 'false')
    expect(canaryButton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.queryByText('Revisão técnica concluída.')).not.toBeInTheDocument()
    expect(screen.getByText('Tráfego em 10% na região principal.')).toBeInTheDocument()
    expect(screen.getByText('Taxa de erro 0,02%')).toBeInTheDocument()

    // Item sem description nem details não renderiza botão
    expect(screen.queryByRole('button', { name: 'Disponibilidade geral' })).not.toBeInTheDocument()

    fireEvent.click(specButton)
    expect(specButton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Revisão técnica concluída.')).toBeInTheDocument()
    expect(screen.getByText('ADR-014 publicado')).toBeInTheDocument()

    fireEvent.click(canaryButton)
    expect(canaryButton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Tráfego em 10% na região principal.')).not.toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('respeita defaultExpandedIds na variante collapsible', () => {
    render(
      <Timeline
        items={collapsibleItems}
        variant="collapsible"
        defaultExpandedIds={['spec']}
        ariaLabel="Histórico com expansão inicial"
      />,
    )

    expect(screen.getByRole('button', { name: 'Especificação aprovada' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Liberação gradual' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })
})

describe('StepTracker', () => {
  it('deriva estados completed, current e upcoming a partir de currentStepIndex', () => {
    render(<StepTracker steps={trackerSteps} currentStepIndex={1} />)

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[0]).not.toHaveAttribute('aria-current')
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    expect(items[2]).not.toHaveAttribute('aria-current')
  })

  it('sobrescreve o estado da etapa com erro quando errorStepIndex é informado', async () => {
    const { container } = render(
      <StepTracker steps={trackerSteps} currentStepIndex={1} errorStepIndex={1} />,
    )

    const items = screen.getAllByRole('listitem')
    expect(items[1]).not.toHaveAttribute('aria-current')

    const errorHeading = screen.getByText('Verificação')
    expect(errorHeading).toHaveClass('text-am-danger')

    await expectNoA11yViolations(container)
  })
})
