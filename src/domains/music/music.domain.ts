export type StudioRoomType = 'recording' | 'mixing' | 'mastering' | 'rehearsal' | 'podcast'

export type StudioBookingStatus =
  'requested' | 'confirmed' | 'in-session' | 'completed' | 'cancelled'

export type ReleaseFormat = 'single' | 'ep' | 'album' | 'live-session'

export type ReleaseDistributionStatus =
  'draft' | 'mastering' | 'submitted' | 'scheduled' | 'live' | 'takedown'

export type MusicRightsRole = 'composer' | 'lyricist' | 'producer' | 'performer' | 'publisher'

export interface RoyaltySplitParticipant {
  name: string
  role: MusicRightsRole
  sharePercent: number
}

export interface StudioBookingPayloadInput {
  bookingCode: string
  studioName: string
  roomType: StudioRoomType
  status: StudioBookingStatus
  artistName: string
  sessionDate: string
  durationHours: number
  engineerIncluded: boolean
}

export interface ReleaseSummaryInput {
  releaseTitle: string
  artistName: string
  format: ReleaseFormat
  status: ReleaseDistributionStatus
  isrc: string
  releaseDate: string
  trackCount: number
  totalDurationSeconds: number
}

export interface StudioQuoteSummary {
  studioName: string
  roomType: StudioRoomType
  sessionDate: string
  durationHours: number
  hourlyRate: number
  engineerFee: number
  totalAmount: number
}

export const studioRoomTypeMeta: Record<
  StudioRoomType,
  { label: string; description: string; tone: 'primary' | 'success' | 'warning' | 'neutral' }
> = {
  recording: {
    label: 'Recording Room',
    description: 'Acoustically isolated tracking booth with multitrack console',
    tone: 'primary',
  },
  mixing: {
    label: 'Mixing Suite',
    description: 'Calibrated nearfield and midfield monitoring environment',
    tone: 'success',
  },
  mastering: {
    label: 'Mastering Lab',
    description: 'Reference-grade converters, analog chain, and loudness metering',
    tone: 'warning',
  },
  rehearsal: {
    label: 'Rehearsal Stage',
    description: 'Backline amplification, drum kit, and stage monitoring',
    tone: 'neutral',
  },
  podcast: {
    label: 'Podcast & Voiceover',
    description: 'Broadcast microphones and multi-camera capture setup',
    tone: 'neutral',
  },
}

export const studioBookingStatusMeta: Record<
  StudioBookingStatus,
  { label: string; tone: 'neutral' | 'primary' | 'warning' | 'success' | 'danger' }
> = {
  requested: { label: 'Requested', tone: 'warning' },
  confirmed: { label: 'Confirmed', tone: 'primary' },
  'in-session': { label: 'In Session', tone: 'success' },
  completed: { label: 'Completed', tone: 'neutral' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
}

export const releaseFormatMeta: Record<
  ReleaseFormat,
  {
    label: string
    minTracks: number
    maxTracks: number | null
    tone: 'neutral' | 'primary' | 'success' | 'warning'
  }
> = {
  single: { label: 'Single', minTracks: 1, maxTracks: 3, tone: 'primary' },
  ep: { label: 'EP', minTracks: 4, maxTracks: 6, tone: 'warning' },
  album: { label: 'Album (LP)', minTracks: 7, maxTracks: null, tone: 'success' },
  'live-session': { label: 'Live Session', minTracks: 1, maxTracks: null, tone: 'neutral' },
}

export const releaseStatusMeta: Record<
  ReleaseDistributionStatus,
  { label: string; tone: 'neutral' | 'warning' | 'primary' | 'success' | 'danger' }
> = {
  draft: { label: 'Draft', tone: 'neutral' },
  mastering: { label: 'In Mastering', tone: 'warning' },
  submitted: { label: 'Submitted to DSPs', tone: 'primary' },
  scheduled: { label: 'Scheduled', tone: 'primary' },
  live: { label: 'Live', tone: 'success' },
  takedown: { label: 'Taken Down', tone: 'danger' },
}

/** Formats a numeric studio booking fee or royalty amount using currency formatting. */
export function formatMusicCurrency(amount: number, locale = 'en-US', currency = 'USD'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount)
}

/** Formats a 12-character ISRC string into canonical CC-XXX-YY-NNNNN notation. */
export function formatIsrcCode(raw: string): string {
  const normalized = raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  if (normalized.length !== 12) {
    return raw.trim().toUpperCase()
  }
  return `${normalized.slice(0, 2)}-${normalized.slice(2, 5)}-${normalized.slice(5, 7)}-${normalized.slice(7, 12)}`
}

