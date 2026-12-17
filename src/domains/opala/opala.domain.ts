import type { CrmVerdict, DossierEvidenceTag, MatrixPriority } from '../../sections/opala'

/**
 * Metadata for Opala 4P CRM verdict badges.
 */
export const opalaVerdictMeta: Record<
  CrmVerdict,
  { label: string; tone: 'success' | 'warning' | 'danger' }
> = {
  GO: { label: 'GO', tone: 'success' },
  NURTURE: { label: 'NURTURE', tone: 'warning' },
  'NO-GO': { label: 'NO-GO', tone: 'danger' },
}

/**
 * Metadata for Opala 0-6 Matrix priority tiers.
 */
export const opalaPriorityMeta: Record<
  MatrixPriority,
  { label: string; tone: 'primary' | 'warning' | 'neutral' }
> = {
  P1: { label: 'Prioridade 1 (Alta)', tone: 'primary' },
  P2: { label: 'Prioridade 2 (Média)', tone: 'warning' },
  P3: { label: 'Prioridade 3 (Baixa)', tone: 'neutral' },
}

/**
 * Metadata for Opala 4P dossier evidence tags.
 */
export const opalaDossierTagMeta: Record<
  DossierEvidenceTag,
  { label: string; tone: 'success' | 'warning' | 'neutral' }
> = {
  fato: { label: '[fato]', tone: 'success' },
  hipótese: { label: '[hipótese]', tone: 'warning' },
  'a confirmar': { label: '[a confirmar]', tone: 'neutral' },
}

/** Formats a numeric monetary value using Brazilian Real currency formatting. */
export function formatOpalaCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/** Builds a sanitized `wa.me` WhatsApp deep link with an encoded message. */
export function buildOpalaWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export * from '../../sections/opala'
