export type LogisticsTone = 'neutral' | 'primary' | 'warning' | 'danger' | 'success'

export type ShipmentStatus =
  | 'label-created'
  | 'picked-up'
  | 'in-transit'
  | 'out-for-delivery'
  | 'delivered'
  | 'exception'
  | 'returned'

export type FreightMode = 'road' | 'air' | 'sea' | 'rail' | 'express-courier'

export type CargoCategory = 'parcel' | 'palletized' | 'refrigerated' | 'hazardous' | 'bulk'

export type DeliveryPriority = 'standard' | 'express' | 'same-day' | 'scheduled'

export interface TrackingCheckpoint {
  timestamp: string
  location: string
  status: ShipmentStatus
  description: string
}

export interface FreightQuoteSummary {
  carrierName: string
  trackingCode: string
  mode: FreightMode
  cargoCategory: CargoCategory
  priority: DeliveryPriority
  originPostalCode: string
  destinationPostalCode: string
  weightKg: number
  declaredValue: number
  freightCost: number
  estimatedDays: number
  status: ShipmentStatus
}

export interface TrackingManifestPayload {
  trackingCode: string
  status: ShipmentStatus
  statusLabel: string
  mode: FreightMode
  cargoCategory: CargoCategory
  originPostalCode: string
  destinationPostalCode: string
  weightKg: number
  checkpointCount: number
  latestCheckpoint: TrackingCheckpoint | null
}

/**
 * Semantic status metadata for parcel and freight tracking.
 * Pairs semantic tones with descriptive labels so UI indicators never rely on color alone.
 */
export const shipmentStatusMeta: Record<
  ShipmentStatus,
  {
    label: string
    description: string
    tone: LogisticsTone
    stepIndex: number
    isTerminal: boolean
  }
> = {
  'label-created': {
    label: 'Label created',
    description: 'Shipment registered and awaiting carrier pickup.',
    tone: 'neutral',
    stepIndex: 0,
    isTerminal: false,
  },
  'picked-up': {
    label: 'Picked up',
    description: 'Cargo collected from origin facility by the carrier.',
    tone: 'primary',
    stepIndex: 1,
    isTerminal: false,
  },
  'in-transit': {
    label: 'In transit',
    description: 'Moving between regional sorting hubs toward destination.',
    tone: 'primary',
    stepIndex: 2,
    isTerminal: false,
  },
  'out-for-delivery': {
    label: 'Out for delivery',
    description: 'Assigned to last-mile courier for final drop-off.',
    tone: 'warning',
    stepIndex: 3,
    isTerminal: false,
  },
  delivered: {
    label: 'Delivered',
    description: 'Proof of delivery confirmed at the destination address.',
    tone: 'success',
    stepIndex: 4,
    isTerminal: true,
  },
  exception: {
    label: 'Delivery exception',
    description: 'Transit hold due to address issue, customs review, or weather.',
    tone: 'danger',
    stepIndex: 2,
    isTerminal: false,
  },
  returned: {
    label: 'Returned to sender',
    description: 'Shipment routed back to origin after failed delivery attempts.',
    tone: 'neutral',
    stepIndex: 4,
    isTerminal: true,
  },
}

/** Metadata for freight transport modes with typical domestic lead times. */
export const freightModeMeta: Record<
  FreightMode,
  {
    label: string
    description: string
    tone: 'neutral' | 'primary' | 'warning' | 'success'
    averageLeadDays: number
  }
> = {
  road: {
    label: 'Road freight',
    description: 'Linehaul and LTL/FTL highway distribution.',
    tone: 'primary',
    averageLeadDays: 4,
  },
  air: {
    label: 'Air cargo',
    description: 'Priority airport-to-airport corridor with tight SLAs.',
    tone: 'warning',
    averageLeadDays: 1,
  },
  sea: {
    label: 'Maritime freight',
    description: 'Containerized coastal or international port transport.',
    tone: 'neutral',
    averageLeadDays: 14,
  },
  rail: {
    label: 'Rail freight',
    description: 'High-capacity intermodal rail corridor for heavy loads.',
    tone: 'success',
    averageLeadDays: 6,
  },
  'express-courier': {
    label: 'Express courier',
    description: 'Dedicated urban and regional parcel delivery.',
    tone: 'success',
    averageLeadDays: 1,
  },
}

/** Metadata for cargo handling categories and regulatory compliance flags. */
export const cargoCategoryMeta: Record<
  CargoCategory,
  {
    label: string
    description: string
    tone: LogisticsTone
    requiresSpecialHandling: boolean
  }
> = {
  parcel: {
    label: 'Standard parcel',
    description: 'Boxed or bagged individual packages up to 30 kg.',
    tone: 'neutral',
    requiresSpecialHandling: false,
  },
  palletized: {
    label: 'Palletized freight',
    description: 'Unitized loads requiring forklift or dock access.',
    tone: 'primary',
    requiresSpecialHandling: false,
  },
  refrigerated: {
    label: 'Cold chain',
    description: 'Temperature-controlled cargo with continuous telemetry.',
    tone: 'success',
    requiresSpecialHandling: true,
  },
  hazardous: {
    label: 'Hazardous material',
    description: 'Regulated goods requiring certified carrier and manifest.',
    tone: 'danger',
    requiresSpecialHandling: true,
  },
  bulk: {
    label: 'Bulk cargo',
    description: 'Unpackaged dry or liquid freight billed by tonnage.',
    tone: 'warning',
    requiresSpecialHandling: true,
  },
}

