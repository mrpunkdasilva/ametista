import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  buildBoardingPassPayload,
  buildRouteSummary,
  buildTravelItinerarySummary,
  formatFlightDuration,
  formatPnrCode,
  formatTravelCurrency,
} from '../../domains/travel'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  BoardingPassCheckIn,
  FlightTrackerBoard,
  TravelItineraryPlanner,
  type FlightSegment,
  type TravelReservation,
} from './index'

const sampleSegments: FlightSegment[] = [
  {
    flightNumber: 'LA 8084',
    airlineCode: 'LA',
    originIata: 'gru',
    destinationIata: 'mia',
    departureIso: '2026-07-10T22:15:00Z',
    arrivalIso: '2026-07-11T06:45:00Z',
    durationMinutes: 510,
    cabinClass: 'business',
    status: 'scheduled',
    terminal: '3',
    gate: '304',
  },
  {
    flightNumber: 'AA 1142',
    airlineCode: 'AA',
    originIata: 'mia',
    destinationIata: 'jfk',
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
    originIata: 'jfk',
    destinationIata: 'bos',
    departureIso: '2026-07-14T16:30:00Z',
    arrivalIso: '2026-07-14T17:55:00Z',
    durationMinutes: 85,
    cabinClass: 'economy',
    status: 'delayed',
    terminal: '4',
    gate: 'B32',
  },
]

const sampleReservation: TravelReservation = {
  pnrCode: 'tr-991a',
  passengerName: 'Marina Costa',
  tripTitle: 'New York & Boston Summit',
  bookingStatus: 'confirmed',
  currency: 'USD',
  baggageTier: 'checked-bag',
  segments: sampleSegments,
  itineraryStops: [
    {
      id: 'stop-1',
      dayNumber: 1,
      category: 'flight',
      title: 'Outbound Flight GRU to MIA',
      location: 'Guarulhos Terminal 3',
      startTime: '22:15',
      confirmationCode: 'TR991A',
      estimatedCost: 1400,
    },
    {
      id: 'stop-2',
      dayNumber: 2,
      category: 'lodging',
      title: 'Bryant Park Hotel Check-In',
      location: 'Midtown Manhattan, NY',
      startTime: '15:00',
      confirmationCode: 'HTL-882',
      estimatedCost: 900,
    },
    {
      id: 'stop-3',
      dayNumber: 2,
      category: 'transfer',
      title: 'Airport Express Car',
      location: 'JFK Arrivals Curb',
      startTime: '13:00',
      confirmationCode: null,
      estimatedCost: 120,
    },
  ],
}

