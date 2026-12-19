import type {
  BenchStageStatus,
  DispatchStatus,
  EquipmentCategory,
  QuoteLineItem,
} from '../../sections/field-service'

export const equipmentCategoryMeta: Record<
  EquipmentCategory,
  { label: string; description: string }
> = {
  phone: { label: 'Phone', description: 'Smartphones, screens, batteries & boards' },
  laptop: { label: 'Laptop', description: 'Notebooks, thermal systems, SSDs & power' },
  hvac: { label: 'HVAC', description: 'Air conditioning, refrigeration & compressors' },
  solar: { label: 'Solar', description: 'Photovoltaic inverters, strings & panels' },
  networking: { label: 'Networking', description: 'Routers, optical ONTs, switches & APs' },
}

export const benchStageMeta: Record<
  BenchStageStatus,
  { label: string; tone: 'neutral' | 'warning' | 'primary' | 'success' }
> = {
  received: { label: 'Received', tone: 'neutral' },
  diagnostics: { label: 'Diagnostics', tone: 'primary' },
  'awaiting-approval': { label: 'Awaiting Approval', tone: 'warning' },
  'in-repair': { label: 'In Repair', tone: 'primary' },
  completed: { label: 'Completed', tone: 'success' },
}

export const dispatchStatusMeta: Record<
  DispatchStatus,
  {
    label: string
    tone: 'neutral' | 'warning' | 'primary' | 'success'
    nextStatus?: DispatchStatus
  }
> = {
  scheduled: { label: 'Scheduled', tone: 'neutral', nextStatus: 'en-route' },
  'en-route': { label: 'En Route', tone: 'warning', nextStatus: 'on-site' },
  'on-site': { label: 'On Site', tone: 'primary', nextStatus: 'completed' },
  completed: { label: 'Completed', tone: 'success' },
}

/** Formats a numeric service or parts amount using Brazilian Real currency formatting. */
export function formatFieldServiceCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/** Calculates the total amount for a list of parts and labor quote items. */
export function calculateQuoteTotal(items: readonly QuoteLineItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
}

/** Extracts only numeric digits from a CPF string for normalized lookup. */
export function normalizeCpfDigits(value: string): string {
  return value.replace(/\D/g, '')
}

export const FieldServiceDomain = {
  equipmentCategoryMeta,
  benchStageMeta,
  dispatchStatusMeta,
  formatFieldServiceCurrency,
  calculateQuoteTotal,
  normalizeCpfDigits,
} as const

export * from '../../sections/field-service'
