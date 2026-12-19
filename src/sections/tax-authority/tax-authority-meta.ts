export type TaxDeclarationType = 'IRPF' | 'IRPJ'

export type IrpfFilingStage =
  | 'transmitted'
  | 'processing'
  | 'refund-queue'
  | 'malha-fina'
  | 'processed'

export type DarfRegime = 'carne-leao' | 'gcap' | 'foreign-income'

export type DiscrepancySeverity = 'high' | 'medium' | 'low'

export type CndStatus = 'negative' | 'positive-with-effects' | 'positive'

export const irpfStageMeta: Record<
  IrpfFilingStage,
  {
    label: string
    tone: 'neutral' | 'primary' | 'warning' | 'danger' | 'success'
    description: string
  }
> = {
  transmitted: {
    label: 'Transmitted',
    tone: 'neutral',
    description: 'Return received by Receita Federal servers.',
  },
  processing: {
    label: 'Processing',
    tone: 'primary',
    description: 'Cross-checking income reports and deductions.',
  },
  'refund-queue': {
    label: 'Refund Queue',
    tone: 'primary',
    description: 'Approved and scheduled for the next refund batch.',
  },
  'malha-fina': {
    label: 'Malha Fina',
    tone: 'danger',
    description: 'Pending review due to income or deduction discrepancies.',
  },
  processed: {
    label: 'Processed',
    tone: 'success',
    description: 'Assessment finalized with no pending obligations.',
  },
}

export const darfRegimeMeta: Record<
  DarfRegime,
  {
    label: string
    revenueCode: string
    description: string
  }
> = {
  'carne-leao': {
    label: 'Carnê-Leão',
    revenueCode: '0190',
    description: 'Monthly individual income from self-employment or rentals.',
  },
  gcap: {
    label: 'Capital Gains (GCAP)',
    revenueCode: '4600',
    description: 'Tax on capital gains from real estate, shares, or assets.',
  },
  'foreign-income': {
    label: 'Foreign Income',
    revenueCode: '0190',
    description: 'Monthly taxation on income and investments received abroad.',
  },
}

export const discrepancySeverityMeta: Record<
  DiscrepancySeverity,
  { label: string; tone: 'danger' | 'warning' | 'neutral' }
> = {
  high: { label: 'Critical', tone: 'danger' },
  medium: { label: 'Attention', tone: 'warning' },
  low: { label: 'Info', tone: 'neutral' },
}

export const cndStatusMeta: Record<
  CndStatus,
  { label: string; tone: 'success' | 'warning' | 'danger'; summary: string }
> = {
  negative: {
    label: 'CND Negativa (Clear)',
    tone: 'success',
    summary: 'No federal tax or social security debts registered.',
  },
  'positive-with-effects': {
    label: 'Positiva c/ Efeitos de Negativa',
    tone: 'warning',
    summary: 'Debts suspended or guaranteed; valid for bidding and financing.',
  },
  positive: {
    label: 'Positiva (Pending Debts)',
    tone: 'danger',
    summary: 'Active federal tax pendencies prevent clearance certificate.',
  },
}

export interface DarfCalculationInput {
  regime: DarfRegime
  grossIncome: number
  deductions: number
  daysOverdue: number
  monthlySelicRate: number
}

export interface DarfCalculationResult {
  taxableBase: number
  effectiveRate: number
  principalTax: number
  fineAmount: number
  selicInterest: number
  totalAmount: number
  revenueCode: string
}

/**
 * Computes monthly DARF tax, late payment fine (0.33%/day capped at 20%),
 * and proportional SELIC interest for Carnê-Leão, GCAP, or Foreign Income.
 */
export function calculateDarfObligation({
  regime,
  grossIncome,
  deductions,
  daysOverdue,
  monthlySelicRate,
}: DarfCalculationInput): DarfCalculationResult {
  const safeGross = Math.max(0, grossIncome)
  const safeDeductions = Math.max(0, deductions)
  const taxableBase = Math.max(0, safeGross - safeDeductions)
  const safeDays = Math.max(0, Math.floor(daysOverdue))
  const safeSelic = Math.max(0, monthlySelicRate)

  let principalTax = 0

  if (regime === 'carne-leao') {
    // Simplified Brazilian progressive monthly IRPF table
    if (taxableBase <= 2259.2) {
      principalTax = 0
    } else if (taxableBase <= 2826.65) {
      principalTax = taxableBase * 0.075 - 169.44
    } else if (taxableBase <= 3751.05) {
      principalTax = taxableBase * 0.15 - 381.44
    } else if (taxableBase <= 4664.68) {
      principalTax = taxableBase * 0.225 - 662.77
    } else {
      principalTax = taxableBase * 0.275 - 896.0
    }
  } else {
    // Standard 15% rate for GCAP and Foreign Income (Lei 14.754)
    principalTax = taxableBase * 0.15
  }

  principalTax = Math.max(0, Number(principalTax.toFixed(2)))

  // Late fine: 0.33% per day overdue, capped at 20%
  const fineRatio = safeDays > 0 ? Math.min(0.2, safeDays * 0.0033) : 0
  const fineAmount = Number((principalTax * fineRatio).toFixed(2))

  // SELIC interest: proportional monthly SELIC + 1% in payment month when overdue
  const selicRatio =
    safeDays > 0 ? (safeSelic / 100) * (safeDays / 30) + 0.01 : 0
  const selicInterest = Number((principalTax * selicRatio).toFixed(2))

  const totalAmount = Number((principalTax + fineAmount + selicInterest).toFixed(2))
  const effectiveRate =
    taxableBase > 0 ? Number(((principalTax / taxableBase) * 100).toFixed(2)) : 0

  return {
    taxableBase,
    effectiveRate,
    principalTax,
    fineAmount,
    selicInterest,
    totalAmount,
    revenueCode: darfRegimeMeta[regime].revenueCode,
  }
}

/** Formats a numeric monetary value using Brazilian Real (BRL) formatting. */
export function formatTaxCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/** Builds a deterministic DARF digitable barcode string for display and copy. */
export function buildDarfBarcode(
  revenueCode: string,
  competence: string,
  totalAmount: number,
): string {
  const cents = Math.round(Math.max(0, totalAmount) * 100)
    .toString()
    .padStart(11, '0')
  const cleanComp = competence.replace(/\D/g, '').padStart(6, '0').slice(0, 6)
  return `8581${cents.slice(0, 7)} ${cents.slice(7, 11)}000${revenueCode} ${cleanComp}00001 9`
}

/** Builds a deterministic DARF Pix copy-and-paste payload for display and copy. */
export function buildDarfPixPayload(
  revenueCode: string,
  competence: string,
  totalAmount: number,
): string {
  const formattedTotal = Math.max(0, totalAmount).toFixed(2)
  const cleanComp = competence.replace(/\D/g, '') || '000000'
  return `00020126580014br.gov.bcb.pix0136darf-${revenueCode}-${cleanComp}520400005303986540${formattedTotal.length}${formattedTotal}5802BR`
}
