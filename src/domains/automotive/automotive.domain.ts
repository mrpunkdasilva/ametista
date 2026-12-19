import type {
  DamageSeverity,
  FuelLevel,
  MaintenanceAlertStatus,
  QuoteItemCategory,
  QuoteItemPriority,
  ServiceBayStage,
} from '../../sections/automotive'

export const fuelLevelMeta: Record<FuelLevel, { label: string; percentage: number }> = {
  empty: { label: 'Reserva', percentage: 10 },
  quarter: { label: '1/4', percentage: 25 },
  half: { label: '1/2', percentage: 50 },
  'three-quarters': { label: '3/4', percentage: 75 },
  full: { label: 'Cheio', percentage: 100 },
}

export const damageSeverityMeta: Record<
  DamageSeverity,
  { label: string; tone: 'neutral' | 'success' | 'warning' | 'danger' }
> = {
  none: { label: 'Sem avaria', tone: 'success' },
  scratch: { label: 'Risco', tone: 'warning' },
  dent: { label: 'Amassado', tone: 'warning' },
  crack: { label: 'Trinca', tone: 'danger' },
  missing: { label: 'Ausente', tone: 'danger' },
}

export const quotePriorityMeta: Record<
  QuoteItemPriority,
  { label: string; tone: 'danger' | 'warning' | 'primary' }
> = {
  mandatory: { label: 'Obrigatório', tone: 'danger' },
  recommended: { label: 'Recomendado', tone: 'warning' },
  preventive: { label: 'Preventivo', tone: 'primary' },
}

export const quoteCategoryMeta: Record<QuoteItemCategory, { label: string }> = {
  parts: { label: 'Peças' },
  labor: { label: 'Mão de obra' },
}

export const serviceBayStageMeta: Record<
  ServiceBayStage,
  { label: string; order: number }
> = {
  checkin: { label: 'Check-in', order: 1 },
  diagnostics: { label: 'Diagnóstico', order: 2 },
  'awaiting-approval': { label: 'Aguardando aprovação', order: 3 },
  'in-progress': { label: 'Em execução', order: 4 },
  'road-test': { label: 'Teste de rodagem', order: 5 },
  'ready-for-pickup': { label: 'Pronto para retirada', order: 6 },
}

export const maintenanceStatusMeta: Record<
  MaintenanceAlertStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' }
> = {
  ok: { label: 'Em dia', tone: 'success' },
  upcoming: { label: 'Próxima revisão', tone: 'warning' },
  overdue: { label: 'Atrasada', tone: 'danger' },
}

/** Formats a numeric automotive service amount using Brazilian Real currency formatting. */
export function formatAutomotiveCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/** Formats an odometer reading in kilometers using Brazilian locale grouping. */
export function formatMileageKm(km: number): string {
  return `${new Intl.NumberFormat('pt-BR').format(km)} km`
}

/** Normalizes a Brazilian license plate (Mercosul or legacy) to uppercase alphanumeric format. */
export function normalizeLicensePlate(plate: string): string {
  return plate.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
}

/** Builds a WhatsApp deep link for automotive service updates or quote approvals. */
export function buildAutomotiveWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export const AutomotiveDomain = {
  fuelLevelMeta,
  damageSeverityMeta,
  quotePriorityMeta,
  quoteCategoryMeta,
  serviceBayStageMeta,
  maintenanceStatusMeta,
  formatAutomotiveCurrency,
  formatMileageKm,
  normalizeLicensePlate,
  buildAutomotiveWhatsAppUrl,
} as const

export * from '../../sections/automotive'
