export type SportsSemanticTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger'

export type SportDiscipline =
  'tennis' | 'padel' | 'futsal' | 'basketball' | 'beach-tennis' | 'volleyball'

export type CourtSurfaceType = 'hard-court' | 'clay' | 'synthetic-turf' | 'wood-parquet' | 'sand'

export type CourtSlotStatus =
  'open' | 'booked' | 'tournament-reserved' | 'weather-hold' | 'maintenance'

export type TournamentStage = 'registration' | 'group-stage' | 'knockout' | 'finals' | 'completed'

export type MatchResultStatus = 'scheduled' | 'in-progress' | 'finished' | 'walkover' | 'postponed'

export interface CourtBookingAddOn {
  id: string
  name: string
  price: number
}

export interface CourtBookingSummary {
  reservationCode: string
  venueName: string
  courtIdentifier: string
  discipline: SportDiscipline
  surface: CourtSurfaceType
  matchDate: string
  timeSlot: string
  durationMinutes: number
  playerName: string
  hourlyRate: number
  addOns: readonly CourtBookingAddOn[]
  totalAmount: number
}

export interface CourtCheckInPayloadParams {
  reservationCode: string
  venueName: string
  courtIdentifier: string
  discipline: SportDiscipline
  matchDate: string
  timeSlot: string
  playerName: string
}

export interface TournamentMatchSummary {
  matchCode: string
  tournamentName: string
  stage: TournamentStage
  discipline: SportDiscipline
  courtIdentifier: string
  homeParticipant: string
  awayParticipant: string
  scoreline: string | null
  status: MatchResultStatus
}

export const sportDisciplineMeta: Record<
  SportDiscipline,
  { label: string; tone: SportsSemanticTone; playersPerSide: number }
> = {
  tennis: { label: 'Tennis', tone: 'success', playersPerSide: 1 },
  padel: { label: 'Padel', tone: 'primary', playersPerSide: 2 },
  futsal: { label: 'Futsal', tone: 'warning', playersPerSide: 5 },
  basketball: { label: 'Basketball', tone: 'danger', playersPerSide: 5 },
  'beach-tennis': { label: 'Beach Tennis', tone: 'primary', playersPerSide: 2 },
  volleyball: { label: 'Volleyball', tone: 'neutral', playersPerSide: 6 },
}

export const courtSurfaceMeta: Record<
  CourtSurfaceType,
  { label: string; code: string; tone: SportsSemanticTone; indoorPreferred: boolean }
> = {
  'hard-court': { label: 'Hard Court', code: 'HARD', tone: 'primary', indoorPreferred: false },
  clay: { label: 'Clay', code: 'CLAY', tone: 'warning', indoorPreferred: false },
  'synthetic-turf': {
    label: 'Synthetic Turf',
    code: 'TURF',
    tone: 'success',
    indoorPreferred: false,
  },
  'wood-parquet': { label: 'Wood Parquet', code: 'WOOD', tone: 'neutral', indoorPreferred: true },
  sand: { label: 'Sand', code: 'SAND', tone: 'warning', indoorPreferred: false },
}

export const courtSlotStatusMeta: Record<
  CourtSlotStatus,
  { label: string; tone: SportsSemanticTone; bookable: boolean }
> = {
  open: { label: 'Open', tone: 'success', bookable: true },
  booked: { label: 'Booked', tone: 'primary', bookable: false },
  'tournament-reserved': { label: 'Tournament Reserved', tone: 'warning', bookable: false },
  'weather-hold': { label: 'Weather Hold', tone: 'danger', bookable: false },
  maintenance: { label: 'Maintenance', tone: 'neutral', bookable: false },
}

export const tournamentStageMeta: Record<
  TournamentStage,
  { label: string; tone: SportsSemanticTone; order: number }
> = {
  registration: { label: 'Registration Open', tone: 'primary', order: 1 },
  'group-stage': { label: 'Group Stage', tone: 'neutral', order: 2 },
  knockout: { label: 'Knockout Rounds', tone: 'warning', order: 3 },
  finals: { label: 'Finals', tone: 'danger', order: 4 },
  completed: { label: 'Completed', tone: 'success', order: 5 },
}

export const matchResultStatusMeta: Record<
  MatchResultStatus,
  { label: string; tone: SportsSemanticTone }
> = {
  scheduled: { label: 'Scheduled', tone: 'neutral' },
  'in-progress': { label: 'In Progress', tone: 'primary' },
  finished: { label: 'Finished', tone: 'success' },
  walkover: { label: 'Walkover (W.O.)', tone: 'warning' },
  postponed: { label: 'Postponed', tone: 'danger' },
}

// Reuse a single Intl.NumberFormat instance to avoid repeated allocation in hot paths.
const sportsCurrencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

/** Formats a numeric court booking fee or tournament entry fee in Brazilian Real (BRL). */
export function formatSportsCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0
  return sportsCurrencyFormatter.format(safeAmount)
}

