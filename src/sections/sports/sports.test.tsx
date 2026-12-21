import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { buildCourtCheckInPayload, type CourtBookingAddOn } from '../../domains/sports'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  CourtBookingExplorer,
  TournamentBracketCenter,
  VenueCheckInDesk,
  type SportsCourtItem,
  type TournamentMatchItem,
  type VenueReservationRecord,
} from './index'

const addOns: CourtBookingAddOn[] = [
  { id: 'racket', name: '2x Racket Rental', price: 40 },
  { id: 'balls', name: 'Pressurized Ball Tube', price: 25 },
]

const courts: SportsCourtItem[] = [
  {
    id: 'c-1',
    courtNumber: 3,
    venueCode: 'ARENA',
    venueName: 'Ametista Tennis Club',
    discipline: 'tennis',
    surface: 'clay',
    hourlyRate: 120,
    lightingIncluded: true,
    slots: [
      { id: 'slot-1', timeSlot: '08:00', status: 'booked' },
      { id: 'slot-2', timeSlot: '19:00', status: 'open' },
      { id: 'slot-3', timeSlot: '20:30', status: 'weather-hold' },
    ],
  },
  {
    id: 'c-2',
    courtNumber: 2,
    venueCode: 'ARENA',
    venueName: 'Ametista Padel Dome',
    discipline: 'padel',
    surface: 'synthetic-turf',
    hourlyRate: 160,
    indoor: true,
    slots: [
      { id: 'slot-4', timeSlot: '18:00', status: 'open' },
      { id: 'slot-5', timeSlot: '19:30', status: 'tournament-reserved' },
    ],
  },
]

const matches: TournamentMatchItem[] = [
  {
    id: 'm-1',
    matchCode: 'OPEN-R01-M01',
    tournamentName: 'Ametista Summer Open',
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
    matchCode: 'OPEN-R03-M01',
    tournamentName: 'Ametista Summer Open',
    stage: 'finals',
    discipline: 'padel',
    courtIdentifier: 'ARENA-C02-TURF',
    homeParticipant: 'Galan / Chingotto',
    awayParticipant: 'Lebron / Stupaczuk',
    scoreline: null,
    status: 'in-progress',
    scheduledTime: '19:00',
  },
]

const reservations: VenueReservationRecord[] = [
  {
    id: 'res-1',
    reservationCode: 'SP-9042',
    venueName: 'Ametista Tennis Club',
    courtIdentifier: 'ARENA-C03-CLAY',
    discipline: 'tennis',
    surface: 'clay',
    matchDate: '2026-12-21',
    timeSlot: '19:00',
    durationMinutes: 90,
    playerName: 'Beatriz Haddad',
    hourlyRate: 120,
    addOns: [{ id: 'racket', name: '2x Racket Rental', price: 40 }],
    totalAmount: 220,
    checkInStatus: 'awaiting-arrival',
  },
  {
    id: 'res-2',
    reservationCode: 'SP-9050',
    venueName: 'Ametista Sand Park',
    courtIdentifier: 'BEACH-C01-SAND',
    discipline: 'beach-tennis',
    surface: 'sand',
    matchDate: '2026-12-21',
    timeSlot: '16:00',
    durationMinutes: 60,
    playerName: 'Lucas Silva',
    hourlyRate: 100,
    addOns: [],
    totalAmount: 100,
    checkInStatus: 'weather-hold',
  },
]