/** Metadata for delivery priority tiers and target SLA windows in hours. */
export const deliveryPriorityMeta: Record<
  DeliveryPriority,
  { label: string; tone: 'neutral' | 'primary' | 'warning' | 'success'; slaHours: number }
> = {
  standard: { label: 'Standard', tone: 'neutral', slaHours: 96 },
  express: { label: 'Express', tone: 'primary', slaHours: 48 },
  'same-day': { label: 'Same-day', tone: 'warning', slaHours: 12 },
  scheduled: { label: 'Scheduled window', tone: 'success', slaHours: 72 },
}

const defaultCurrencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const weightFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
})

/** Formats a numeric freight fee or declared cargo value in currency (defaults to BRL). */
export function formatLogisticsCurrency(
  amount: number,
  locale = 'pt-BR',
  currency = 'BRL',
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0
  if (locale === 'pt-BR' && currency === 'BRL') {
    return defaultCurrencyFormatter.format(safeAmount)
  }
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(safeAmount)
}

/**
 * Formats an 8-digit Brazilian postal code (CEP) as `00000-000`.
 * Returns the original string trimmed when fewer than 8 digits are provided.
 */
export function formatPostalCode(raw: string): string {
  const trimmed = raw.trim()
  const digits = trimmed.replace(/\D/g, '').slice(0, 8)
  if (digits.length < 8) {
    return trimmed
  }
  return `${digits.slice(0, 5)}-${digits.slice(5, 8)}`
}

/**
 * Normalizes a shipment tracking or AWB identifier to uppercase.
 * Formats 13-character postal codes (`AA123456789BB`) as `AA 123 456 789 BB`.
 */
export function formatTrackingCode(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  if (/^[A-Z]{2}\d{9}[A-Z]{2}$/.test(cleaned)) {
    return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8, 11)} ${cleaned.slice(11, 13)}`
  }
  return cleaned
}

/** Formats cargo weight in kilograms (`kg`) or metric tons (`t`) for readable dispatch tables. */
export function formatCargoWeight(weightKg: number): string {
  const safeWeight = Number.isFinite(weightKg) ? Math.max(0, weightKg) : 0
  if (safeWeight >= 1000) {
    return `${weightFormatter.format(safeWeight / 1000)} t`
  }
  return `${weightFormatter.format(safeWeight)} kg`
}

/** Computes volumetric weight in kilograms using standard dimensional divisor rules. */
export function calculateVolumetricWeight(
  lengthCm: number,
  widthCm: number,
  heightCm: number,
  divisor = 6000,
): number {
  if (lengthCm <= 0 || widthCm <= 0 || heightCm <= 0 || divisor <= 0) {
    return 0
  }
  return Number(((lengthCm * widthCm * heightCm) / divisor).toFixed(2))
}

/**
 * Builds a structured JSON manifest payload for QR labels or tracking webhooks.
 * Maintains a fixed object shape for predictable serialization and V8 optimization.
 */
export function buildTrackingManifestPayload(params: {
  trackingCode: string
  status: ShipmentStatus
  mode: FreightMode
  cargoCategory: CargoCategory
  originPostalCode: string
  destinationPostalCode: string
  weightKg: number
  checkpoints?: readonly TrackingCheckpoint[]
}): string {
  const checkpoints = params.checkpoints ?? []
  const latestCheckpoint = checkpoints.length > 0 ? checkpoints[checkpoints.length - 1] : null

  const payload: TrackingManifestPayload = {
    trackingCode: formatTrackingCode(params.trackingCode),
    status: params.status,
    statusLabel: shipmentStatusMeta[params.status].label,
    mode: params.mode,
    cargoCategory: params.cargoCategory,
    originPostalCode: formatPostalCode(params.originPostalCode),
    destinationPostalCode: formatPostalCode(params.destinationPostalCode),
    weightKg: Number.isFinite(params.weightKg) ? Math.max(0, params.weightKg) : 0,
    checkpointCount: checkpoints.length,
    latestCheckpoint,
  }

  return JSON.stringify(payload)
}

/** Builds a concise, human-readable freight dispatch summary for confirmation panels or messaging. */
export function buildFreightDispatchSummary(summary: FreightQuoteSummary): string {
  const statusLabel = shipmentStatusMeta[summary.status].label
  const modeLabel = freightModeMeta[summary.mode].label
  const cargoLabel = cargoCategoryMeta[summary.cargoCategory].label
  const priorityLabel = deliveryPriorityMeta[summary.priority].label
  const origin = formatPostalCode(summary.originPostalCode)
  const destination = formatPostalCode(summary.destinationPostalCode)
  const tracking = formatTrackingCode(summary.trackingCode)

  return [
    `Carrier: ${summary.carrierName} (${tracking})`,
    `Status: ${statusLabel}`,
    `Route: ${origin} -> ${destination}`,
    `Service: ${modeLabel} | ${priorityLabel} | ${cargoLabel}`,
    `Weight: ${formatCargoWeight(summary.weightKg)} | Declared value: ${formatLogisticsCurrency(summary.declaredValue)}`,
    `Freight quote: ${formatLogisticsCurrency(summary.freightCost)} (ETA: ${summary.estimatedDays} day(s))`,
  ].join('\n')
}

export const LogisticsDomain = {
  id: 'logistics',
  name: 'Logistics, Freight & Parcel Tracking',
  shipmentStatusMeta,
  freightModeMeta,
  cargoCategoryMeta,
  deliveryPriorityMeta,
  formatLogisticsCurrency,
  formatPostalCode,
  formatTrackingCode,
  formatCargoWeight,
  calculateVolumetricWeight,
  buildTrackingManifestPayload,
  buildFreightDispatchSummary,
} as const
