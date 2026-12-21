import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import type { CourtBookingAddOn } from '../../domains/sports'
import { Stack } from '../../primitives'
import {
  CourtBookingExplorer,
  TournamentBracketCenter,
  VenueCheckInDesk,
  type SportsCourtItem,
  type TournamentMatchItem,
  type VenueReservationRecord,
} from './index'

const meta: Meta = {
  title: 'Solutions/Sports/Sports Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Complete sports venues, courts, and tournaments suite: `CourtBookingExplorer`, `TournamentBracketCenter`, and `VenueCheckInDesk`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleAddOns: CourtBookingAddOn[] = [
  { id: 'racket-pair', name: '2x Pro Racket Rental', price: 45 },
  { id: 'balls-tube', name: 'Pressurized Ball Tube (3x)', price: 30 },
  { id: 'floodlights', name: 'Night LED Floodlights', price: 25 },
]

const sampleCourts: SportsCourtItem[] = [
  {
    id: 'court-1',
    courtNumber: 1,
    venueCode: 'ARENA',
    venueName: 'Ametista Tennis & Padel Club',
    discipline: 'tennis',
    surface: 'clay',
    hourlyRate: 140,
    indoor: false,
    lightingIncluded: true,
    slots: [
      { id: 's-1', timeSlot: '08:00', status: 'booked' },
      { id: 's-2', timeSlot: '09:30', status: 'open' },
      { id: 's-3', timeSlot: '11:00', status: 'open' },
      { id: 's-4', timeSlot: '17:00', status: 'weather-hold' },
    ],
  },
  {
    id: 'court-2',
    courtNumber: 2,
    venueCode: 'ARENA',
    venueName: 'Ametista Tennis & Padel Club',
    discipline: 'padel',
    surface: 'synthetic-turf',
    hourlyRate: 180,
    indoor: true,
    lightingIncluded: true,
    slots: [
      { id: 's-5', timeSlot: '10:00', status: 'open' },
      { id: 's-6', timeSlot: '14:00', status: 'tournament-reserved' },
      { id: 's-7', timeSlot: '18:30', status: 'open' },
      { id: 's-8', timeSlot: '20:00', status: 'open' },
    ],
  },
  {
    id: 'court-3',
    courtNumber: 4,
    venueCode: 'ARENA',
    venueName: 'Ametista Multisport Arena',
    discipline: 'futsal',
    surface: 'wood-parquet',
    hourlyRate: 240,
    indoor: true,
    lightingIncluded: true,
    slots: [
      { id: 's-9', timeSlot: '19:00', status: 'open' },
      { id: 's-10', timeSlot: '20:30', status: 'booked' },
      { id: 's-11', timeSlot: '22:00', status: 'maintenance' },
    ],
  },
  {
    id: 'court-4',
    courtNumber: 6,
    venueCode: 'BEACH',
    venueName: 'Ametista Sand Park',
    discipline: 'beach-tennis',
    surface: 'sand',
    hourlyRate: 110,
    indoor: false,
    slots: [
      { id: 's-12', timeSlot: '08:30', status: 'open' },
      { id: 's-13', timeSlot: '16:00', status: 'open' },
      { id: 's-14', timeSlot: '17:30', status: 'booked' },
    ],
  },
]

const sampleMatches: TournamentMatchItem[] = [
  {
    id: 'm-1',
    matchCode: 'OPEN-R01-M01',
    tournamentName: 'Ametista Summer Open 2026',
    stage: 'group-stage',
    discipline: 'padel',
    courtIdentifier: 'ARENA-C02-TURF',
    homeParticipant: 'Lima / Tapia',
    awayParticipant: 'Coello / Navarro',
    scoreline: '6-4, 6-3',
    status: 'finished',
    scheduledTime: '14:00',
  },
  {
    id: 'm-2',
    matchCode: 'OPEN-R02-M01',
    tournamentName: 'Ametista Summer Open 2026',
    stage: 'knockout',
    discipline: 'padel',
    courtIdentifier: 'ARENA-C02-TURF',
    homeParticipant: 'Galan / Chingotto',
    awayParticipant: 'Lebron / Stupaczuk',
    scoreline: '7-5, 3-2',
    status: 'in-progress',
    scheduledTime: '16:30',
  },
  {
    id: 'm-3',
    matchCode: 'OPEN-R03-M01',
    tournamentName: 'Ametista Summer Open 2026',
    stage: 'finals',
    discipline: 'padel',
    courtIdentifier: 'ARENA-C01-CLAY',
    homeParticipant: 'Lima / Tapia',
    awayParticipant: 'Winner QF2',
    scoreline: null,
    status: 'scheduled',
    scheduledTime: '19:30',
  },
]

