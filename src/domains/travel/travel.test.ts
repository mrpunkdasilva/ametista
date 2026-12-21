import { describe, expect, it } from 'vitest'
import {
  baggageAllowanceMeta,
  buildBoardingPassPayload,
  buildRouteSummary,
  buildTravelItinerarySummary,
  flightCabinClassMeta,
  flightStatusMeta,
  formatFlightDuration,
  formatFlightNumber,
  formatIataCode,
  formatPnrCode,
  formatTravelCurrency,
  itineraryStopCategoryMeta,
  travelBookingStatusMeta,
  TravelDomain,
  type FlightSegment,
  type TravelReservation,
} from './index'

const sampleSegments: readonly FlightSegment[] = [
  {
    flightNumber: 'LA 8084',
    airlineCode: 'LA',
    originIata: 'gru',
    destinationIata: 'mia',
    departureIso: '2026-07-10T22:15:00Z',
    arrivalIso: '2026-07-11T06:45:00Z',
    durationMinutes: 510,
    cabinClass: 'premium-economy',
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
    cabinClass: 'economy',
    status: 'boarding',
    terminal: null,
    gate: null,
  },
]

describe('TravelDomain', () => {
  it('exposes metadata records with semantic tones and human-readable labels', () => {
    expect(flightCabinClassMeta.business.tone).toBe('warning')
    expect(flightCabinClassMeta.business.shortCode).toBe('J')
    expect(flightStatusMeta.delayed.isActionable).toBe(true)
    expect(flightStatusMeta.cancelled.tone).toBe('danger')
    expect(travelBookingStatusMeta['checked-in'].tone).toBe('success')
    expect(itineraryStopCategoryMeta.lodging.label).toBe('Lodging')
    expect(baggageAllowanceMeta['checked-bag'].maxWeightKg).toBe(23)
    expect(TravelDomain.flightStatusMeta.landed.tone).toBe('success')
  })

  it('formats travel currency, PNR codes, IATA identifiers, flight numbers, and durations', () => {
    expect(formatTravelCurrency(1450.5)).toBe('$1,450.50')
    expect(formatTravelCurrency(1450.5, 'BRL', 'pt-BR')).toContain('1.450,50')
    expect(formatPnrCode('ab-9x2!q9')).toBe('AB9X2Q')
    expect(formatIataCode('gru12')).toBe('GRU')
    expect(formatFlightNumber('la', '8084')).toBe('LA 8084')
    expect(formatFlightDuration(45)).toBe('45m')
    expect(formatFlightDuration(120)).toBe('2h')
    expect(formatFlightDuration(195)).toBe('3h 15m')
  })

  it('builds structured boarding pass JSON payloads with deterministic fallback fields', () => {
    const raw = buildBoardingPassPayload({
      pnrCode: 'xk-71p9',
      passengerName: '  Marina Costa ',
      segment: sampleSegments[1],
      seat: '14a',
      boardingGroup: 'Group 2',
    })

    const parsed = JSON.parse(raw)
    expect(parsed).toEqual({
      pnrCode: 'XK71P9',
      passengerName: 'Marina Costa',
      flightNumber: 'AA 1142',
      route: 'MIA -> JFK',
      cabinClass: 'economy',
      cabinLabel: 'Economy',
      seat: '14A',
      boardingGroup: 'Group 2',
      terminal: 'TBD',
      gate: 'TBD',
    })
  })

  it('builds route summaries and aggregated itinerary summaries', () => {
    expect(buildRouteSummary([])).toBe('No flights scheduled')
    expect(buildRouteSummary(sampleSegments)).toBe('GRU -> MIA -> JFK')

    const reservation: TravelReservation = {
      pnrCode: 'tr-991a',
      passengerName: 'Rafael Silva',
      tripTitle: 'New York Summer Summit',
      bookingStatus: 'confirmed',
      currency: 'USD',
      segments: sampleSegments,
      itineraryStops: [
        {
          id: 'stop-1',
          dayNumber: 1,
          category: 'flight',
          title: 'Outbound Flights',
          location: 'GRU -> JFK',
          startTime: '22:15',
          confirmationCode: 'TR991A',
          estimatedCost: 1120,
        },
        {
          id: 'stop-2',
          dayNumber: 2,
          category: 'lodging',
          title: 'Midtown Hotel Check-in',
          location: 'Manhattan, NY',
          startTime: '15:00',
          confirmationCode: 'HTL-4410',
          estimatedCost: 680,
        },
      ],
      baggageTier: 'checked-bag',
    }

    const summary = buildTravelItinerarySummary(reservation)
    expect(summary.pnrCode).toBe('TR991A')
    expect(summary.statusLabel).toBe('Confirmed')
    expect(summary.routeSummary).toBe('GRU -> MIA -> JFK')
    expect(summary.totalFlightMinutes).toBe(705)
    expect(summary.formattedFlightDuration).toBe('11h 45m')
    expect(summary.stopCount).toBe(2)
    expect(summary.totalEstimatedCost).toBe(1800)
    expect(summary.formattedTotalCost).toBe('$1,800.00')
    expect(summary.summaryText).toContain('PNR: TR991A (Confirmed)')
    expect(summary.summaryText).toContain('Route: GRU -> MIA -> JFK (11h 45m)')
  })
})
