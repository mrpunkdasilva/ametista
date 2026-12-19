import type {
  FitnessModality,
  MembershipTier,
  PartnerBenefitProvider,
} from '../../sections/fitness'

export const fitnessModalityMeta: Record<
  FitnessModality,
  { label: string; tone: 'primary' | 'success' | 'warning' | 'danger' | 'neutral' }
> = {
  strength: { label: 'Strength', tone: 'primary' },
  pilates: { label: 'Pilates', tone: 'success' },
  crossfit: { label: 'CrossFit / WOD', tone: 'danger' },
  spinning: { label: 'Spinning', tone: 'warning' },
  'martial-arts': { label: 'Martial Arts', tone: 'neutral' },
}

export const membershipTierMeta: Record<
  MembershipTier,
  { label: string; billingNote: string; tone: 'primary' | 'success' | 'neutral' }
> = {
  annual: {
    label: 'Annual Plan',
    billingNote: '12-month commitment with lowest monthly rate',
    tone: 'success',
  },
  recurring: {
    label: 'Recurring Monthly',
    billingNote: 'Flexible month-to-month billing',
    tone: 'primary',
  },
  wellhub: {
    label: 'Wellhub (Gympass)',
    billingNote: 'Corporate wellness check-in pass',
    tone: 'neutral',
  },
  totalpass: {
    label: 'TotalPass',
    billingNote: 'Corporate wellness check-in pass',
    tone: 'neutral',
  },
}

export const partnerBenefitMeta: Record<
  PartnerBenefitProvider,
  { label: string; description: string }
> = {
  wellhub: {
    label: 'Wellhub (Gympass)',
    description: 'Daily studio check-in via corporate wellness token.',
  },
  totalpass: {
    label: 'TotalPass',
    description: 'Partner gym access via corporate benefit code.',
  },
}

/** Formats a numeric fitness membership price using US Dollar currency formatting. */
export function formatFitnessCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

/** Calculates estimated fat mass in kilograms from total body weight and body fat percentage. */
export function calculateBodyFatMass(weightKg: number, bodyFatPercent: number): number {
  return Number(((weightKg * bodyFatPercent) / 100).toFixed(1))
}

/** Calculates estimated lean body mass in kilograms from total body weight and body fat percentage. */
export function calculateLeanMass(weightKg: number, bodyFatPercent: number): number {
  return Number((weightKg - calculateBodyFatMass(weightKg, bodyFatPercent)).toFixed(1))
}

/** Formats rest timer seconds into a MM:SS display string. */
export function formatRestDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  const minutes = Math.floor(safe / 60)
  const remainder = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
}

export const FitnessDomain = {
  fitnessModalityMeta,
  membershipTierMeta,
  partnerBenefitMeta,
  formatFitnessCurrency,
  calculateBodyFatMass,
  calculateLeanMass,
  formatRestDuration,
} as const

export * from '../../sections/fitness'
