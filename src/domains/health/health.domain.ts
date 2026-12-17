import type { CouncilType, DigitalDocumentType, ToothStatus } from '../../sections/health'

export const councilRegistryMeta: Record<
  CouncilType,
  { label: string; profession: string }
> = {
  CRM: { label: 'CRM', profession: 'Medicina' },
  CRO: { label: 'CRO', profession: 'Odontologia' },
  CRP: { label: 'CRP', profession: 'Psicologia' },
}

export const healthDocumentMeta: Record<
  DigitalDocumentType,
  { label: string; tone: 'primary' | 'warning' | 'neutral' }
> = {
  prescription: { label: 'Receituário', tone: 'primary' },
  certificate: { label: 'Atestado', tone: 'warning' },
  'exam-request': { label: 'Solicitação de Exames', tone: 'neutral' },
}

export const odontogramStatusMeta: Record<
  ToothStatus,
  { label: string; tone: 'neutral' | 'danger' | 'primary' | 'warning' | 'success' }
> = {
  healthy: { label: 'Saudável', tone: 'success' },
  caries: { label: 'Cárie', tone: 'danger' },
  restored: { label: 'Restaurado', tone: 'primary' },
  treatment: { label: 'Em tratamento', tone: 'warning' },
  missing: { label: 'Ausente', tone: 'neutral' },
}

/** Formats a numeric consultation fee using Brazilian Real currency formatting. */
export function formatHealthCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/** Builds a WhatsApp reminder deep link for a scheduled health appointment. */
export function buildHealthWhatsAppReminderUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export const HealthDomain = {
  councilRegistryMeta,
  healthDocumentMeta,
  odontogramStatusMeta,
  formatHealthCurrency,
  buildHealthWhatsAppReminderUrl,
} as const

export * from '../../sections/health'
