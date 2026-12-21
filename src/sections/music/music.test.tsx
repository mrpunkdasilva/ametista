import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  buildMusicContactUrl,
  buildReleaseSummaryText,
  buildStudioBookingPayload,
  buildStudioQuoteMessage,
  calculateStudioSessionTotal,
  formatIsrcCode,
  formatTrackDuration,
  MusicDomain,
  validateRoyaltySplits,
} from '../../domains/music'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  ReleaseDistributionPipeline,
  RoyaltySplitCalculator,
  StudioBookingPlanner,
  type MusicReleaseItem,
  type RoyaltySplitItem,
  type StudioBookingRecord,
  type StudioRoomOption,
} from './index'

const studioRooms: StudioRoomOption[] = [
  {
    id: 'room-a',
    name: 'Studio A — Neve Room',
    roomType: 'recording',
    hourlyRate: 140,
    engineerFee: 95,
    capacityLabel: 'Up to 8 musicians',
    consoleSpec: '32-channel analog console',
    highlights: ['Grand piano', 'Drum booth'],
    availableSlots: ['09:00', '13:00', '18:00'],
  },
  {
    id: 'room-b',
    name: 'Mix Suite B',
    roomType: 'mixing',
    hourlyRate: 120,
    engineerFee: 75,
    capacityLabel: 'Up to 4 producers',
    consoleSpec: '7.1.4 Dolby Atmos monitoring',
    availableSlots: ['10:00', '14:30'],
  },
]

const initialBookings: StudioBookingRecord[] = [
  {
    id: 'bk-1',
    bookingCode: 'STU-MIX-009',
    studioName: 'Ametista Sound Lab — Mix Suite B',
    roomType: 'mixing',
    status: 'requested',
    artistName: 'Vortex Electronic',
    sessionDate: '2026-12-21',
    timeSlot: '14:30',
    durationHours: 4,
    engineerIncluded: true,
    totalAmount: 555,
  },
]

const sampleReleases: MusicReleaseItem[] = [
  {
    id: 'rel-1',
    releaseTitle: 'Neon Skyline',
    artistName: 'Clara Azevedo',
    format: 'ep',
    status: 'submitted',
    isrc: 'BRAMT2600101',
    releaseDate: '2026-12-30',
    trackCount: 4,
    totalDurationSeconds: 912,
    upc: '7898654321098',
    primaryGenre: 'Synthwave',
    distributors: ['Spotify', 'Apple Music'],
    tracks: [
      { id: 't-1', title: 'Neon Skyline', isrc: 'BRAMT2600101', durationSeconds: 224, bpm: 118 },
      { id: 't-2', title: 'Midnight Expressway', isrc: 'BRAMT2600102', durationSeconds: 241 },
      { id: 't-3', title: 'Glass Horizon', isrc: 'BRAMT2600103', durationSeconds: 215 },
      { id: 't-4', title: 'Afterglow', isrc: 'BRAMT2600104', durationSeconds: 232 },
    ],
  },
  {
    id: 'rel-2',
    releaseTitle: 'Solar Pulse',
    artistName: 'Vortex Electronic',
    format: 'single',
    status: 'live',
    isrc: 'BRAMT2600301',
    releaseDate: '2026-11-10',
    trackCount: 1,
    totalDurationSeconds: 246,
    tracks: [{ id: 't-5', title: 'Solar Pulse', isrc: 'BRAMT2600301', durationSeconds: 246 }],
  },
]

const sampleParticipants: RoyaltySplitItem[] = [
  { id: 'p-1', name: 'Clara Azevedo', role: 'composer', sharePercent: 50 },
  { id: 'p-2', name: 'Rafael Moura', role: 'producer', sharePercent: 30 },
  { id: 'p-3', name: 'Opala Publishing', role: 'publisher', sharePercent: 20 },
]

