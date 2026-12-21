export type CoworkingSemanticTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger'

export type WorkspaceCategory =
  'hot-desk' | 'dedicated-desk' | 'private-office' | 'meeting-room' | 'event-lounge'

export type DeskAvailabilityStatus = 'available' | 'occupied' | 'reserved' | 'maintenance'

export type MembershipPlanBilling = 'hourly' | 'daily-pass' | 'monthly' | 'team-enterprise'

export type BookingCheckInStatus = 'confirmed' | 'checked-in' | 'completed' | 'cancelled'

export interface CoworkingAddOn {
  id: string
  name: string
  unitPrice: number
  quantity: number
}

export interface CoworkingBookingSummary {
  bookingCode: string
  spaceName: string
  unitCode: string
  category: WorkspaceCategory
  billingCycle: MembershipPlanBilling
  memberName: string
  bookingDate: string
  durationHours: number
  baseRate: number
  addOns: readonly CoworkingAddOn[]
  totalAmount: number
}

export interface CoworkingAccessPassParams {
  bookingCode: string
  spaceName: string
  unitCode: string
  category: WorkspaceCategory
  memberName: string
  bookingDate: string
  accessTier: MembershipPlanBilling
}

export const workspaceCategoryMeta: Record<
  WorkspaceCategory,
  {
    label: string
    tone: CoworkingSemanticTone
    defaultCapacity: number
    description: string
  }
> = {
  'hot-desk': {
    label: 'Hot Desk',
    tone: 'neutral',
    defaultCapacity: 1,
    description: 'Flexible shared workstation available on a first-come or hourly basis.',
  },
  'dedicated-desk': {
    label: 'Dedicated Desk',
    tone: 'primary',
    defaultCapacity: 1,
    description: 'Assigned personal workstation with lockable storage.',
  },
  'private-office': {
    label: 'Private Office',
    tone: 'success',
    defaultCapacity: 6,
    description: 'Enclosed acoustic suite tailored for focused small teams.',
  },
  'meeting-room': {
    label: 'Meeting Room',
    tone: 'warning',
    defaultCapacity: 10,
    description: 'Bookable conference room equipped with display and video conferencing.',
  },
  'event-lounge': {
    label: 'Event Lounge',
    tone: 'primary',
    defaultCapacity: 40,
    description: 'Modular open area suited for workshops, talks, and community meetups.',
  },
}

export const deskAvailabilityMeta: Record<
  DeskAvailabilityStatus,
  { label: string; tone: CoworkingSemanticTone; bookable: boolean }
> = {
  available: { label: 'Available', tone: 'success', bookable: true },
  occupied: { label: 'Occupied', tone: 'danger', bookable: false },
  reserved: { label: 'Reserved', tone: 'warning', bookable: false },
  maintenance: { label: 'Under Maintenance', tone: 'neutral', bookable: false },
}

export const membershipPlanMeta: Record<
  MembershipPlanBilling,
  { label: string; tone: CoworkingSemanticTone; billingHint: string }
> = {
  hourly: {
    label: 'Hourly',
    tone: 'neutral',
    billingHint: 'Billed per booked hour with no recurring commitment',
  },
  'daily-pass': {
    label: 'Day Pass',
    tone: 'primary',
    billingHint: 'Full-day access during standard building hours',
  },
  monthly: {
    label: 'Monthly',
    tone: 'success',
    billingHint: 'Recurring monthly membership with meeting room credits',
  },
  'team-enterprise': {
    label: 'Team Enterprise',
    tone: 'warning',
    billingHint: 'Consolidated multi-seat billing for growing teams',
  },
}

export const bookingCheckInStatusMeta: Record<
  BookingCheckInStatus,
  { label: string; tone: CoworkingSemanticTone }
> = {
  confirmed: { label: 'Confirmed', tone: 'primary' },
  'checked-in': { label: 'Checked In', tone: 'success' },
  completed: { label: 'Completed', tone: 'neutral' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
}

// Reuse a single Intl.NumberFormat instance to avoid repeated allocation in hot paths.
const brlCurrencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

/** Formats a numeric coworking rate or invoice total using Brazilian Real (BRL) formatting. */
export function formatCoworkingCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0
  return brlCurrencyFormatter.format(safeAmount)
}