describe('Travel Sections & Domain Integration', () => {
  it('monitors flights, filters by status and search, triggers actions, and passes axe a11y', async () => {
    const user = userEvent.setup()
    const onSelectSegment = vi.fn()
    const onSegmentAction = vi.fn()

    const { container } = render(
      <FlightTrackerBoard
        segments={sampleSegments}
        baggageTier={sampleReservation.baggageTier}
        onSelectSegment={onSelectSegment}
        onSegmentAction={onSegmentAction}
      />,
    )

    expect(screen.getAllByText(buildRouteSummary(sampleSegments)).length).toBeGreaterThan(0)
    expect(screen.getByText(formatFlightDuration(790))).toBeInTheDocument()
    expect(screen.getByText('DL 409 (JFK -> BOS) — Delayed')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Check Delay Update — DL 409' }))
    expect(onSegmentAction).toHaveBeenCalledWith(sampleSegments[2])

    const statusGroup = screen.getByRole('group', { name: 'Filter by flight status' })
    await user.click(within(statusGroup).getByRole('button', { name: /Boarding Now/i }))

    expect(screen.getByText('AA 1142')).toBeInTheDocument()
    expect(screen.queryByText('LA 8084')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Select for pass — AA 1142' }))
    expect(onSelectSegment).toHaveBeenCalledWith(sampleSegments[1])

    await user.type(screen.getByLabelText('Search flights or airports'), 'ZZZ')
    expect(screen.getByText('No flight segments match your filters')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset filters' }))
    expect(screen.getByText('LA 8084')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('plans multi-day itinerary, filters categories, adds and removes stops, and passes axe a11y', async () => {
    const user = userEvent.setup()
    const onAddStop = vi.fn()
    const onRemoveStop = vi.fn()
    const onCopySummary = vi.fn()

    const expectedSummary = buildTravelItinerarySummary(sampleReservation)

    const { container } = render(
      <TravelItineraryPlanner
        reservation={sampleReservation}
        onAddStop={onAddStop}
        onRemoveStop={onRemoveStop}
        onCopySummary={onCopySummary}
      />,
    )

    expect(screen.getByText(`PNR ${formatPnrCode(sampleReservation.pnrCode)}`)).toBeInTheDocument()
    expect(screen.getByText(expectedSummary.formattedTotalCost)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Copy itinerary summary' }))
    expect(await screen.findByRole('button', { name: 'Summary copied' })).toBeInTheDocument()
    expect(onCopySummary).toHaveBeenCalledWith(
      expectedSummary.summaryText,
      expect.objectContaining({ pnrCode: 'TR991A', totalEstimatedCost: 2420 }),
    )

    await user.click(screen.getByRole('tab', { name: 'Day 2' }))
    expect(screen.getByText('Bryant Park Hotel Check-In')).toBeInTheDocument()
    expect(screen.queryByText('Outbound Flight GRU to MIA')).not.toBeInTheDocument()

    const categoryGroup = screen.getByRole('group', { name: 'Filter itinerary stops by category' })
    await user.click(within(categoryGroup).getByRole('button', { name: 'Lodging' }))
    expect(screen.getByText('Bryant Park Hotel Check-In')).toBeInTheDocument()
    expect(screen.queryByText('Airport Express Car')).not.toBeInTheDocument()

    await user.click(within(categoryGroup).getByRole('button', { name: 'All categories' }))
    await user.click(screen.getByRole('tab', { name: /All Days/i }))

    await user.click(screen.getByRole('button', { name: 'Add stop' }))
    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('button', { name: 'Save stop' }))
    expect(screen.getByText('Please provide both a stop title and a location.')).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Stop title/i), 'Boston Harbor Ferry')
    await user.type(screen.getByLabelText(/Location/i), 'Long Wharf Pier')
    const costInput = screen.getByLabelText(/Estimated cost/i)
    await user.clear(costInput)
    await user.type(costInput, '80')
    await user.click(screen.getByRole('button', { name: 'Save stop' }))

    expect(onAddStop).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Boston Harbor Ferry',
        location: 'Long Wharf Pier',
        estimatedCost: 80,
      }),
    )
    expect(screen.getByText(formatTravelCurrency(2500, 'USD'))).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remove Boston Harbor Ferry' }))
    expect(onRemoveStop).toHaveBeenCalledTimes(1)
    expect(screen.getByText(formatTravelCurrency(2420, 'USD'))).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('updates seat, generates deterministic boarding pass payload, completes check-in, and passes axe a11y', async () => {
    const user = userEvent.setup()
    const onCheckIn = vi.fn()
    const onUpdateSeat = vi.fn()

    const { container } = render(
      <BoardingPassCheckIn
        reservation={sampleReservation}
        initialSegmentIndex={1}
        initialSeat="14A"
        initialBoardingGroup="Group 2"
        onCheckIn={onCheckIn}
        onUpdateSeat={onUpdateSeat}
      />,
    )

    const seatGroup = screen.getByRole('group', { name: 'Quick seat selection' })
    await user.click(within(seatGroup).getByRole('button', { name: '18D' }))
    expect(onUpdateSeat).toHaveBeenCalledWith('18D', 'Group 2')

    const seatInput = screen.getByLabelText(/Seat assignment/i)
    await user.clear(seatInput)
    await user.type(seatInput, '22f')
    expect(seatInput).toHaveValue('22F')

    const expectedPayloadJson = buildBoardingPassPayload({
      pnrCode: sampleReservation.pnrCode,
      passengerName: sampleReservation.passengerName,
      segment: sampleSegments[1],
      seat: '22F',
      boardingGroup: 'Group 2',
    })

    expect(screen.getByText(expectedPayloadJson)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Complete Check-In' }))
    expect(onCheckIn).toHaveBeenCalledWith(JSON.parse(expectedPayloadJson), expectedPayloadJson)
    expect(screen.getByText('Checked In')).toBeInTheDocument()
    expect(screen.getByText('Check-in confirmed')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('disables check-in when reservation is cancelled and remains accessible', async () => {
    const cancelledReservation: TravelReservation = {
      ...sampleReservation,
      bookingStatus: 'cancelled',
    }

    const { container } = render(<BoardingPassCheckIn reservation={cancelledReservation} />)

    expect(screen.getByText('Check-in unavailable')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Complete Check-In' })).toBeDisabled()

    await expectNoA11yViolations(container)
  })
})
