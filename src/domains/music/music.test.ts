import { describe, expect, it } from 'vitest'
import {
  buildMusicContactUrl,
  buildReleaseSummaryText,
  buildStudioBookingPayload,
  buildStudioQuoteMessage,
  calculateStudioSessionTotal,
  formatIsrcCode,
  formatMusicCurrency,
  formatTrackDuration,
  MusicDomain,
  releaseFormatMeta,
  releaseStatusMeta,
  studioBookingStatusMeta,
  studioRoomTypeMeta,
  validateRoyaltySplits,
} from './index'

describe('MusicDomain', () => {
  it('exposes studio, booking, and release metadata with semantic tones', () => {
    expect(MusicDomain.id).toBe('music')
    expect(studioRoomTypeMeta.recording.tone).toBe('primary')
    expect(studioRoomTypeMeta.mastering.label).toBe('Mastering Lab')
    expect(studioBookingStatusMeta['in-session'].tone).toBe('success')
    expect(studioBookingStatusMeta.cancelled.tone).toBe('danger')
    expect(releaseFormatMeta.ep.minTracks).toBe(4)
    expect(releaseStatusMeta.live.tone).toBe('success')
    expect(releaseStatusMeta.takedown.tone).toBe('danger')
  })

  it('formats currency, ISRC identifiers, and track durations', () => {
    expect(formatMusicCurrency(240)).toBe('$240.00')
    expect(formatIsrcCode('brop12600042')).toBe('BR-OP1-26-00042')
    expect(formatIsrcCode('invalid')).toBe('INVALID')
    expect(formatTrackDuration(215)).toBe('03:35')
    expect(formatTrackDuration(3665)).toBe('1:01:05')
    expect(formatTrackDuration(-10)).toBe('00:00')
  })

  it('calculates studio session totals and validates royalty splits', () => {
    expect(calculateStudioSessionTotal(4, 120, 90)).toBe(570)
    expect(calculateStudioSessionTotal(2.5, 100)).toBe(250)

    expect(
      validateRoyaltySplits([
        { name: 'Ana Silva', role: 'composer', sharePercent: 50 },
        { name: 'Lucas Costa', role: 'producer', sharePercent: 50 },
      ]),
    ).toEqual({ valid: true, totalPercent: 100 })

    expect(
      validateRoyaltySplits([
        { name: 'Ana Silva', role: 'composer', sharePercent: 70 },
        { name: 'Lucas Costa', role: 'producer', sharePercent: 20 },
      ]),
    ).toEqual({ valid: false, totalPercent: 90 })
  })

  it('builds structured studio payloads, release summaries, and contact links', () => {
    const payload = JSON.parse(
      buildStudioBookingPayload({
        bookingCode: 'stu-2026-09',
        studioName: 'Opala Sound Lab',
        roomType: 'mixing',
        status: 'confirmed',
        artistName: 'Marina Luz',
        sessionDate: '2026-12-28',
        durationHours: 6,
        engineerIncluded: true,
      }),
    )
    expect(payload).toEqual({
      code: 'STU-2026-09',
      studio: 'Opala Sound Lab',
      roomType: 'mixing',
      roomLabel: 'Mixing Suite',
      status: 'confirmed',
      artist: 'Marina Luz',
      date: '2026-12-28',
      durationHours: 6,
      engineerIncluded: true,
    })

    const releaseSummary = buildReleaseSummaryText({
      releaseTitle: 'Midnight Echoes',
      artistName: 'Marina Luz',
      format: 'ep',
      status: 'scheduled',
      isrc: 'usop12600123',
      releaseDate: '2027-01-15',
      trackCount: 5,
      totalDurationSeconds: 1142,
    })
    expect(releaseSummary).toContain('Release: Midnight Echoes — Marina Luz')
    expect(releaseSummary).toContain('Format: EP (5 tracks, 19:02)')
    expect(releaseSummary).toContain('ISRC: US-OP1-26-00123')

    const quoteMessage = buildStudioQuoteMessage({
      studioName: 'Opala Sound Lab',
      roomType: 'recording',
      sessionDate: '2026-12-29',
      durationHours: 4,
      hourlyRate: 150,
      engineerFee: 100,
      totalAmount: 700,
    })
    expect(quoteMessage).toContain('Room: Recording Room')
    expect(quoteMessage).toContain('Estimated total: $700.00')

    expect(buildMusicContactUrl('+1 (415) 555-0199', 'Studio inquiry')).toBe(
      'https://wa.me/14155550199?text=Studio%20inquiry',
    )
  })
})
