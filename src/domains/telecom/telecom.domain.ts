export type TelecomSemanticTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger'

export type TelecomPlanCategory =
  'mobile-postpaid' | 'mobile-prepaid' | 'fiber-broadband' | 'esim-travel' | 'corporate-trunk'

export type EsimProfileStatus =
  'available' | 'pending-download' | 'installed' | 'active' | 'suspended' | 'revoked'

export type LineConnectivityStatus = 'connected' | 'roaming' | 'throttled' | 'suspended' | 'offline'

export type TelecomInvoiceStatus = 'paid' | 'pending' | 'overdue' | 'auto-debit' | 'contested'

export interface TelecomPlanCategoryMetaEntry {
  label: string
  description: string
  tone: TelecomSemanticTone
}

export interface EsimStatusMetaEntry {
  label: string
  description: string
  tone: TelecomSemanticTone
  stepOrder: number
}

export interface LineStatusMetaEntry {
  label: string
  description: string
  tone: TelecomSemanticTone
}

export interface TelecomInvoiceStatusMetaEntry {
  label: string
  tone: TelecomSemanticTone
}

export const telecomPlanCategoryMeta: Record<TelecomPlanCategory, TelecomPlanCategoryMetaEntry> = {
  'mobile-postpaid': {
    label: 'Postpaid Mobile',
    description: 'Monthly recurring voice, SMS, and high-speed 5G data bundle.',
    tone: 'primary',
  },
  'mobile-prepaid': {
    label: 'Prepaid Flex',
    description: 'On-demand top-ups with validity window and zero commitment.',
    tone: 'neutral',
  },
  'fiber-broadband': {
    label: 'Fiber Broadband',
    description: 'Dedicated symmetrical FTTH internet with managed Wi-Fi router.',
    tone: 'success',
  },
  'esim-travel': {
    label: 'Travel eSIM',
    description: 'Instant digital SIM profile for international roaming data.',
    tone: 'primary',
  },
  'corporate-trunk': {
    label: 'Enterprise SIP & Data',
    description: 'Multi-line corporate fleet pool with SLA priority support.',
    tone: 'warning',
  },
}

export const esimStatusMeta: Record<EsimProfileStatus, EsimStatusMetaEntry> = {
  available: {
    label: 'Ready to Activate',
    description: 'eSIM profile allocated and ready for QR code provisioning.',
    tone: 'neutral',
    stepOrder: 1,
  },
  'pending-download': {
    label: 'Awaiting Device Scan',
    description: 'Activation code issued; waiting for subscriber handset download.',
    tone: 'warning',
    stepOrder: 2,
  },
  installed: {
    label: 'Profile Installed',
    description: 'eSIM downloaded to handset; carrier network attach pending.',
    tone: 'primary',
    stepOrder: 3,
  },
  active: {
    label: 'Active',
    description: 'eSIM profile enabled and registered on the mobile network.',
    tone: 'success',
    stepOrder: 4,
  },
  suspended: {
    label: 'Suspended',
    description: 'Temporarily paused due to billing hold or lost-device lock.',
    tone: 'warning',
    stepOrder: 4,
  },
  revoked: {
    label: 'Revoked',
    description: 'Profile permanently deactivated and cannot be reinstalled.',
    tone: 'danger',
    stepOrder: 5,
  },
}

export const lineStatusMeta: Record<LineConnectivityStatus, LineStatusMetaEntry> = {
  connected: {
    label: '5G / LTE Connected',
    description: 'Full-speed network registration and active data session.',
    tone: 'success',
  },
  roaming: {
    label: 'International Roaming',
    description: 'Registered on partner carrier outside home coverage area.',
    tone: 'primary',
  },
  throttled: {
    label: 'Reduced Speed',
    description: 'Monthly high-speed quota reached; reduced throughput active.',
    tone: 'warning',
  },
  suspended: {
    label: 'Line Suspended',
    description: 'Outgoing services paused until account balance is regularized.',
    tone: 'danger',
  },
  offline: {
    label: 'Disconnected',
    description: 'No active carrier signaling session detected.',
    tone: 'neutral',
  },
}

export const telecomInvoiceStatusMeta: Record<TelecomInvoiceStatus, TelecomInvoiceStatusMetaEntry> =
  {
    paid: { label: 'Paid', tone: 'success' },
    pending: { label: 'Open', tone: 'primary' },
    overdue: { label: 'Overdue', tone: 'danger' },
    'auto-debit': { label: 'Auto-Debit Scheduled', tone: 'success' },
    contested: { label: 'Under Dispute', tone: 'warning' },
  }

