export type TravelSemanticTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger'

export type TravelCurrency = 'USD' | 'BRL' | 'EUR' | 'GBP'

export type FlightCabinClass = 'economy' | 'premium-economy' | 'business' | 'first'

export type FlightStatus =
  'scheduled' | 'boarding' | 'departed' | 'delayed' | 'cancelled' | 'landed'

export type TravelBookingStatus = 'pending' | 'confirmed' | 'checked-in' | 'cancelled'

export type ItineraryStopCategory = 'flight' | 'lodging' | 'transfer' | 'activity'

export type BaggageAllowanceTier = 'personal-item' | 'carry-on' | 'checked-bag'

export interface FlightSegment {
  flightNumber: string
  airlineCode: string
  originIata: string
  destinationIata: string
  departureIso: string
  arrivalIso: string
  durationMinutes: number
  cabinClass: FlightCabinClass
  status: FlightStatus
  terminal: string | null
  gate: string | null
}

export interface ItineraryStop {
  id: string
  dayNumber: number
  category: ItineraryStopCategory
  title: string
  location: string
  startTime: string
  confirmationCode: string | null
  estimatedCost: number
}

export interface TravelReservation {
  pnrCode: string
  passengerName: string
  tripTitle: string
  bookingStatus: TravelBookingStatus
  currency: TravelCurrency
  segments: readonly FlightSegment[]
  itineraryStops: readonly ItineraryStop[]
  baggageTier: BaggageAllowanceTier
}

export interface BoardingPassPayload {
  pnrCode: string
  passengerName: string
  flightNumber: string
  route: string
  cabinClass: FlightCabinClass
  cabinLabel: string
  seat: string
  boardingGroup: string
  terminal: string
  gate: string
}

export interface TravelItinerarySummary {
  pnrCode: string
  tripTitle: string
  passengerName: string
  bookingStatus: TravelBookingStatus
  statusLabel: string
  routeSummary: string
  totalFlightMinutes: number
  formattedFlightDuration: string
  stopCount: number
  totalEstimatedCost: number
  formattedTotalCost: string
  summaryText: string
}

export const flightCabinClassMeta: Record<
  FlightCabinClass,
  { label: string; shortCode: string; tone: TravelSemanticTone; description: string }
> = {
  economy: {
    label: 'Economy',
    shortCode: 'Y',
    tone: 'neutral',
    description: 'Standard main cabin seating with personal item allowance',
  },
  'premium-economy': {
    label: 'Premium Economy',
    shortCode: 'W',
    tone: 'primary',
    description: 'Extra legroom, priority boarding, and enhanced meal service',
  },
  business: {
    label: 'Business Class',
    shortCode: 'J',
    tone: 'warning',
    description: 'Lie-flat seating, lounge access, and priority baggage handling',
  },
  first: {
    label: 'First Class',
    shortCode: 'F',
    tone: 'success',
    description: 'Private suite cabin, chauffeur transfer, and dedicated concierge',
  },
}

export const flightStatusMeta: Record<
  FlightStatus,
  { label: string; tone: TravelSemanticTone; description: string; isActionable: boolean }
> = {
  scheduled: {
    label: 'Scheduled',
    tone: 'neutral',
    description: 'Flight is on schedule for planned departure',
    isActionable: false,
  },
  boarding: {
    label: 'Boarding Now',
    tone: 'primary',
    description: 'Gate is open and passengers are actively boarding',
    isActionable: true,
  },
  departed: {
    label: 'In Flight',
    tone: 'primary',
    description: 'Aircraft has departed and is en route to destination',
    isActionable: false,
  },
  delayed: {
    label: 'Delayed',
    tone: 'warning',
    description: 'Departure time has shifted; review updated gate estimates',
    isActionable: true,
  },
  cancelled: {
    label: 'Cancelled',
    tone: 'danger',
    description: 'Flight will not operate; rebooking assistance is required',
    isActionable: true,
  },
  landed: {
    label: 'Landed',
    tone: 'success',
    description: 'Aircraft has arrived at the destination airport',
    isActionable: false,
  },
}

export const travelBookingStatusMeta: Record<
  TravelBookingStatus,
  { label: string; tone: TravelSemanticTone; description: string }
> = {
  pending: {
    label: 'Pending Payment',
    tone: 'warning',
    description: 'Reservation is held awaiting ticket issuance',
  },
  confirmed: {
    label: 'Confirmed',
    tone: 'primary',
    description: 'Tickets are issued and itinerary is active',
  },
  'checked-in': {
    label: 'Checked In',
    tone: 'success',
    description: 'Boarding pass issued and seat assignment locked',
  },
  cancelled: {
    label: 'Cancelled',
    tone: 'danger',
    description: 'Booking was voided or refunded',
  },
}

export const itineraryStopCategoryMeta: Record<
  ItineraryStopCategory,
  { label: string; tone: TravelSemanticTone; description: string }
> = {
  flight: {
    label: 'Flight',
    tone: 'primary',
    description: 'Commercial air segment between airport terminals',
  },
  lodging: {
    label: 'Lodging',
    tone: 'success',
    description: 'Hotel, resort, or short-term stay check-in',
  },
  transfer: {
    label: 'Ground Transfer',
    tone: 'neutral',
    description: 'Airport shuttle, rail connection, or private car pickup',
  },
  activity: {
    label: 'Activity & Tour',
    tone: 'warning',
    description: 'Guided excursion, museum entry, or dining reservation',
  },
}

export const baggageAllowanceMeta: Record<
  BaggageAllowanceTier,
  { label: string; maxWeightKg: number; tone: TravelSemanticTone }
