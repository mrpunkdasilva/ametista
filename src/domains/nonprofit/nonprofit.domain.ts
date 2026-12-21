export type DonationFrequency = 'one-time' | 'monthly' | 'quarterly' | 'annual'

export type DonationStatus =
  'pledged' | 'processing' | 'received' | 'receipt-issued' | 'failed' | 'refunded'

export type ImpactCauseCategory =
  'education' | 'hunger-relief' | 'healthcare' | 'environment' | 'housing' | 'emergency-aid'

export type CampaignStatus = 'planning' | 'active' | 'goal-reached' | 'completed' | 'paused'

export type GrantComplianceStatus = 'compliant' | 'review-due' | 'at-risk' | 'closed'

export type CharityTaxIdScheme = 'ein' | 'cnpj'

export interface ImpactMetricProgress {
  raisedAmount: number
  goalAmount: number
  percentFunded: number
  remainingAmount: number
  isGoalReached: boolean
}

export interface DonationReceiptPayloadInput {
  receiptCode: string
  donorName: string
  organizationName: string
  taxId: string
  taxIdScheme?: CharityTaxIdScheme
  cause: ImpactCauseCategory
  frequency: DonationFrequency
  status: DonationStatus
  amount: number
  donatedAt: string
}

export interface CampaignImpactSummaryInput {
  campaignTitle: string
  organizationName: string
  cause: ImpactCauseCategory
  status: CampaignStatus
  raisedAmount: number
  goalAmount: number
  donorCount: number
  beneficiariesReached: number
}

export const donationFrequencyMeta: Record<
  DonationFrequency,
  { label: string; intervalMonths: number; tone: 'neutral' | 'primary' | 'success' | 'warning' }
> = {
  'one-time': { label: 'One-time Gift', intervalMonths: 0, tone: 'neutral' },
  monthly: { label: 'Monthly Supporter', intervalMonths: 1, tone: 'success' },
  quarterly: { label: 'Quarterly Partner', intervalMonths: 3, tone: 'primary' },
  annual: { label: 'Annual Patron', intervalMonths: 12, tone: 'warning' },
}

export const donationStatusMeta: Record<
  DonationStatus,
  { label: string; tone: 'neutral' | 'primary' | 'warning' | 'success' | 'danger' }
> = {
  pledged: { label: 'Pledged', tone: 'neutral' },
  processing: { label: 'Processing', tone: 'warning' },
  received: { label: 'Received', tone: 'primary' },
  'receipt-issued': { label: 'Receipt Issued', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
  refunded: { label: 'Refunded', tone: 'neutral' },
}

export const impactCauseMeta: Record<
  ImpactCauseCategory,
  {
    label: string
    description: string
    tone: 'primary' | 'success' | 'warning' | 'danger' | 'neutral'
  }
> = {
  education: {
    label: 'Education & Youth',
    description: 'Scholarships, literacy initiatives, and community learning centers',
    tone: 'primary',
  },
  'hunger-relief': {
    label: 'Hunger Relief',
    description: 'Community kitchens, food banks, and family nutrition assistance',
    tone: 'warning',
  },
  healthcare: {
    label: 'Community Health',
    description: 'Primary care clinics, mobile screening, and medicine access',
    tone: 'success',
  },
  environment: {
    label: 'Climate & Conservation',
    description: 'Reforestation, watershed restoration, and clean energy access',
    tone: 'success',
  },
  housing: {
    label: 'Safe Housing',
    description: 'Emergency shelter support, structural repairs, and transitional homes',
    tone: 'neutral',
  },
  'emergency-aid': {
    label: 'Emergency Relief',
    description: 'Rapid disaster response and essential humanitarian supply kits',
    tone: 'danger',
  },
}

export const campaignStatusMeta: Record<
  CampaignStatus,
  { label: string; tone: 'neutral' | 'primary' | 'success' | 'warning' }
> = {
  planning: { label: 'Planning', tone: 'neutral' },
  active: { label: 'Active Fundraising', tone: 'primary' },
  'goal-reached': { label: 'Goal Reached', tone: 'success' },
  completed: { label: 'Completed', tone: 'success' },
  paused: { label: 'Paused', tone: 'warning' },
}

export const grantComplianceMeta: Record<
  GrantComplianceStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' }
> = {
  compliant: { label: 'Compliant', tone: 'success' },
  'review-due': { label: 'Review Due', tone: 'warning' },
  'at-risk': { label: 'At Risk', tone: 'danger' },
  closed: { label: 'Closed', tone: 'neutral' },
}

/** Formats a numeric donation, grant, or campaign budget value using currency formatting. */
export function formatNonprofitCurrency(
  amount: number,
  locale = 'en-US',
  currency = 'USD',
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount)
}

