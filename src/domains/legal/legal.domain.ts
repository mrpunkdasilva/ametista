export type LegalTribunal = 'TJSP' | 'TRT-2' | 'TRF-3' | 'STJ'

export type LegalArea =
  | 'Cível'
  | 'Trabalhista'
  | 'Tributário'
  | 'Família'
  | 'Empresarial'

export type LegalCaseStatus = 'Ativo' | 'Suspenso' | 'Arquivado' | 'Em recurso'

export type LegalMovementCategory =
  | 'Intimações'
  | 'Despachos'
  | 'Sentenças'
  | 'Petições'

export type ContractLifecycleStage =
  | 'Rascunho'
  | 'Em revisão'
  | 'Aguardando assinaturas'
  | 'Assinado'
  | 'Vigente'
  | 'Encerrado'

export type FeeModel =
  | 'Fixo'
  | 'Êxito / Ad exitum'
  | 'Recorrente / Partido'
  | 'Por hora'

export type DeadlineRule = 'cpc-business-days' | 'calendar-days'

export const legalCaseStatusMeta: Record<
  LegalCaseStatus,
  { label: string; tone: 'neutral' | 'primary' | 'warning' | 'danger' | 'success' }
> = {
  Ativo: { label: 'Ativo', tone: 'success' },
  Suspenso: { label: 'Suspenso', tone: 'warning' },
  Arquivado: { label: 'Arquivado', tone: 'neutral' },
  'Em recurso': { label: 'Em recurso', tone: 'primary' },
}

export const contractStageMeta: Record<
  ContractLifecycleStage,
  { label: string; stepIndex: number; tone: 'neutral' | 'primary' | 'warning' | 'success' }
> = {
  Rascunho: { label: 'Rascunho', stepIndex: 0, tone: 'neutral' },
  'Em revisão': { label: 'Em revisão', stepIndex: 1, tone: 'warning' },
  'Aguardando assinaturas': { label: 'Aguardando assinaturas', stepIndex: 2, tone: 'primary' },
  Assinado: { label: 'Assinado', stepIndex: 3, tone: 'success' },
  Vigente: { label: 'Vigente', stepIndex: 4, tone: 'success' },
  Encerrado: { label: 'Encerrado', stepIndex: 4, tone: 'neutral' },
}

export const feeModelMeta: Record<FeeModel, { label: string; description: string }> = {
  Fixo: {
    label: 'Fixo',
    description: 'Valor fechado acordado por demanda ou fase processual.',
  },
  'Êxito / Ad exitum': {
    label: 'Êxito / Ad exitum',
    description: 'Percentual sobre o proveito econômico obtido ao final da ação.',
  },
  'Recorrente / Partido': {
    label: 'Recorrente / Partido',
    description: 'Assinatura mensal de assessoria jurídica preventiva e contenciosa.',
  },
  'Por hora': {
    label: 'Por hora',
    description: 'Apontamento de horas trabalhadas conforme tabela de senioridade.',
  },
}

/** Formats a numeric monetary value using Brazilian Real currency formatting. */
export function formatLegalCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/** Formats a 20-digit string into standard CNJ notation (0000000-00.0000.0.00.0000). */
export function formatCnjNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 20)
  if (digits.length < 20) return raw
  return `${digits.slice(0, 7)}-${digits.slice(7, 9)}.${digits.slice(9, 13)}.${digits.slice(13, 14)}.${digits.slice(14, 16)}.${digits.slice(16, 20)}`
}

export interface DeadlineCalculationInput {
  /** ISO date string (YYYY-MM-DD) of Diário Oficial publication. */
  publicationDate: string
  /** Number of days for the procedural deadline. */
  days: number
  /** CPC business days (Art. 219) or calendar days. */
  rule: DeadlineRule
  /** Optional list of ISO holiday dates (YYYY-MM-DD) to skip in business-day counting. */
  holidays?: readonly string[]
  /** Whether to skip the CPC Art. 220 judicial recess (Dec 20 – Jan 20). */
  skipJudicialRecess?: boolean
}

export interface DeadlineCalculationResult {
  startDate: string
  fatalDate: string
  daysRemaining: number
}

function toIsoDate(date: Date): string {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function isJudicialRecess(date: Date): boolean {
  const month = date.getUTCMonth() + 1
  const day = date.getUTCDate()
  return (month === 12 && day >= 20) || (month === 1 && day <= 20)
}

function isNonWorkingDay(
  date: Date,
  holidays: Set<string>,
  skipJudicialRecess: boolean,
): boolean {
  const dayOfWeek = date.getUTCDay()
  if (dayOfWeek === 0 || dayOfWeek === 6) return true
  if (holidays.has(toIsoDate(date))) return true
  if (skipJudicialRecess && isJudicialRecess(date)) return true
  return false
}

/**
 * Computes procedural start date and fatal deadline following CPC Art. 219 / Art. 224 rules.
 * Publication day is excluded; counting begins on the next working day.
 */
export function calculateLegalDeadline({
  publicationDate,
  days,
  rule,
  holidays = [],
  skipJudicialRecess = true,
}: DeadlineCalculationInput): DeadlineCalculationResult {
  const parsed = new Date(`${publicationDate}T12:00:00Z`)
  if (Number.isNaN(parsed.getTime()) || days <= 0) {
    return { startDate: publicationDate, fatalDate: publicationDate, daysRemaining: 0 }
  }

  const holidaySet = new Set(holidays)
  const cursor = new Date(parsed.getTime())
  cursor.setUTCDate(cursor.getUTCDate() + 1)

  if (rule === 'cpc-business-days') {
    while (isNonWorkingDay(cursor, holidaySet, skipJudicialRecess)) {
      cursor.setUTCDate(cursor.getUTCDate() + 1)
    }
  }

  const startDate = toIsoDate(cursor)

  if (rule === 'calendar-days') {
    cursor.setUTCDate(cursor.getUTCDate() + Math.max(0, days - 1))
    const fatalDate = toIsoDate(cursor)
    const diffMs = cursor.getTime() - parsed.getTime()
    return {
      startDate,
      fatalDate,
      daysRemaining: Math.max(0, Math.round(diffMs / 86_400_000)),
    }
  }

  let counted = 1
  while (counted < days) {
    cursor.setUTCDate(cursor.getUTCDate() + 1)
    if (!isNonWorkingDay(cursor, holidaySet, skipJudicialRecess)) {
      counted += 1
    }
  }

  const fatalDate = toIsoDate(cursor)
  const diffMs = cursor.getTime() - parsed.getTime()
  return {
    startDate,
    fatalDate,
    daysRemaining: Math.max(0, Math.round(diffMs / 86_400_000)),
  }
}

export interface LegalCalendarIcsEvent {
  title: string
  date: string
  time?: string
  location?: string
  description?: string
}

/** Generates an RFC 5545 .ics calendar payload for legal consultations or hearings. */
export function buildLegalCalendarIcs(event: LegalCalendarIcsEvent): string {
  const cleanDate = event.date.replace(/-/g, '')
  const cleanTime = (event.time ?? '09:00').replace(':', '') + '00'
  const dtStart = `${cleanDate}T${cleanTime}`
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Opala Ametista//LegalTech//PT-BR',
    'BEGIN:VEVENT',
    `SUMMARY:${event.title}`,
    `DTSTART:${dtStart}`,
    event.location ? `LOCATION:${event.location}` : null,
    event.description ? `DESCRIPTION:${event.description}` : null,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n')
}

export * from '../../sections/legal'