> = {
  'personal-item': {
    label: 'Personal Item Only',
    maxWeightKg: 5,
    tone: 'neutral',
  },
  'carry-on': {
    label: 'Carry-On Included',
    maxWeightKg: 10,
    tone: 'primary',
  },
  'checked-bag': {
    label: 'Checked Bag Included',
    maxWeightKg: 23,
    tone: 'success',
  },
}

/** Formats a numeric travel fare or itinerary amount using locale-aware currency formatting. */
export function formatTravelCurrency(
  amount: number,
  currency: TravelCurrency = 'USD',
  locale = 'en-US',
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(safeAmount)
}

/** Normalizes a booking locator (PNR) to a 6-character uppercase alphanumeric code. */
export function formatPnrCode(raw: string): string {
  return raw
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 6)
}

/** Normalizes an airport code into a 3-letter uppercase IATA identifier. */
export function formatIataCode(raw: string): string {
  return raw
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase()
    .slice(0, 3)
}

/** Formats an airline code and numeric flight designator as a clean flight identifier. */
export function formatFlightNumber(airlineCode: string, flightDigits: string | number): string {
  const carrier = airlineCode
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 3)
  const digits = String(flightDigits).replace(/\D/g, '')
  if (!carrier) return digits
  if (!digits) return carrier
  return `${carrier} ${digits}`
}

/** Formats a flight duration in minutes into a concise human-readable string (e.g. "2h 25m"). */
export function formatFlightDuration(minutes: number): string {
  const safeMinutes = Math.max(0, Math.round(Number.isFinite(minutes) ? minutes : 0))
  if (safeMinutes < 60) {
    return `${safeMinutes}m`
  }
  const hours = Math.floor(safeMinutes / 60)
  const remainingMinutes = safeMinutes % 60
  return remainingMinutes === 0 ? `${hours}h` : `${hours}h ${remainingMinutes}m`
}

/** Builds a structured JSON boarding pass payload for mobile wallet or QR check-in. */
export function buildBoardingPassPayload(params: {
  pnrCode: string
  passengerName: string
  segment: FlightSegment
  seat: string
  boardingGroup?: string
}): string {
  const origin = formatIataCode(params.segment.originIata)
  const destination = formatIataCode(params.segment.destinationIata)
  const cabinMeta = flightCabinClassMeta[params.segment.cabinClass]

  const payload: BoardingPassPayload = {
    pnrCode: formatPnrCode(params.pnrCode),
    passengerName: params.passengerName.trim(),
    flightNumber: params.segment.flightNumber.trim().toUpperCase(),
    route: `${origin} -> ${destination}`,
    cabinClass: params.segment.cabinClass,
    cabinLabel: cabinMeta.label,
    seat: params.seat.trim().toUpperCase(),
    boardingGroup: (params.boardingGroup ?? 'General').trim(),
    terminal: params.segment.terminal ?? 'TBD',
    gate: params.segment.gate ?? 'TBD',
  }

  return JSON.stringify(payload)
}

/** Builds a connected route label from ordered flight segments (e.g. "GRU -> MIA -> JFK"). */
export function buildRouteSummary(segments: readonly FlightSegment[]): string {
  if (segments.length === 0) {
    return 'No flights scheduled'
  }
  const codes: string[] = [formatIataCode(segments[0].originIata)]
  for (const segment of segments) {
    codes.push(formatIataCode(segment.destinationIata))
  }
  return codes.join(' -> ')
}

/** Aggregates a full travel reservation into totals, formatted durations, and a structured summary. */
export function buildTravelItinerarySummary(
  reservation: TravelReservation,
): TravelItinerarySummary {
  const pnrCode = formatPnrCode(reservation.pnrCode)
  const statusMeta = travelBookingStatusMeta[reservation.bookingStatus]
  const routeSummary = buildRouteSummary(reservation.segments)

  let totalFlightMinutes = 0
  for (const segment of reservation.segments) {
    totalFlightMinutes += Math.max(0, segment.durationMinutes)
  }

  let totalEstimatedCost = 0
  for (const stop of reservation.itineraryStops) {
    totalEstimatedCost += Math.max(0, stop.estimatedCost)
  }

  const formattedFlightDuration = formatFlightDuration(totalFlightMinutes)
  const formattedTotalCost = formatTravelCurrency(totalEstimatedCost, reservation.currency)
  const stopCount = reservation.itineraryStops.length

  const summaryText = [
    `Trip: ${reservation.tripTitle}`,
    `PNR: ${pnrCode || 'PENDING'} (${statusMeta.label})`,
    `Traveler: ${reservation.passengerName}`,
    `Route: ${routeSummary} (${formattedFlightDuration})`,
    `Stops: ${stopCount} planned`,
    `Estimated Total: ${formattedTotalCost}`,
  ].join('\n')

  return {
    pnrCode,
    tripTitle: reservation.tripTitle,
    passengerName: reservation.passengerName,
    bookingStatus: reservation.bookingStatus,
    statusLabel: statusMeta.label,
    routeSummary,
    totalFlightMinutes,
    formattedFlightDuration,
    stopCount,
    totalEstimatedCost,
    formattedTotalCost,
    summaryText,
  }
}

export const TravelDomain = {
  flightCabinClassMeta,
  flightStatusMeta,
  travelBookingStatusMeta,
  itineraryStopCategoryMeta,
  baggageAllowanceMeta,
  formatTravelCurrency,
  formatPnrCode,
  formatIataCode,
  formatFlightNumber,
  formatFlightDuration,
  buildBoardingPassPayload,
  buildRouteSummary,
  buildTravelItinerarySummary,
} as const
