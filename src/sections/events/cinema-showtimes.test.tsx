import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  CinemaShowtimeSelector,
  ConcessionComboBuilder,
  SeatMapSelector,
  type CinemaSeat,
  type CinemaShowtime,
  type ConcessionCombo,
} from './index'

const sessions: CinemaShowtime[] = [
  {
    id: 'ses-1',
    cinemaName: 'Cine Ametista Paulista',
    roomName: 'Sala 1 IMAX',
    time: '16:30',
    format: 'IMAX',
    audioType: 'subtitled',
    price: 52,
    availableSeats: 28,
  },
  {
    id: 'ses-2',
    cinemaName: 'Cine Ametista Paulista',
    roomName: 'Sala 2 VIP',
    time: '19:15',
    format: 'VIP',
    audioType: 'subtitled',
    price: 68,
    availableSeats: 12,
  },
  {
    id: 'ses-3',
    cinemaName: 'Cine Ametista Pinheiros',
    roomName: 'Sala 4',
    time: '20:45',
    format: '2D',
    audioType: 'dubbed',
    price: 36,
    availableSeats: 0,
    soldOut: true,
  },
]

const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const
const seats: CinemaSeat[] = rows.flatMap((row) =>
  Array.from({ length: 4 }, (_, index) => {
    const number = index + 1
    const id = `${row}${number}`
    if (row === 'A' && number === 1) {
      return { id, row, number, category: 'wheelchair' as const }
    }
    if (row === 'A' && number === 2) {
      return { id, row, number, category: 'companion' as const }
    }
    if (row === 'H') {
      return { id, row, number, category: 'vip' as const, occupied: number === 4 }
    }
    return { id, row, number, category: 'standard' as const, occupied: row === 'B' && number === 2 }
  }),
)

const combos: ConcessionCombo[] = [
  {
    id: 'cmb-casal',
    name: 'Combo Casal Mega',
    description: '1 pipoca grande + 2 refrigerantes.',
    category: 'combo',
    price: 54,
    badgeLabel: 'Mais pedido',
  },
  {
    id: 'cmb-drink',
    name: 'Refrigerante 500ml',
    description: 'Bebida gelada.',
    category: 'drink',
    price: 16,
  },
]

describe('CinemaShowtimeSelector', () => {
  it('filters sessions by format and audio type and selects a showtime', async () => {
    const user = userEvent.setup()
    const onSelectShowtime = vi.fn()

    render(
      <CinemaShowtimeSelector
        movieTitle="Horizonte de Ametista"
        sessions={sessions}
        onSelectShowtime={onSelectShowtime}
      />,
    )

    expect(screen.getByText('Cine Ametista Paulista')).toBeInTheDocument()
    expect(screen.getByText('Cine Ametista Pinheiros')).toBeInTheDocument()

    // Filter by VIP format
    await user.click(screen.getByRole('button', { name: 'VIP' }))
    expect(screen.queryByText('Sala 1 IMAX')).not.toBeInTheDocument()
    expect(screen.getByText('Sala 2 VIP')).toBeInTheDocument()

    // Select VIP showtime
    await user.click(
      screen.getByRole('button', {
        name: /Selecionar sessão 19:15 em Cine Ametista Paulista/i,
      }),
    )
    expect(onSelectShowtime).toHaveBeenCalledWith(sessions[1])

    // Filter by Dubbed with VIP still active -> empty state
    await user.click(screen.getByRole('button', { name: 'Dublado' }))
    expect(screen.getByText('Nenhuma sessão encontrada')).toBeInTheDocument()
  })

  it('disables sold-out sessions and passes axe-core checks', async () => {
    const { container } = render(
      <CinemaShowtimeSelector movieTitle="Horizonte de Ametista" sessions={sessions} />,
    )

    const soldOutButton = screen.getByRole('button', {
      name: /Selecionar sessão 20:45 em Cine Ametista Pinheiros/i,
    })
    expect(soldOutButton).toBeDisabled()

    await expectNoA11yViolations(container)
  })
})

describe('SeatMapSelector', () => {
  it('renders rows A-H, toggles seats, respects occupied and maxSelectable, and supports arrow navigation', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()

    render(
      <SeatMapSelector
        seats={seats}
        maxSelectable={2}
        basePrice={38}
        vipPrice={58}
        onSelectionChange={onSelectionChange}
      />,
    )

    const occupiedSeat = screen.getByRole('button', {
      name: /Fileira B, Assento 2, Padrão, Ocupado/i,
    })
    expect(occupiedSeat).toBeDisabled()

    const wheelchairSeat = screen.getByRole('button', {
      name: /Fileira A, Assento 1, PCD \/ Cadeirante, Disponível/i,
    })
    await user.click(wheelchairSeat)
    expect(onSelectionChange).toHaveBeenLastCalledWith([seats[0]])

    // ArrowRight from A1 should move focus to A2 (Companion)
    wheelchairSeat.focus()
    await user.keyboard('{ArrowRight}')
    const companionSeat = screen.getByRole('button', {
      name: /Fileira A, Assento 2, Acompanhante, Disponível/i,
    })
    expect(companionSeat).toHaveFocus()

    await user.click(companionSeat)
    expect(onSelectionChange).toHaveBeenLastCalledWith([seats[0], seats[1]])

    // Selecting a 3rd seat triggers maxSelectable alert
    const vipSeat = screen.getByRole('button', {
      name: /Fileira H, Assento 1, Poltrona VIP, Disponível/i,
    })
    await user.click(vipSeat)
    expect(screen.getByText(/Limite máximo de 2 assentos/i)).toBeInTheDocument()
  })

  it('passes axe-core checks', async () => {
    const { container } = render(
      <SeatMapSelector seats={seats} defaultSelectedSeatIds={['A1', 'H1']} />,
    )
    await expectNoA11yViolations(container)
  })
})

describe('ConcessionComboBuilder', () => {
  it('adds combos, filters categories, computes integrated total, and submits checkout', async () => {
    const user = userEvent.setup()
    const onCheckout = vi.fn()

    render(
      <ConcessionComboBuilder
        combos={combos}
        selectedShowtime={sessions[0]}
        selectedSeats={[seats[0], seats[seats.length - 4]]}
        baseTicketPrice={52}
        vipTicketPrice={72}
        onCheckout={onCheckout}
      />,
    )

    // Add 1x Combo Casal Mega (54)
    await user.click(screen.getByRole('button', { name: 'Adicionar 1 Combo Casal Mega' }))

    // Tickets: A1 (52) + H1 VIP (72) = 124; Concessions: 54; Total: 178
    await user.click(screen.getByRole('button', { name: /Finalizar pedido/i }))

    expect(onCheckout).toHaveBeenCalledTimes(1)
    const summary = onCheckout.mock.calls[0][0]
    expect(summary.ticketsSubtotal).toBe(124)
    expect(summary.concessionsSubtotal).toBe(54)
    expect(summary.totalAmount).toBe(178)
    expect(screen.getByText('Pedido confirmado')).toBeInTheDocument()

    // Filter by Bebidas
    await user.click(screen.getByRole('button', { name: 'Bebidas' }))
    expect(screen.queryByText('Combo Casal Mega')).not.toBeInTheDocument()
    expect(screen.getByText('Refrigerante 500ml')).toBeInTheDocument()
  })

  it('passes axe-core checks', async () => {
    const { container } = render(
      <ConcessionComboBuilder
        combos={combos}
        selectedShowtime={sessions[0]}
        selectedSeats={[seats[0]]}
      />,
    )
    await expectNoA11yViolations(container)
  })
})
