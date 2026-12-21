import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Stack } from '../../primitives'
import {
  BoardingPassCheckIn,
  FlightTrackerBoard,
  TravelItineraryPlanner,
  type FlightSegment,
  type TravelReservation,
} from './index'

const meta: Meta = {
  title: 'Solutions/Travel/Travel Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Travel, flights, and itinerary management suite: `FlightTrackerBoard`, `TravelItineraryPlanner`, and `BoardingPassCheckIn`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleSegments: FlightSegment[] = [
  {
    flightNumber: 'LA 8084',
    airlineCode: 'LA',
    originIata: 'GRU',
    destinationIata: 'MIA',
    departureIso: '2026-07-10T22:15:00Z',
    arrivalIso: '2026-07-11T06:45:00Z',
    durationMinutes: 510,
    cabinClass: 'business',
    status: 'landed',
    terminal: '3',
    gate: '304',
  },
  {
    flightNumber: 'AA 1142',
    airlineCode: 'AA',
    originIata: 'MIA',
    destinationIata: 'JFK',
    departureIso: '2026-07-11T09:00:00Z',
    arrivalIso: '2026-07-11T12:15:00Z',
    durationMinutes: 195,
    cabinClass: 'premium-economy',
    status: 'boarding',
    terminal: 'N',
    gate: 'D28',
  },
  {
    flightNumber: 'DL 409',
    airlineCode: 'DL',
    originIata: 'JFK',
    destinationIata: 'BOS',
    departureIso: '2026-07-14T16:30:00Z',
    arrivalIso: '2026-07-14T17:55:00Z',
    durationMinutes: 85,
    cabinClass: 'economy',
    status: 'delayed',
    terminal: '4',
    gate: 'B32',
  },
  {
    flightNumber: 'LA 8085',
    airlineCode: 'LA',
    originIata: 'BOS',
    destinationIata: 'GRU',
    departureIso: '2026-07-18T21:10:00Z',
    arrivalIso: '2026-07-19T07:45:00Z',
    durationMinutes: 575,
    cabinClass: 'business',
    status: 'scheduled',
    terminal: 'E',
    gate: null,
  },
]

const sampleReservation: TravelReservation = {
  pnrCode: 'TR991A',
  passengerName: 'Marina Costa',
  tripTitle: 'New York & Boston Executive Summit',
  bookingStatus: 'confirmed',
  currency: 'USD',
  baggageTier: 'checked-bag',
  segments: sampleSegments,
  itineraryStops: [
    {
      id: 'stop-1',
      dayNumber: 1,
      category: 'flight',
      title: 'Outbound Overnight Flight (GRU -> MIA)',
      location: 'Guarulhos Terminal 3 to Miami Intl',
      startTime: '22:15',
      confirmationCode: 'TR991A',
      estimatedCost: 1480,
    },
    {
      id: 'stop-2',
      dayNumber: 2,
      category: 'flight',
      title: 'Domestic Connection (MIA -> JFK)',
      location: 'Miami Concourse D, Gate D28',
      startTime: '09:00',
      confirmationCode: 'AA1142',
      estimatedCost: 340,
    },
    {
      id: 'stop-3',
      dayNumber: 2,
      category: 'transfer',
      title: 'Private Sedan to Midtown Manhattan',
      location: 'JFK Terminal 8 Arrivals Curb',
      startTime: '13:00',
      confirmationCode: 'TRF-448',
      estimatedCost: 115,
    },
    {
      id: 'stop-4',
      dayNumber: 2,
      category: 'lodging',
      title: 'Check-In at Bryant Park Boutique Hotel',
      location: '40 W 40th St, New York, NY',
      startTime: '15:00',
      confirmationCode: 'HTL-8821',
      estimatedCost: 920,
    },
    {
      id: 'stop-5',
      dayNumber: 3,
      category: 'activity',
      title: 'Architecture & Financial District Briefing Walk',
      location: 'Lower Manhattan & One Vanderbilt',
      startTime: '10:30',
      confirmationCode: 'ACT-210',
      estimatedCost: 145,
    },
  ],
}

const cancelledReservation: TravelReservation = {
  ...sampleReservation,
  pnrCode: 'CN404X',
  bookingStatus: 'cancelled',
  segments: [
    {
      ...sampleSegments[2],
      status: 'cancelled',
      gate: null,
    },
  ],
}

function ConnectedTravelSuiteDemo() {
  const [selectedFlight, setSelectedFlight] = useState<string>(sampleSegments[1].flightNumber)

  const selectedSegmentIndex = Math.max(
    0,
    sampleSegments.findIndex((segment) => segment.flightNumber === selectedFlight),
  )

  return (
    <Stack space={8}>
      <FlightTrackerBoard
        segments={sampleSegments}
        selectedFlightNumber={selectedFlight}
        baggageTier={sampleReservation.baggageTier}
        onSelectSegment={(segment) => setSelectedFlight(segment.flightNumber)}
      />
      <TravelItineraryPlanner reservation={sampleReservation} />
      <BoardingPassCheckIn
        key={selectedSegmentIndex}
        reservation={sampleReservation}
        initialSegmentIndex={selectedSegmentIndex}
        initialSeat="4A"
        initialBoardingGroup="Priority"
      />
    </Stack>
  )
}

export const FullTravelSuite: Story = {
  name: 'Connected Travel Suite',
  render: () => <ConnectedTravelSuiteDemo />,
}

export const FlightMonitor: Story = {
  name: 'FlightTrackerBoard',
  render: () => (
    <FlightTrackerBoard segments={sampleSegments} baggageTier={sampleReservation.baggageTier} />
  ),
}

export const ItineraryPlanner: Story = {
  name: 'TravelItineraryPlanner',
  render: () => <TravelItineraryPlanner reservation={sampleReservation} />,
}

export const DigitalBoardingPass: Story = {
  name: 'BoardingPassCheckIn',
  render: () => (
    <BoardingPassCheckIn
      reservation={sampleReservation}
      initialSegmentIndex={1}
      initialSeat="14A"
      initialBoardingGroup="Group 2"
    />
  ),
}

export const CancelledReservationState: Story = {
  name: 'BoardingPassCheckIn (Cancelled)',
  render: () => <BoardingPassCheckIn reservation={cancelledReservation} />,
}