// Reuse Intl.NumberFormat instances across calls to avoid per-call allocation overhead.
const brlTelecomCurrencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const dataVolumeFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
})

/** Formats a numeric telecom plan fee, recharge, or invoice total in Brazilian Real (BRL). */
export function formatTelecomCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0
  return brlTelecomCurrencyFormatter.format(safeAmount)
}

/** Formats a data quota in gigabytes (or megabytes when below 1 GB). */
export function formatDataAllowance(gb: number): string {
  if (!Number.isFinite(gb) || gb < 0) {
    return 'Unlimited'
  }
  if (gb > 0 && gb < 1) {
    const mb = Math.round(gb * 1024)
    return `${mb} MB`
  }
  return `${dataVolumeFormatter.format(gb)} GB`
}

/** Formats an ICCID (19-20 digits) into readable 4-digit groups for verification. */
export function formatIccid(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return ''
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

/** Normalizes a 32-character hexadecimal eSIM EID identifier to uppercase without separators. */
export function normalizeEid(raw: string): string {
  return raw.replace(/[^a-fA-F0-9]/g, '').toUpperCase()
}

/** Formats a Brazilian MSISDN phone identifier into human-readable international or local format. */
export function formatMsisdn(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.length === 13 && digits.startsWith('55')) {
    return `+55 (${digits.slice(2, 4)}) ${digits.slice(4, 9)}-${digits.slice(9, 13)}`
  }
  if (digits.length === 12 && digits.startsWith('55')) {
    return `+55 (${digits.slice(2, 4)}) ${digits.slice(4, 8)}-${digits.slice(8, 12)}`
  }
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6, 10)}`
  }
  return raw.trim()
}

/** Normalizes a telecom billing account identifier into ACC-XXXX-XXXX notation. */
export function formatTelecomAccountNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.length >= 8) {
    const tail = digits.slice(-8)
    return `ACC-${tail.slice(0, 4)}-${tail.slice(4, 8)}`
  }
  const clean = raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  return clean ? `ACC-${clean}` : ''
}

/** Builds a GSMA SGP.22 LPA activation URI string for eSIM QR code generation. */
export function buildEsimLpaUri(smdpAddress: string, activationCode: string): string {
  const cleanHost = smdpAddress
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '')
  const cleanCode = activationCode.trim()
  return `LPA:1$${cleanHost}$${cleanCode}`
}

export interface EsimActivationPayloadInput {
  subscriberName: string
  iccid: string
  eid: string
  smdpAddress: string
  activationCode: string
  msisdn: string
  planName: string
  status: EsimProfileStatus
}

export interface EsimActivationPayload {
  subscriberName: string
  iccidFormatted: string
  eidNormalized: string
  msisdnFormatted: string
  lpaUri: string
  planName: string
  status: EsimProfileStatus
  statusLabel: string
  tone: TelecomSemanticTone
  stepOrder: number
  accessibleSummary: string
}

/** Builds a structured, monomorphic eSIM provisioning payload with normalized identifiers. */
export function buildEsimActivationPayload(
  input: EsimActivationPayloadInput,
): EsimActivationPayload {
  const meta = esimStatusMeta[input.status]
  const iccidFormatted = formatIccid(input.iccid)
  const eidNormalized = normalizeEid(input.eid)
  const msisdnFormatted = formatMsisdn(input.msisdn)
  const lpaUri = buildEsimLpaUri(input.smdpAddress, input.activationCode)

  const accessibleSummary = [
    `eSIM for ${input.subscriberName}`,
    `Line ${msisdnFormatted}`,
    `Plan ${input.planName}`,
    `Status: ${meta.label}`,
    `ICCID ${iccidFormatted}`,
  ].join(' | ')

  return {
    subscriberName: input.subscriberName.trim(),
    iccidFormatted,
    eidNormalized,
    msisdnFormatted,
    lpaUri,
    planName: input.planName,
    status: input.status,
    statusLabel: meta.label,
    tone: meta.tone,
    stepOrder: meta.stepOrder,
    accessibleSummary,
  }
}

export interface TelecomPlanSummaryInput {
  planName: string
  category: TelecomPlanCategory
  monthlyFee: number
  dataAllowanceGb: number
  dataUsedGb: number
  includedMinutes: number | null
  esimEnabled: boolean
  billingCycleEnd: string
}

export interface TelecomUsageSummary {
  planName: string
  category: TelecomPlanCategory
  categoryLabel: string
  tone: TelecomSemanticTone
  dataAllowanceGb: number
  dataUsedGb: number
  remainingDataGb: number
  usagePercent: number
  isNearLimit: boolean
  isOverLimit: boolean
  includedMinutes: number | null
  esimEnabled: boolean
  billingCycleEnd: string
  monthlyFeeFormatted: string
  accessibleSummary: string
}

/** Builds a plan consumption summary with threshold flags and screen-reader-ready text. */
export function buildTelecomUsageSummary(input: TelecomPlanSummaryInput): TelecomUsageSummary {
  const categoryMeta = telecomPlanCategoryMeta[input.category]
  const allowance = Math.max(0, input.dataAllowanceGb)
  const used = Math.max(0, input.dataUsedGb)
  const remainingDataGb = Number(Math.max(0, allowance - used).toFixed(2))
  const usagePercent =
    allowance > 0 ? Number(Math.min(999, (used / allowance) * 100).toFixed(1)) : 0
  const isOverLimit = allowance > 0 && used > allowance
  const isNearLimit = !isOverLimit && usagePercent >= 80
  const monthlyFeeFormatted = formatTelecomCurrency(input.monthlyFee)

  const tone: TelecomSemanticTone = isOverLimit
    ? 'danger'
    : isNearLimit
      ? 'warning'
      : categoryMeta.tone

  const accessibleSummary = [
    `${input.planName} (${categoryMeta.label})`,
    `Used ${formatDataAllowance(used)} of ${formatDataAllowance(allowance)} (${usagePercent}%)`,
    `Remaining ${formatDataAllowance(remainingDataGb)}`,
    `Monthly fee ${monthlyFeeFormatted}`,
    `Cycle ends ${input.billingCycleEnd}`,
  ].join(' | ')

  return {
    planName: input.planName,
    category: input.category,
    categoryLabel: categoryMeta.label,
    tone,
    dataAllowanceGb: allowance,
    dataUsedGb: used,
    remainingDataGb,
    usagePercent,
    isNearLimit,
    isOverLimit,
    includedMinutes: input.includedMinutes,
    esimEnabled: input.esimEnabled,
    billingCycleEnd: input.billingCycleEnd,
    monthlyFeeFormatted,
    accessibleSummary,
  }
}

export interface TelecomInvoiceSummaryInput {
  invoiceId: string
  accountNumber: string
  customerName: string
  dueDate: string
  basePlanAmount: number
  roamingCharges: number
  addOnCharges: number
  discountAmount: number
  status: TelecomInvoiceStatus
}

export interface TelecomInvoiceSummary {
  invoiceId: string
  accountNumberFormatted: string
  customerName: string
  dueDate: string
  subtotalAmount: number
  discountAmount: number
  totalAmount: number
  totalFormatted: string
  status: TelecomInvoiceStatus
  statusLabel: string
  tone: TelecomSemanticTone
  accessibleSummary: string
}

/** Calculates telecom invoice totals and builds an accessible billing summary. */
export function buildTelecomInvoiceSummary(
  input: TelecomInvoiceSummaryInput,
): TelecomInvoiceSummary {
  const statusMeta = telecomInvoiceStatusMeta[input.status]
  const accountNumberFormatted = formatTelecomAccountNumber(input.accountNumber)
  const subtotalAmount = Number(
    (
      Math.max(0, input.basePlanAmount) +
      Math.max(0, input.roamingCharges) +
      Math.max(0, input.addOnCharges)
    ).toFixed(2),
  )
  const discountAmount = Math.max(0, Number(input.discountAmount.toFixed(2)))
  const totalAmount = Number(Math.max(0, subtotalAmount - discountAmount).toFixed(2))
  const totalFormatted = formatTelecomCurrency(totalAmount)

  const accessibleSummary = [
    `Invoice ${input.invoiceId}`,
    `Account ${accountNumberFormatted}`,
    `Customer ${input.customerName}`,
    `Total ${totalFormatted}`,
    `Due ${input.dueDate}`,
    `Status: ${statusMeta.label}`,
  ].join(' | ')

  return {
    invoiceId: input.invoiceId,
    accountNumberFormatted,
    customerName: input.customerName,
    dueDate: input.dueDate,
    subtotalAmount,
    discountAmount,
    totalAmount,
    totalFormatted,
    status: input.status,
    statusLabel: statusMeta.label,
    tone: statusMeta.tone,
    accessibleSummary,
  }
}

export const TelecomDomain = {
  telecomPlanCategoryMeta,
  esimStatusMeta,
  lineStatusMeta,
  telecomInvoiceStatusMeta,
  formatTelecomCurrency,
  formatDataAllowance,
  formatIccid,
  normalizeEid,
  formatMsisdn,
  formatTelecomAccountNumber,
  buildEsimLpaUri,
  buildEsimActivationPayload,
  buildTelecomUsageSummary,
  buildTelecomInvoiceSummary,
} as const
