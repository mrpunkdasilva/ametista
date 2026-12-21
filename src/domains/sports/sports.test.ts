import { describe, expect, it } from 'vitest'
import {
  buildCourtBookingSummary,
  buildCourtCheckInPayload,
  buildSportsWhatsAppUrl,
  buildTournamentMatchSummary,
  calculateCourtBookingTotal,
  courtSlotStatusMeta,
  courtSurfaceMeta,
  formatCourtIdentifier,
  formatSportsCurrency,
  formatTournamentMatchCode,
  matchResultStatusMeta,
  sportDisciplineMeta,
  SportsDomain,
  tournamentStageMeta,
} from './index'

describe('SportsDomain', () => {
  it('exposes complete sport, surface, slot, tournament stage, and match metadata with tones', () => {
    expect(SportsDomain.sportDisciplineMeta).toBe(sportDisciplineMeta)
    expect(sportDisciplineMeta.tennis.tone).toBe('success')
    expect(sportDisciplineMeta.futsal.playersPerSide).toBe(5)

    expect(courtSurfaceMeta['wood-parquet'].indoorPreferred).toBe(true)
    expect(courtSurfaceMeta.clay.code).toBe('CLAY')

    expect(courtSlotStatusMeta.open.bookable).toBe(true)
    expect(courtSlotStatusMeta['weather-hold'].tone).toBe('danger')
    expect(courtSlotStatusMeta['tournament-reserved'].bookable).toBe(false)

    expect(tournamentStageMeta.finals.order).toBe(4)
    expect(tournamentStageMeta.completed.tone).toBe('success')
    expect(matchResultStatusMeta.walkover.tone).toBe('warning')
  })

  it('formats BRL currency values and court/tournament identifiers deterministically', () => {
    const formatted = formatSportsCurrency(240.75)
    expect(formatted).toContain('R$')
    expect(formatted).toContain('240,75')
    expect(formatSportsCurrency(Number.POSITIVE_INFINITY)).toContain('0,00')

    expect(formatCourtIdentifier('arena-sp', 3, 'clay')).toBe('ARENASP-C03-CLAY')
    expect(formatCourtIdentifier('club', 'Quadra 12', 'synthetic-turf')).toBe('CLUB-C12-TURF')
    expect(formatTournamentMatchCode('open-cup', 2, 7)).toBe('OPENCUP-R02-M07')
  })

  it('calculates court fees and builds structured check-in payloads and summaries', () => {
    const total = calculateCourtBookingTotal(120, 90, [
      { id: 'racket', name: '2x Racket Rental', price: 40 },
      { id: 'balls', name: 'Pressurized Ball Tube', price: 25 },
    ])
    expect(total).toBe(245)

    const payload = buildCourtCheckInPayload({
      reservationCode: 'sp-9042',
      venueName: 'Ametista Arena',
      courtIdentifier: 'ARENA-C03-CLAY',
      discipline: 'tennis',
      matchDate: '2026-12-21',
      timeSlot: '19:00',
      playerName: 'Beatriz Haddad',
    })
    expect(JSON.parse(payload)).toEqual({
      code: 'SP-9042',
      venue: 'Ametista Arena',
      court: 'ARENA-C03-CLAY',
      discipline: 'tennis',
      date: '2026-12-21',
      slot: '19:00',
      player: 'Beatriz Haddad',
    })

    const bookingSummary = buildCourtBookingSummary({
      reservationCode: 'sp-9042',
      venueName: 'Ametista Arena',
      courtIdentifier: 'ARENA-C03-CLAY',
      discipline: 'tennis',
      surface: 'clay',
      matchDate: '2026-12-21',
      timeSlot: '19:00',
      durationMinutes: 90,
      playerName: 'Beatriz Haddad',
      addOns: [{ id: 'racket', name: '2x Racket Rental', price: 40 }],
      totalAmount: 220,
    })
    expect(bookingSummary).toContain('Reservation: SP-9042')
    expect(bookingSummary).toContain('Sport: Tennis | Surface: Clay')
    expect(bookingSummary).toContain('- 2x Racket Rental:')
    expect(bookingSummary).toContain('220,00')

    const noAddOnsBooking = buildCourtBookingSummary({
      reservationCode: 'sp-9043',
      venueName: 'Ametista Arena',
      courtIdentifier: 'ARENA-C01-SAND',
      discipline: 'beach-tennis',
      surface: 'sand',
      matchDate: '',
      timeSlot: '08:00',
      durationMinutes: 60,
      playerName: 'Lucas Silva',
      addOns: [],
      totalAmount: 100,
    })
    expect(noAddOnsBooking).toContain('Schedule: TBD at 08:00 (60 min)')
    expect(noAddOnsBooking).toContain('- No equipment add-ons')

    const matchSummary = buildTournamentMatchSummary({
      matchCode: 'OPENCUP-R04-M01',
      tournamentName: 'Ametista Summer Open',
      stage: 'finals',
      discipline: 'padel',
      courtIdentifier: 'ARENA-C02-TURF',
      homeParticipant: 'Lima / Tapia',
      awayParticipant: 'Galan / Chingotto',
      scoreline: '6-4, 7-6(4)',
      status: 'finished',
    })
    expect(matchSummary).toContain('[OPENCUP-R04-M01] Ametista Summer Open - Finals')
    expect(matchSummary).toContain('Padel (ARENA-C02-TURF) | Status: Finished')
    expect(matchSummary).toContain('Lima / Tapia vs Galan / Chingotto | Score: 6-4, 7-6(4)')

    const pendingMatch = buildTournamentMatchSummary({
      matchCode: 'OPENCUP-R01-M02',
      tournamentName: 'Ametista Summer Open',
      stage: 'group-stage',
      discipline: 'padel',
      courtIdentifier: 'ARENA-C02-TURF',
      homeParticipant: 'Team A',
      awayParticipant: 'Team B',
      scoreline: null,
      status: 'scheduled',
    })
    expect(pendingMatch).toContain('Score: Pending')

    const whatsappUrl = buildSportsWhatsAppUrl('+55 (11) 98888-7777', bookingSummary)
    expect(whatsappUrl).toMatch(/^https:\/\/wa\.me\/5511988887777\?text=/)
    expect(decodeURIComponent(whatsappUrl)).toContain('SP-9042')
  })
})