/** Formats a standardized desk or room identifier from floor, zone, and seat number. */
export function formatWorkspaceUnitCode(
  floor: number | string,
  zone: string,
  seatNumber: number | string,
): string {
  const floorDigits = String(floor).replace(/\D/g, '') || '0'
  const normalizedFloor = floorDigits.padStart(2, '0')
  const normalizedZone = zone.replace(/[^a-zA-Z0-9]/g, '').toUpperCase() || 'GEN'
  const seatDigits = String(seatNumber).replace(/\D/g, '')
  const normalizedSeat = seatDigits
    ? seatDigits.padStart(3, '0')
    : String(seatNumber)
        .replace(/[^a-zA-Z0-9]/g, '')
        .toUpperCase() || '001'

  return `FL${normalizedFloor}-${normalizedZone}-${normalizedSeat}`
}

/** Normalizes a coworking booking reference code into uppercase hyphenated format. */
export function normalizeBookingReference(reference: string): string {
  const cleaned = reference.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  if (!cleaned) return 'CW-0000'
  if (cleaned.startsWith('CW') && cleaned.length > 2) {
    return `CW-${cleaned.slice(2)}`
  }
  return `CW-${cleaned}`
}

/** Calculates the total booking amount from base rate, duration units, and optional add-ons. */
export function calculateCoworkingTotal(
  baseRate: number,
  durationUnits: number,
  addOns: readonly CoworkingAddOn[] = [],
): number {
  const safeBase = Math.max(0, baseRate)
  const safeUnits = Math.max(0, durationUnits)
  const addOnsTotal = addOns.reduce(
    (sum, item) => sum + Math.max(0, item.unitPrice) * Math.max(0, item.quantity),
    0,
  )
  return Number((safeBase * safeUnits + addOnsTotal).toFixed(2))
}

/** Builds a structured JSON QR access pass payload with consistent property shape. */
export function buildCoworkingAccessPayload(params: CoworkingAccessPassParams): string {
  return JSON.stringify({
    code: normalizeBookingReference(params.bookingCode),
    space: params.spaceName,
    unit: params.unitCode,
    category: params.category,
    member: params.memberName,
    date: params.bookingDate || 'TBD',
    accessTier: params.accessTier,
  })
}

/** Builds a human-readable multi-line booking summary for coworking reservations. */
export function buildCoworkingBookingSummary(
  summary: Pick<
    CoworkingBookingSummary,
    | 'bookingCode'
    | 'spaceName'
    | 'unitCode'
    | 'category'
    | 'billingCycle'
    | 'memberName'
    | 'bookingDate'
    | 'durationHours'
    | 'addOns'
    | 'totalAmount'
  >,
): string {
  const categoryLabel = workspaceCategoryMeta[summary.category].label
  const billingLabel = membershipPlanMeta[summary.billingCycle].label
  const addOnsText =
    summary.addOns.length > 0
      ? summary.addOns
          .map(
            (item) =>
              `- ${item.name} (x${item.quantity}): ${formatCoworkingCurrency(item.unitPrice * item.quantity)}`,
          )
          .join('\n')
      : '- No add-ons selected'

  return [
    `Booking Reference: ${normalizeBookingReference(summary.bookingCode)}`,
    `Space: ${summary.spaceName} (${summary.unitCode})`,
    `Category: ${categoryLabel} | Plan: ${billingLabel}`,
    `Member: ${summary.memberName}`,
    `Date: ${summary.bookingDate || 'TBD'} (${summary.durationHours}h)`,
    `Add-ons:\n${addOnsText}`,
    `Estimated Total: ${formatCoworkingCurrency(summary.totalAmount)}`,
  ].join('\n')
}

/** Builds a WhatsApp deep link with a pre-filled coworking booking or tour inquiry message. */
export function buildCoworkingWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export const CoworkingDomain = {
  workspaceCategoryMeta,
  deskAvailabilityMeta,
  membershipPlanMeta,
  bookingCheckInStatusMeta,
  formatCoworkingCurrency,
  formatWorkspaceUnitCode,
  normalizeBookingReference,
  calculateCoworkingTotal,
  buildCoworkingAccessPayload,
  buildCoworkingBookingSummary,
  buildCoworkingWhatsAppUrl,
} as const