const sampleReservations: VenueReservationRecord[] = [
  {
    id: 'res-1',
    reservationCode: 'AREN-0930',
    venueName: 'Ametista Tennis & Padel Club',
    courtIdentifier: 'ARENA-C01-CLAY',
    discipline: 'tennis',
    surface: 'clay',
    matchDate: '2026-12-21',
    timeSlot: '09:30',
    durationMinutes: 90,
    playerName: 'Beatriz Haddad',
    hourlyRate: 140,
    addOns: [{ id: 'balls-tube', name: 'Pressurized Ball Tube (3x)', price: 30 }],
    totalAmount: 240,
    checkInStatus: 'checked-in',
    checkedInAt: '09:18',
  },
  {
    id: 'res-2',
    reservationCode: 'AREN-1830',
    venueName: 'Ametista Tennis & Padel Club',
    courtIdentifier: 'ARENA-C02-TURF',
    discipline: 'padel',
    surface: 'synthetic-turf',
    matchDate: '2026-12-21',
    timeSlot: '18:30',
    durationMinutes: 60,
    playerName: 'Lucas Silva',
    hourlyRate: 180,
    addOns: [],
    totalAmount: 180,
    checkInStatus: 'awaiting-arrival',
  },
  {
    id: 'res-3',
    reservationCode: 'BEAC-1600',
    venueName: 'Ametista Sand Park',
    courtIdentifier: 'BEACH-C06-SAND',
    discipline: 'beach-tennis',
    surface: 'sand',
    matchDate: '2026-12-21',
    timeSlot: '16:00',
    durationMinutes: 60,
    playerName: 'Marina Costa',
    hourlyRate: 110,
    addOns: [],
    totalAmount: 110,
    checkInStatus: 'weather-hold',
  },
]

function CompleteSportsFlowDemo() {
  const [reservations, setReservations] = useState<VenueReservationRecord[]>(sampleReservations)

  return (
    <Stack space={10}>
      <CourtBookingExplorer
        venueName="Ametista Sports Complex"
        venueCode="ARENA"
        courts={sampleCourts}
        addOns={sampleAddOns}
        whatsappPhone="5511999990000"
        onConfirmBooking={(booking) => {
          setReservations((prev) => [
            {
              ...booking,
              id: `res-${Date.now()}`,
              checkInStatus: 'awaiting-arrival',
            },
            ...prev,
          ])
        }}
      />
      <TournamentBracketCenter
        tournamentName="Ametista Summer Open 2026"
        tournamentPrefix="OPEN"
        discipline="padel"
        currentStage="knockout"
        matches={sampleMatches}
        whatsappPhone="5511999990000"
      />
      <VenueCheckInDesk
        key={reservations.length}
        venueName="Ametista Sports Complex"
        reservations={reservations}
      />
    </Stack>
  )
}

export const CourtExplorerAndBooking: Story = {
  name: 'CourtBookingExplorer',
  render: () => (
    <CourtBookingExplorer
      venueName="Ametista Sports Complex"
      venueCode="ARENA"
      courts={sampleCourts}
      addOns={sampleAddOns}
      whatsappPhone="5511999990000"
    />
  ),
}

export const TournamentBrackets: Story = {
  name: 'TournamentBracketCenter',
  render: () => (
    <TournamentBracketCenter
      tournamentName="Ametista Summer Open 2026"
      tournamentPrefix="OPEN"
      discipline="padel"
      currentStage="knockout"
      matches={sampleMatches}
      whatsappPhone="5511999990000"
    />
  ),
}

export const CheckInOperations: Story = {
  name: 'VenueCheckInDesk',
  render: () => (
    <VenueCheckInDesk venueName="Ametista Sports Complex" reservations={sampleReservations} />
  ),
}

export const FullSportsSuite: Story = {
  name: 'Full Sports Suite Flow',
  render: () => <CompleteSportsFlowDemo />,
}
