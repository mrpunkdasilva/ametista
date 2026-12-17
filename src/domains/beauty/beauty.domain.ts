import type { AgendaAppointmentStatus, BeautyServiceCategory } from '../../sections/beauty'

export const beautyCategoryMeta: Record<
  BeautyServiceCategory,
  { label: string; tone: 'neutral' | 'primary' | 'success' | 'warning' }
> = {
  Hair: { label: 'Hair & Styling', tone: 'primary' },
  Beard: { label: 'Barber & Beard', tone: 'neutral' },
  Nails: { label: 'Nails & Nail Art', tone: 'primary' },
  'Facial Aesthetics': { label: 'Facial Aesthetics', tone: 'success' },
  'Body Aesthetics': { label: 'Body Aesthetics', tone: 'success' },
  'Laser & Waxing': { label: 'Laser & Waxing', tone: 'warning' },
  'Brow & Lash': { label: 'Brow & Lash', tone: 'primary' },
  'Spa & Massage': { label: 'Spa & Massage', tone: 'neutral' },
}

export const beautyAppointmentStatusMeta: Record<
  AgendaAppointmentStatus,
  { label: string; tone: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' }
> = {
  confirmed: { label: 'Confirmed', tone: 'primary' },
  arrived: { label: 'Client arrived', tone: 'warning' },
  'in-service': { label: 'In service', tone: 'primary' },
  completed: { label: 'Completed', tone: 'success' },
  'no-show': { label: 'No-show', tone: 'danger' },
}

/** Formats a numeric monetary value for beauty services and packages. */
export function formatBeautyCurrency(amount: number, locale = 'en-US', currency = 'USD'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount)
}

export const BeautyDomain = {
  id: 'beauty',
  name: 'Beauty, Aesthetics, Salons & Barbershops',
  categoryMeta: beautyCategoryMeta,
  appointmentStatusMeta: beautyAppointmentStatusMeta,
  formatCurrency: formatBeautyCurrency,
} as const

export * from '../../sections/beauty'
