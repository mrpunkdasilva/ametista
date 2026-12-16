export type PrescriptionRequirement = 'none' | 'simple' | 'retained' | 'continuous'

export const prescriptionRequirementMeta: Record<
  PrescriptionRequirement,
  { label: string; tone: 'neutral' | 'primary' | 'warning' | 'danger' }
> = {
  none: { label: 'Sem receita', tone: 'neutral' },
  simple: { label: 'Receita simples', tone: 'primary' },
  retained: { label: 'Retenção de receita', tone: 'danger' },
  continuous: { label: 'Uso contínuo', tone: 'warning' },
}

/** Formats a numeric monetary value using Brazilian Real currency formatting. */
export function formatPharmacyCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

export * from '../../sections/pharmacy'
