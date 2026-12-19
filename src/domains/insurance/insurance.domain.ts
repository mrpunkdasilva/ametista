import type {
  ClaimStatus,
  EndorsementType,
  InsuranceCategory,
  PolicyStatus,
} from '../../sections/insurance'

export const insuranceCategoryMeta: Record<
  InsuranceCategory,
  { label: string; description: string }
> = {
  auto: { label: 'Auto', description: 'Cobertura veicular compreensiva e terceiros' },
  life: { label: 'Vida', description: 'Proteção familiar, invalidez e assistência funeral' },
  home: { label: 'Residencial', description: 'Incêndio, roubo, danos elétricos e assistência 24h' },
  business: { label: 'Empresarial', description: 'Patrimônio comercial, lucros cessantes e RC' },
  consortium: { label: 'Consórcio', description: 'Cartas de crédito programadas sem juros' },
  health: { label: 'Plano de Saúde', description: 'Assistência médica, hospitalar e odontológica' },
}

export const policyStatusMeta: Record<
  PolicyStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' }
> = {
  active: { label: 'Vigente', tone: 'success' },
  'pending-renewal': { label: 'Renovação pendente', tone: 'warning' },
  'grace-period': { label: 'Em carência / atraso', tone: 'danger' },
  cancelled: { label: 'Cancelada', tone: 'neutral' },
}

export const claimStatusMeta: Record<
  ClaimStatus,
  { label: string; tone: 'primary' | 'warning' | 'success' | 'danger' | 'neutral' }
> = {
  opened: { label: 'Sinistro aberto', tone: 'primary' },
  'docs-review': { label: 'Em análise documental', tone: 'warning' },
  inspection: { label: 'Vistoria agendada', tone: 'warning' },
  approved: { label: 'Indenização aprovada', tone: 'success' },
  paid: { label: 'Indenização paga', tone: 'success' },
  denied: { label: 'Negado', tone: 'danger' },
}

export const endorsementTypeMeta: Record<EndorsementType, { label: string }> = {
  'vehicle-swap': { label: 'Substituição de veículo / bem' },
  'driver-update': { label: 'Inclusão ou alteração de condutor' },
  'address-change': { label: 'Alteração de endereço de risco' },
  'coverage-increase': { label: 'Ampliação de cobertura' },
  'beneficiary-update': { label: 'Atualização de beneficiários' },
}

/** Formats a numeric insurance premium or coverage value in Brazilian Real (BRL). */
export function formatInsuranceCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/** Calculates the monthly installment amount for an annual insurance premium. */
export function calculateInstallmentValue(
  annualPremium: number,
  installments: number,
  interestRatePercent = 0,
): number {
  const safeInstallments = Math.max(1, Math.floor(installments))
  const factor = interestRatePercent > 0 ? 1 + interestRatePercent / 100 : 1
  return (annualPremium * factor) / safeInstallments
}

/** Calculates the broker commission amount from a net premium and commission percentage. */
export function calculateBrokerCommission(
  premium: number,
  commissionRatePercent: number,
): number {
  return Math.max(0, (premium * commissionRatePercent) / 100)
}

export const InsuranceDomain = {
  insuranceCategoryMeta,
  policyStatusMeta,
  claimStatusMeta,
  endorsementTypeMeta,
  formatInsuranceCurrency,
  calculateInstallmentValue,
  calculateBrokerCommission,
} as const

export * from '../../sections/insurance'
