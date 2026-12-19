import type { SelectOption } from '../../components/select/select'
import type { BookingModality, ScheduledEventStatus } from '../../sections/scheduling'

export const bookingModalityMeta: Record<
  BookingModality,
  { label: string; tone: 'primary' | 'success' | 'neutral' }
> = {
  online: { label: 'Online', tone: 'primary' },
  'in-person': { label: 'Presencial', tone: 'success' },
  phone: { label: 'Telefone', tone: 'neutral' },
}

export const scheduledEventStatusMeta: Record<
  ScheduledEventStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' }
> = {
  confirmed: { label: 'Confirmado', tone: 'success' },
  rescheduled: { label: 'Reagendado', tone: 'warning' },
  cancelled: { label: 'Cancelado', tone: 'danger' },
}

export const defaultSchedulingTimezones: readonly SelectOption[] = [
  { label: 'América/São Paulo (BRT, UTC-3)', value: 'America/Sao_Paulo' },
  { label: 'América/Nova York (EDT, UTC-4)', value: 'America/New_York' },
  { label: 'Europa/Lisboa (WEST, UTC+1)', value: 'Europe/Lisbon' },
  { label: 'Europa/Londres (BST, UTC+1)', value: 'Europe/London' },
  { label: 'UTC (Tempo Universal Coordenado)', value: 'UTC' },
]

/** Formats a meeting duration in minutes into a human-readable Portuguese label. */
export function formatBookingDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`
}

/** Formats an optional booking fee using Brazilian Real currency or returns "Gratuito". */
export function formatBookingPrice(amount?: number): string {
  if (!amount) return 'Gratuito'
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/** Builds a public booking link URL from a base URL and an event type slug. */
export function buildBookingLinkUrl(baseUrl: string, slug: string): string {
  const normalizedBase = baseUrl.replace(/\/+$/, '')
  const normalizedSlug = slug.replace(/^\/+/, '')
  return `${normalizedBase}/${normalizedSlug}`
}

export const SchedulingDomain = {
  bookingModalityMeta,
  scheduledEventStatusMeta,
  defaultSchedulingTimezones,
  formatBookingDuration,
  formatBookingPrice,
  buildBookingLinkUrl,
} as const

export * from '../../sections/scheduling'