/** Formats a standardized court identifier from venue prefix, court number, and surface type. */
export function formatCourtIdentifier(
  venueCode: string,
  courtNumber: number | string,
  surface: CourtSurfaceType,
): string {
  const normalizedVenue = venueCode.replace(/[^a-zA-Z0-9]/g, '').toUpperCase() || 'VENUE'
  const courtDigits = String(courtNumber).replace(/\D/g, '')
  const normalizedCourt = courtDigits ? courtDigits.padStart(2, '0') : '01'
  const surfaceCode = courtSurfaceMeta[surface].code

  return `${normalizedVenue}-C${normalizedCourt}-${surfaceCode}`
}

/** Formats a standardized tournament match identifier from tournament prefix, round, and match index. */
export function formatTournamentMatchCode(
  tournamentPrefix: string,
  roundNumber: number,
  matchNumber: number,
): string {
  const normalizedPrefix = tournamentPrefix.replace(/[^a-zA-Z0-9]/g, '').toUpperCase() || 'TOUR'
  const safeRound = String(Math.max(1, Math.floor(roundNumber))).padStart(2, '0')
  const safeMatch = String(Math.max(1, Math.floor(matchNumber))).padStart(2, '0')

  return `${normalizedPrefix}-R${safeRound}-M${safeMatch}`
}

/** Calculates total court reservation cost from hourly rate, duration in minutes, and optional add-ons. */
export function calculateCourtBookingTotal(
  hourlyRate: number,
  durationMinutes: number,
  addOns: readonly CourtBookingAddOn[] = [],
): number {
  const safeRate = Math.max(0, hourlyRate)
  const safeMinutes = Math.max(0, durationMinutes)
  const courtTotal = (safeRate * safeMinutes) / 60
  const addOnsTotal = addOns.reduce((sum, item) => sum + Math.max(0, item.price), 0)

  return Number((courtTotal + addOnsTotal).toFixed(2))
}

/** Builds a structured JSON QR check-in payload for a sports court reservation. */
export function buildCourtCheckInPayload(params: CourtCheckInPayloadParams): string {
  return JSON.stringify({
    code: params.reservationCode.trim().toUpperCase(),
    venue: params.venueName,
    court: params.courtIdentifier,
    discipline: params.discipline,
    date: params.matchDate || 'TBD',
    slot: params.timeSlot,
    player: params.playerName,
  })
}

/** Builds a structured multi-line court reservation summary for sharing or confirmation. */
export function buildCourtBookingSummary(
  summary: Pick<
    CourtBookingSummary,
    | 'reservationCode'
    | 'venueName'
    | 'courtIdentifier'
    | 'discipline'
    | 'surface'
    | 'matchDate'
    | 'timeSlot'
    | 'durationMinutes'
    | 'playerName'
    | 'addOns'
    | 'totalAmount'
  >,
): string {
  const disciplineLabel = sportDisciplineMeta[summary.discipline].label
  const surfaceLabel = courtSurfaceMeta[summary.surface].label
  const addOnsText =
    summary.addOns.length > 0
      ? summary.addOns
          .map((item) => `- ${item.name}: ${formatSportsCurrency(item.price)}`)
          .join('\n')
      : '- No equipment add-ons'

  return [
    `Reservation: ${summary.reservationCode.trim().toUpperCase()}`,
    `Venue: ${summary.venueName} (${summary.courtIdentifier})`,
    `Sport: ${disciplineLabel} | Surface: ${surfaceLabel}`,
    `Player: ${summary.playerName}`,
    `Schedule: ${summary.matchDate || 'TBD'} at ${summary.timeSlot} (${summary.durationMinutes} min)`,
    `Add-ons:\n${addOnsText}`,
    `Total Fee: ${formatSportsCurrency(summary.totalAmount)}`,
  ].join('\n')
}

/** Builds a structured tournament match status summary block for brackets and scoreboards. */
export function buildTournamentMatchSummary(match: TournamentMatchSummary): string {
  const stageLabel = tournamentStageMeta[match.stage].label
  const disciplineLabel = sportDisciplineMeta[match.discipline].label
  const statusLabel = matchResultStatusMeta[match.status].label
  const scoreDisplay = match.scoreline ? match.scoreline : 'Pending'

  return [
    `[${match.matchCode}] ${match.tournamentName} - ${stageLabel}`,
    `${disciplineLabel} (${match.courtIdentifier}) | Status: ${statusLabel}`,
    `${match.homeParticipant} vs ${match.awayParticipant} | Score: ${scoreDisplay}`,
  ].join('\n')
}

/** Builds a WhatsApp deep link with a pre-filled sports venue booking or match update message. */
export function buildSportsWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export const SportsDomain = {
  sportDisciplineMeta,
  courtSurfaceMeta,
  courtSlotStatusMeta,
  tournamentStageMeta,
  matchResultStatusMeta,
  formatSportsCurrency,
  formatCourtIdentifier,
  formatTournamentMatchCode,
  calculateCourtBookingTotal,
  buildCourtCheckInPayload,
  buildCourtBookingSummary,
  buildTournamentMatchSummary,
  buildSportsWhatsAppUrl,
} as const
