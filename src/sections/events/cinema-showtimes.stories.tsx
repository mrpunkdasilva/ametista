import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Stack } from '../../primitives'
import {
  CinemaShowtimeSelector,
  ConcessionComboBuilder,
  SeatMapSelector,
  type CinemaSeat,
  type CinemaShowtime,
  type ConcessionCombo,
} from './index'

const meta: Meta = {
  title: 'Solutions/Events/Cinema Showtimes & SeatMap',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Cinema and theater booking suite with `CinemaShowtimeSelector` (format 2D/3D/IMAX/VIP and Subtitled/Dubbed filters), keyboard-accessible `SeatMapSelector` (rows A-H with Wheelchair/PCD, Companion, and VIP seats), and `ConcessionComboBuilder` integrated into the ticket summary.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleSessions: CinemaShowtime[] = [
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
    cinemaName: 'Cine Ametista Paulista',
    roomName: 'Sala 4',
    time: '20:45',
    format: '2D',
    audioType: 'dubbed',
    price: 36,
    availableSeats: 44,
  },
  {
    id: 'ses-4',
    cinemaName: 'Cine Ametista Pinheiros',
    roomName: 'Sala 3D Laser',
    time: '18:00',
    format: '3D',
    audioType: 'dubbed',
    price: 44,
    availableSeats: 0,
    soldOut: true,
  },
  {
    id: 'ses-5',
    cinemaName: 'Cine Ametista Pinheiros',
    roomName: 'Sala 5',
    time: '21:30',
    format: '2D',
    audioType: 'subtitled',
    price: 38,
    availableSeats: 19,
  },
]

const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const
const sampleSeats: CinemaSeat[] = rows.flatMap((row) =>
  Array.from({ length: 8 }, (_, index) => {
    const number = index + 1
    const id = `${row}${number}`

    if (row === 'A' && (number === 1 || number === 8)) {
      return { id, row, number, category: 'wheelchair' as const }
    }
    if (row === 'A' && (number === 2 || number === 7)) {
      return { id, row, number, category: 'companion' as const }
    }
    if (row === 'H') {
      return {
        id,
        row,
        number,
        category: 'vip' as const,
        occupied: number === 4 || number === 5,
      }
    }
    return {
      id,
      row,
      number,
      category: 'standard' as const,
      occupied: (row === 'D' && number >= 4 && number <= 5) || (row === 'E' && number === 3),
    }
  }),
)

const sampleCombos: ConcessionCombo[] = [
  {
    id: 'cmb-casal',
    name: 'Combo Casal Mega',
    description: '1 balde de pipoca grande amanteigada + 2 refrigerantes 700ml.',
    category: 'combo',
    price: 54,
    servesLabel: 'Ideal para 2 pessoas',
    badgeLabel: 'Mais pedido',
  },
  {
    id: 'cmb-solo',
    name: 'Combo Solo Clássico',
    description: '1 pipoca média + 1 refrigerante 500ml.',
    category: 'combo',
    price: 34,
    servesLabel: 'Individual',
  },
  {
    id: 'cmb-popcorn',
    name: 'Balde Colecionável Caramelo',
    description: 'Pipoca doce caramelizada artesanal em balde temático.',
    category: 'popcorn',
    price: 32,
  },
  {
    id: 'cmb-drink',
    name: 'Refrigerante Artesanal 500ml',
    description: 'Sabores cola, guaraná ou limão siciliano bem gelado.',
    category: 'drink',
    price: 16,
  },
  {
    id: 'cmb-nachos',
    name: 'Nachos com Cheddar',
    description: 'Tortilhas crocantes acompanhadas de molho cheddar quente.',
    category: 'snack',
    price: 26,
  },
]

export const Showtimes: Story = {
  render: () => (
    <CinemaShowtimeSelector
      movieTitle="Horizonte de Ametista"
      genreLabel="Ficção Científica"
      durationLabel="148 min"
      ratingLabel="14 anos"
      sessions={sampleSessions}
    />
  ),
}

export const SeatMap: Story = {
  render: () => (
    <SeatMapSelector
      seats={sampleSeats}
      defaultSelectedSeatIds={['E4', 'E5']}
      basePrice={38}
      vipPrice={58}
    />
  ),
}

export const ConcessionCombos: Story = {
  render: () => (
    <ConcessionComboBuilder
      combos={sampleCombos}
      selectedShowtime={sampleSessions[0]}
      selectedSeats={sampleSeats.filter((s) => s.id === 'E4' || s.id === 'E5')}
    />
  ),
}

export const FullCinemaFlow: Story = {
  render: function FullCinemaFlowStory() {
    const [showtime, setShowtime] = useState<CinemaShowtime>(sampleSessions[0])
    const [selectedSeats, setSelectedSeats] = useState<readonly CinemaSeat[]>(
      sampleSeats.filter((s) => s.id === 'E4' || s.id === 'E5'),
    )

    return (
      <Stack space={6}>
        <CinemaShowtimeSelector
          movieTitle="Horizonte de Ametista"
          genreLabel="Ficção Científica"
          durationLabel="148 min"
          ratingLabel="14 anos"
          sessions={sampleSessions}
          selectedShowtimeId={showtime.id}
          onSelectShowtime={setShowtime}
        />
        <SeatMapSelector
          seats={sampleSeats}
          selectedSeatIds={selectedSeats.map((s) => s.id)}
          basePrice={showtime.price}
          vipPrice={showtime.price + 20}
          onSelectionChange={setSelectedSeats}
        />
        <ConcessionComboBuilder
          combos={sampleCombos}
          selectedShowtime={showtime}
          selectedSeats={selectedSeats}
          baseTicketPrice={showtime.price}
          vipTicketPrice={showtime.price + 20}
        />
      </Stack>
    )
  },
}