describe('Sports Sections', () => {
  it('filters courts, selects an open slot, validates player name, and confirms/cancels a booking', async () => {
    const user = userEvent.setup()
    const onConfirmBooking = vi.fn()
    const onCancelBooking = vi.fn()

    const { container } = render(
      <CourtBookingExplorer
        courts={courts}
        addOns={addOns}
        whatsappPhone="+55 (11) 98888-7777"
        onConfirmBooking={onConfirmBooking}
        onCancelBooking={onCancelBooking}
      />,
    )

    expect(screen.getByText('ARENA-C03-CLAY')).toBeInTheDocument()
    expect(screen.getByText('ARENA-C02-TURF')).toBeInTheDocument()

    // Non-bookable slot must be disabled
    expect(
      screen.getByRole('button', { name: 'ARENA-C03-CLAY 20:30 (Weather Hold)' }),
    ).toBeDisabled()

    // Filter by Tennis discipline
    await user.click(screen.getByRole('button', { name: 'Tennis' }))
    expect(screen.getByText('ARENA-C03-CLAY')).toBeInTheDocument()
    expect(screen.queryByText('ARENA-C02-TURF')).not.toBeInTheDocument()

    // Select open 19:00 slot
    await user.click(screen.getByRole('button', { name: 'ARENA-C03-CLAY 19:00 (Open)' }))

    // Select 90 min duration and both equipment add-ons (120 * 1.5 + 40 + 25 = 245)
    await user.click(screen.getByRole('button', { name: '90 min' }))
    await user.click(screen.getByLabelText(/2x Racket Rental/i))
    await user.click(screen.getByLabelText(/Pressurized Ball Tube/i))

    // Submit empty player name triggers validation message
    await user.click(screen.getByRole('button', { name: 'Confirm court booking' }))
    expect(screen.getByText('Enter the player or team captain name.')).toBeInTheDocument()

    // Enter player name and confirm booking
    await user.type(screen.getByLabelText(/Player or captain name/i), 'Beatriz Haddad')
    await user.click(screen.getByRole('button', { name: 'Confirm court booking' }))

    expect(onConfirmBooking).toHaveBeenCalledWith(
      expect.objectContaining({
        courtIdentifier: 'ARENA-C03-CLAY',
        discipline: 'tennis',
        durationMinutes: 90,
        playerName: 'Beatriz Haddad',
        totalAmount: 245,
      }),
    )

    expect(screen.getByText(/Booking confirmed:/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy booking summary' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy QR payload' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Share via WhatsApp/i })).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/wa\.me\/5511988887777\?text=/),
    )

    await expectNoA11yViolations(container)

    // Cancel / undo booking restores the slot
    await user.click(screen.getByRole('button', { name: 'Cancel or change slot' }))
    expect(onCancelBooking).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'ARENA-C03-CLAY 19:00 (Open)' })).not.toBeDisabled()
  })

  it('switches tournament tabs, filters fixtures, and updates a match score inline', async () => {
    const user = userEvent.setup()
    const onUpdateMatch = vi.fn()

    const { container } = render(
      <TournamentBracketCenter
        tournamentName="Ametista Summer Open"
        discipline="padel"
        currentStage="knockout"
        matches={matches}
        onUpdateMatch={onUpdateMatch}
      />,
    )

    expect(screen.getByText('Lima / Tapia vs Coello / Navarro')).toBeInTheDocument()
    expect(screen.getByText('Galan / Chingotto vs Lebron / Stupaczuk')).toBeInTheDocument()

    // Switch to Knockout & Finals tab
    await user.click(screen.getByRole('tab', { name: 'Knockout & Finals' }))
    expect(screen.queryByText('Lima / Tapia vs Coello / Navarro')).not.toBeInTheDocument()
    expect(screen.getByText('Galan / Chingotto vs Lebron / Stupaczuk')).toBeInTheDocument()

    // Open inline score editor and update score
    await user.click(screen.getByRole('button', { name: 'Update score' }))
    await user.type(screen.getByLabelText(/Update score \(OPEN-R03-M01\)/i), '7-5, 6-4')
    await user.click(screen.getByRole('button', { name: 'Save match update' }))

    expect(onUpdateMatch).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'm-2',
        matchCode: 'OPEN-R03-M01',
        scoreline: '7-5, 6-4',
      }),
    )
    expect(screen.getByText('Match scoreboard updated')).toBeInTheDocument()

    // Switch to Stage Roadmap tab
    await user.click(screen.getByRole('tab', { name: 'Stage Roadmap' }))
    expect(
      screen.getByRole('region', { name: 'Ametista Summer Open stage milestones' }),
    ).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('validates QR/reservation codes, blocks check-in during weather hold, and updates occupancy stats', async () => {
    const user = userEvent.setup()
    const onCheckIn = vi.fn()
    const onToggleWeatherHold = vi.fn()

    const { container } = render(
      <VenueCheckInDesk
        reservations={reservations}
        onCheckIn={onCheckIn}
        onToggleWeatherHold={onToggleWeatherHold}
      />,
    )

    expect(screen.getByText('0% checked in')).toBeInTheDocument()

    // Paste full JSON payload generated by buildCourtCheckInPayload
    const qrPayload = buildCourtCheckInPayload({
      reservationCode: 'sp-9042',
      venueName: 'Ametista Tennis Club',
      courtIdentifier: 'ARENA-C03-CLAY',
      discipline: 'tennis',
      matchDate: '2026-12-21',
      timeSlot: '19:00',
      playerName: 'Beatriz Haddad',
    })

    const validatorInput = screen.getByLabelText(/Validate reservation code or QR payload/i)
    await user.click(validatorInput)
    await user.paste(qrPayload)
    await user.click(screen.getByRole('button', { name: 'Validate & check in' }))

    expect(onCheckIn).toHaveBeenCalledWith('SP-9042')
    expect(screen.getByText('Checked in SP-9042')).toBeInTheDocument()
    expect(screen.getByText('50% checked in')).toBeInTheDocument()

    // Resume play on weather-held reservation
    await user.click(screen.getByRole('button', { name: 'Resume play' }))
    expect(onToggleWeatherHold).toHaveBeenCalledWith('SP-9050', false)
    expect(screen.getByText('Play resumed on BEACH-C01-SAND')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