describe('Music Domain & Sections', () => {
  it('exposes music domain formatters, calculators, and payload builders', () => {
    expect(MusicDomain.id).toBe('music')
    expect(formatIsrcCode('bramt2600101')).toBe('BR-AMT-26-00101')
    expect(formatTrackDuration(245)).toBe('04:05')
    expect(formatTrackDuration(3665)).toBe('1:01:05')
    expect(calculateStudioSessionTotal(4, 140, 95)).toBe(655)
    expect(
      validateRoyaltySplits([
        { name: 'A', role: 'composer', sharePercent: 60 },
        { name: 'B', role: 'producer', sharePercent: 40 },
      ]),
    ).toEqual({ valid: true, totalPercent: 100 })

    const payload = JSON.parse(
      buildStudioBookingPayload({
        bookingCode: 'stu-01',
        studioName: 'Ametista Sound Lab',
        roomType: 'recording',
        status: 'confirmed',
        artistName: 'Clara Azevedo',
        sessionDate: '2026-12-22',
        durationHours: 4,
        engineerIncluded: true,
      }),
    )
    expect(payload).toMatchObject({
      code: 'STU-01',
      roomLabel: 'Recording Room',
      status: 'confirmed',
    })

    const releaseText = buildReleaseSummaryText({
      releaseTitle: 'Neon Skyline',
      artistName: 'Clara Azevedo',
      format: 'ep',
      status: 'submitted',
      isrc: 'BRAMT2600101',
      releaseDate: '2026-12-30',
      trackCount: 4,
      totalDurationSeconds: 912,
    })
    expect(releaseText).toContain('BR-AMT-26-00101')
    expect(releaseText).toContain('15:12')

    const quote = buildStudioQuoteMessage({
      studioName: 'Ametista Sound Lab',
      roomType: 'mixing',
      sessionDate: '2026-12-22',
      durationHours: 4,
      hourlyRate: 120,
      engineerFee: 75,
      totalAmount: 555,
    })
    expect(quote).toContain('$555.00')
    expect(buildMusicContactUrl('+55 (11) 99999-0000', quote)).toContain(
      'https://wa.me/5511999990000?text=',
    )
  })

  it('filters studio rooms, validates artist input, books a session, and updates queue status', async () => {
    const user = userEvent.setup()
    const onBookSession = vi.fn()
    const onBookingStatusChange = vi.fn()

    const { container } = render(
      <StudioBookingPlanner
        studioName="Ametista Sound Lab"
        rooms={studioRooms}
        initialBookings={initialBookings}
        whatsappPhone="5511999990000"
        onBookSession={onBookSession}
        onBookingStatusChange={onBookingStatusChange}
      />,
    )

    // Filter to Mixing Suite
    await user.click(screen.getByRole('button', { name: 'Mixing Suite' }))
    expect(screen.queryByText('Studio A — Neve Room')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Mix Suite B' })).toBeInTheDocument()

    // Reset filter and verify Studio A is visible and selectable
    await user.click(screen.getByRole('button', { name: 'All rooms' }))
    expect(screen.getByRole('heading', { name: 'Studio A — Neve Room' })).toBeInTheDocument()

    // Trigger required validation error
    await user.click(screen.getByRole('button', { name: 'Confirm studio session' }))
    expect(
      screen.getByText('Enter the artist or project name before confirming.'),
    ).toBeInTheDocument()

    // Configure valid session: 6 hours, no engineer (6 * 140 = $840.00)
    await user.type(screen.getByLabelText(/Artist or project name/i), 'Luna & The Echoes')
    await user.click(screen.getByRole('button', { name: '6 h' }))
    await user.click(screen.getByRole('switch', { name: /Include house sound engineer/i }))
    expect(screen.getByText('$840.00')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '18:00' }))
    await user.click(screen.getByRole('button', { name: 'Confirm studio session' }))

    expect(onBookSession).toHaveBeenCalledWith(
      expect.objectContaining({
        booking: expect.objectContaining({
          artistName: 'Luna & The Echoes',
          durationHours: 6,
          engineerIncluded: false,
          timeSlot: '18:00',
          totalAmount: 840,
        }),
        contactUrl: expect.stringContaining('https://wa.me/5511999990000?text='),
      }),
    )
    expect(screen.getByText(/Session STU-REC-102 confirmed/i)).toBeInTheDocument()

    // Advance queued booking status
    await user.click(screen.getByRole('button', { name: 'Confirm session' }))
    expect(onBookingStatusChange).toHaveBeenCalledWith('bk-1', 'confirmed')

    await expectNoA11yViolations(container)
  })

  it('filters releases, advances DSP distribution stages, and adds tracks with ISRC formatting', async () => {
    const user = userEvent.setup()
    const onAdvanceStage = vi.fn()
    const onAddTrack = vi.fn()

    const { container } = render(
      <ReleaseDistributionPipeline
        releases={sampleReleases}
        onAdvanceStage={onAdvanceStage}
        onAddTrack={onAddTrack}
      />,
    )

    expect(screen.getByText('BR-AMT-26-00101')).toBeInTheDocument()
    expect(screen.getByText('19:18')).toBeInTheDocument()

    // Advance Neon Skyline from Submitted to DSPs -> Scheduled
    await user.click(screen.getByRole('button', { name: /Advance to Scheduled/i }))
    expect(onAdvanceStage).toHaveBeenCalledWith('rel-1', 'scheduled')
    expect(screen.getByText('"Neon Skyline" moved to Scheduled.')).toBeInTheDocument()

    // Open Tracklist tab and add a new track
    await user.click(screen.getByRole('tab', { name: 'Tracklist (4)' }))
    await user.type(screen.getByLabelText('Track title'), 'City Lights (Reprise)')
    await user.type(screen.getByLabelText('12-char ISRC'), 'BRAMT2600105')
    await user.click(screen.getByRole('button', { name: 'Add track to release' }))

    expect(onAddTrack).toHaveBeenCalledWith(
      'rel-1',
      expect.objectContaining({
        title: 'City Lights (Reprise)',
        isrc: 'BRAMT2600105',
      }),
    )
    expect(screen.getByText('ISRC: BR-AMT-26-00105')).toBeInTheDocument()

    // Open DSP Metadata tab
    await user.click(screen.getByRole('tab', { name: 'DSP Metadata' }))
    expect(screen.getByText(/7898654321098/)).toBeInTheDocument()

    // Search catalog
    await user.type(screen.getByLabelText('Search catalog'), 'Solar Pulse')
    expect(screen.queryByRole('heading', { name: 'Neon Skyline' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('heading', { name: 'Solar Pulse' }).length).toBeGreaterThan(0)

    await expectNoA11yViolations(container)
  })

  it('validates royalty splits, supports steppers and auto-balance, and adds collaborators', async () => {
    const user = userEvent.setup()
    const onSaveSplits = vi.fn()

    const { container } = render(
      <RoyaltySplitCalculator
        releaseTitle="Neon Skyline"
        initialParticipants={sampleParticipants}
        defaultPoolAmount={10000}
        onSaveSplits={onSaveSplits}
      />,
    )

    expect(screen.getByText('Balanced (100%)')).toBeInTheDocument()
    expect(screen.getByText('Est. payout: $5,000.00')).toBeInTheDocument()

    // Decrease Clara's share by 5% -> total 95%, confirm disabled
    await user.click(screen.getByRole('button', { name: 'Decrease share for Clara Azevedo by 5%' }))
    expect(screen.getByText('Allocate 5% more to reach 100%.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirm royalty splits' })).toBeDisabled()

    // Auto-balance to 100%
    await user.click(screen.getByRole('button', { name: 'Auto-balance to 100%' }))
    expect(screen.getByText('Balanced (100%)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirm royalty splits' })).toBeEnabled()

    // Confirm splits
    await user.click(screen.getByRole('button', { name: 'Confirm royalty splits' }))
    expect(onSaveSplits).toHaveBeenCalledWith(
      expect.objectContaining({
        releaseTitle: 'Neon Skyline',
        totalPercent: 100,
        valid: true,
      }),
    )

    // Add a 4th collaborator and apply Even split
    await user.type(screen.getByLabelText('Collaborator name'), 'Studio Mastering Lab')
    await user.click(screen.getByRole('button', { name: 'Add collaborator' }))
    await user.click(screen.getByRole('button', { name: 'Even split' }))
    expect(screen.getByText('Balanced (100%)')).toBeInTheDocument()
    expect(screen.getByText('Studio Mastering Lab')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