/** Formats a track or release duration in seconds into MM:SS or H:MM:SS display notation. */
export function formatTrackDuration(totalSeconds: number): string {
  const safeSeconds = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0
  const hours = Math.floor(safeSeconds / 3600)
  const minutes = Math.floor((safeSeconds % 3600) / 60)
  const seconds = safeSeconds % 60

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

/** Calculates the total studio session fee from booked hours, hourly rate, and engineer fee. */
export function calculateStudioSessionTotal(
  durationHours: number,
  hourlyRate: number,
  engineerFee = 0,
): number {
  const safeHours = Number.isFinite(durationHours) ? Math.max(0, durationHours) : 0
  const safeRate = Number.isFinite(hourlyRate) ? Math.max(0, hourlyRate) : 0
  const safeEngineerFee = Number.isFinite(engineerFee) ? Math.max(0, engineerFee) : 0
  return Number((safeHours * safeRate + safeEngineerFee).toFixed(2))
}

/** Validates that royalty split shares are non-negative and sum to 100%. */
export function validateRoyaltySplits(participants: readonly RoyaltySplitParticipant[]): {
  valid: boolean
  totalPercent: number
} {
  if (participants.length === 0) {
    return { valid: false, totalPercent: 0 }
  }

  let hasInvalidShare = false
  let total = 0

  for (const participant of participants) {
    if (!Number.isFinite(participant.sharePercent) || participant.sharePercent < 0) {
      hasInvalidShare = true
    } else {
      total += participant.sharePercent
    }
  }

  const totalPercent = Number(total.toFixed(2))
  const valid = !hasInvalidShare && Math.abs(totalPercent - 100) <= 0.01
  return { valid, totalPercent }
}

/** Builds a structured JSON payload for studio session check-in and scheduling sync. */
export function buildStudioBookingPayload(params: StudioBookingPayloadInput): string {
  return JSON.stringify({
    code: params.bookingCode.trim().toUpperCase(),
    studio: params.studioName,
    roomType: params.roomType,
    roomLabel: studioRoomTypeMeta[params.roomType].label,
    status: params.status,
    artist: params.artistName,
    date: params.sessionDate,
    durationHours: params.durationHours,
    engineerIncluded: params.engineerIncluded,
  })
}

/** Builds a readable multi-line distribution summary for an upcoming or live music release. */
export function buildReleaseSummaryText(summary: ReleaseSummaryInput): string {
  const formatLabel = releaseFormatMeta[summary.format].label
  const statusLabel = releaseStatusMeta[summary.status].label
  const formattedIsrc = formatIsrcCode(summary.isrc)
  const formattedRuntime = formatTrackDuration(summary.totalDurationSeconds)

  return [
    `Release: ${summary.releaseTitle} — ${summary.artistName}`,
    `Format: ${formatLabel} (${summary.trackCount} tracks, ${formattedRuntime})`,
    `Status: ${statusLabel}`,
    `ISRC: ${formattedIsrc}`,
    `Release date: ${summary.releaseDate || 'TBD'}`,
  ].join('\n')
}

/** Builds a formatted studio booking quote summary message. */
export function buildStudioQuoteMessage(summary: StudioQuoteSummary): string {
  const roomLabel = studioRoomTypeMeta[summary.roomType].label
  const engineerLine =
    summary.engineerFee > 0
      ? `Sound engineer: ${formatMusicCurrency(summary.engineerFee)}`
      : 'Sound engineer: Self-operated'

  return [
    `Hello, ${summary.studioName}! Studio booking summary:`,
    `Room: ${roomLabel}`,
    `Date: ${summary.sessionDate || 'TBD'}`,
    `Duration: ${summary.durationHours} h (${formatMusicCurrency(summary.hourlyRate)}/h)`,
    engineerLine,
    `Estimated total: ${formatMusicCurrency(summary.totalAmount)}`,
  ].join('\n')
}

/** Builds a sanitized WhatsApp deep link with pre-filled studio booking inquiry text. */
export function buildMusicContactUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export const MusicDomain = {
  id: 'music',
  name: 'Music Studios, Booking & Releases',
  studioRoomTypeMeta,
  studioBookingStatusMeta,
  releaseFormatMeta,
  releaseStatusMeta,
  formatMusicCurrency,
  formatIsrcCode,
  formatTrackDuration,
  calculateStudioSessionTotal,
  validateRoyaltySplits,
  buildStudioBookingPayload,
  buildReleaseSummaryText,
  buildStudioQuoteMessage,
  buildMusicContactUrl,
} as const