/** Formats a nonprofit registration identifier (US EIN or Brazilian CNPJ). */
export function formatCharityTaxId(raw: string, scheme: CharityTaxIdScheme = 'ein'): string {
  const digits = raw.replace(/\D/g, '')
  if (scheme === 'cnpj') {
    if (digits.length !== 14) {
      return raw.trim()
    }
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12, 14)}`
  }

  if (digits.length !== 9) {
    return raw.trim()
  }
  return `${digits.slice(0, 2)}-${digits.slice(2, 9)}`
}

/** Formats a standardized donation receipt reference code (e.g. NP-2026-000124). */
export function formatDonorReceiptCode(prefix: string, year: number, sequence: number): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9]/g, '').toUpperCase() || 'NP'
  const safeYear = Math.max(1900, Math.floor(year))
  const safeSequence = Math.max(0, Math.floor(sequence))
  return `${cleanPrefix}-${safeYear}-${String(safeSequence).padStart(6, '0')}`
}

/** Computes campaign funding progress percentage, remaining gap, and goal attainment state. */
export function calculateCampaignProgress(
  raisedAmount: number,
  goalAmount: number,
): ImpactMetricProgress {
  const safeRaised = Number.isFinite(raisedAmount) ? Math.max(0, raisedAmount) : 0
  const safeGoal = Number.isFinite(goalAmount) ? Math.max(0, goalAmount) : 0

  if (safeGoal === 0) {
    return {
      raisedAmount: safeRaised,
      goalAmount: 0,
      percentFunded: 0,
      remainingAmount: 0,
      isGoalReached: false,
    }
  }

  const percentFunded = Number(((safeRaised / safeGoal) * 100).toFixed(1))
  const remainingAmount = Number(Math.max(0, safeGoal - safeRaised).toFixed(2))
  return {
    raisedAmount: safeRaised,
    goalAmount: safeGoal,
    percentFunded,
    remainingAmount,
    isGoalReached: safeRaised >= safeGoal,
  }
}

/** Builds a structured JSON payload for verifiable donation receipts and ledger audits. */
export function buildDonationReceiptPayload(params: DonationReceiptPayloadInput): string {
  return JSON.stringify({
    receiptCode: params.receiptCode.trim().toUpperCase(),
    donor: params.donorName,
    organization: params.organizationName,
    taxId: formatCharityTaxId(params.taxId, params.taxIdScheme ?? 'ein'),
    cause: params.cause,
    causeLabel: impactCauseMeta[params.cause].label,
    frequency: params.frequency,
    status: params.status,
    amount: Number(Math.max(0, params.amount).toFixed(2)),
    donatedAt: params.donatedAt,
  })
}

/** Builds a readable multi-line social impact summary for a fundraising campaign. */
export function buildCampaignImpactSummary(summary: CampaignImpactSummaryInput): string {
  const causeLabel = impactCauseMeta[summary.cause].label
  const statusLabel = campaignStatusMeta[summary.status].label
  const progress = calculateCampaignProgress(summary.raisedAmount, summary.goalAmount)

  return [
    `Campaign: ${summary.campaignTitle} (${summary.organizationName})`,
    `Cause: ${causeLabel} | Status: ${statusLabel}`,
    `Funding: ${formatNonprofitCurrency(progress.raisedAmount)} raised of ${formatNonprofitCurrency(progress.goalAmount)} (${progress.percentFunded}%)`,
    `Community: ${summary.donorCount} donors | ${summary.beneficiariesReached} beneficiaries reached`,
  ].join('\n')
}

/** Builds a sanitized WhatsApp deep link for donor outreach and receipt follow-ups. */
export function buildDonorOutreachUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export const NonprofitDomain = {
  id: 'nonprofit',
  name: 'Nonprofits, Donations & Social Impact',
  donationFrequencyMeta,
  donationStatusMeta,
  impactCauseMeta,
  campaignStatusMeta,
  grantComplianceMeta,
  formatNonprofitCurrency,
  formatCharityTaxId,
  formatDonorReceiptCode,
  calculateCampaignProgress,
  buildDonationReceiptPayload,
  buildCampaignImpactSummary,
  buildDonorOutreachUrl,
} as const
