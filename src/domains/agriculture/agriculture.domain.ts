export type AgricultureTone = 'neutral' | 'primary' | 'warning' | 'danger' | 'success'

export type CropCycleStage =
  'soil-prep' | 'planting' | 'vegetative' | 'flowering' | 'harvesting' | 'post-harvest'

export type CommodityType = 'soybean' | 'corn' | 'coffee' | 'sugarcane' | 'cotton' | 'wheat'

export type CooperativeSettlementStatus =
  'pending-grading' | 'moisture-adjustment' | 'approved' | 'settled' | 'quarantined'

export type SiloLotQualityGrade = 'export-a' | 'standard-b' | 'industrial-c' | 'rejected'

export interface NetGrainWeightBreakdown {
  grossWeightKg: number
  moistureDiscountKg: number
  impurityDiscountKg: number
  netWeightKg: number
}

export interface CropLotDeliverySummary {
  lotCode: string
  cooperativeName: string
  producerName: string
  carRegistration: string
  commodity: CommodityType
  stage: CropCycleStage
  settlementStatus: CooperativeSettlementStatus
  qualityGrade: SiloLotQualityGrade
  grossWeightKg: number
  moisturePercent: number
  impurityPercent: number
  pricePerBag: number
}

export interface CooperativeLotPayload {
  lotCode: string
  cooperativeName: string
  carRegistration: string
  commodity: CommodityType
  commodityLabel: string
  qualityGrade: SiloLotQualityGrade
  qualityLabel: string
  settlementStatus: CooperativeSettlementStatus
  settlementLabel: string
  netWeightKg: number
  totalBags: number
}

/**
 * Semantic crop phenology and field lifecycle stages.
 * Combines semantic tones with descriptive labels and sequential step indexes.
 */
export const cropCycleStageMeta: Record<
  CropCycleStage,
  { label: string; description: string; tone: AgricultureTone; stepIndex: number }
> = {
  'soil-prep': {
    label: 'Soil preparation',
    description: 'Liming, fertilization, and conservation tillage before seeding.',
    tone: 'neutral',
    stepIndex: 0,
  },
  planting: {
    label: 'Planting',
    description: 'Seed drilling and starter input application across plots.',
    tone: 'primary',
    stepIndex: 1,
  },
  vegetative: {
    label: 'Vegetative growth',
    description: 'Canopy establishment, pest scouting, and side-dress nutrition.',
    tone: 'primary',
    stepIndex: 2,
  },
  flowering: {
    label: 'Flowering & grain fill',
    description: 'Reproductive window with heightened water and disease monitoring.',
    tone: 'warning',
    stepIndex: 3,
  },
  harvesting: {
    label: 'Harvesting',
    description: 'Active combine operations and grain cart transfer to trucks.',
    tone: 'success',
    stepIndex: 4,
  },
  'post-harvest': {
    label: 'Post-harvest storage',
    description: 'Silo drying, cleaning, grading, and cooperative settlement.',
    tone: 'success',
    stepIndex: 5,
  },
}

/** Reference metadata for major agribusiness commodities, standard bag weights, and moisture ceilings. */
export const commodityTypeMeta: Record<
  CommodityType,
  {
    label: string
    unitLabel: string
    standardBagKg: number
    maxMoisturePercent: number
    tone: 'neutral' | 'primary' | 'warning' | 'success'
  }
> = {
  soybean: {
    label: 'Soybean',
    unitLabel: '60 kg bag',
    standardBagKg: 60,
    maxMoisturePercent: 14,
    tone: 'success',
  },
  corn: {
    label: 'Corn',
    unitLabel: '60 kg bag',
    standardBagKg: 60,
    maxMoisturePercent: 14,
    tone: 'warning',
  },
  coffee: {
    label: 'Arabica coffee',
    unitLabel: '60 kg bag',
    standardBagKg: 60,
    maxMoisturePercent: 12,
    tone: 'primary',
  },
  sugarcane: {
    label: 'Sugarcane',
    unitLabel: 'metric ton',
    standardBagKg: 1000,
    maxMoisturePercent: 72,
    tone: 'success',
  },
  cotton: {
    label: 'Cotton lint',
    unitLabel: '15 kg arroba',
    standardBagKg: 15,
    maxMoisturePercent: 12,
    tone: 'neutral',
  },
  wheat: {
    label: 'Wheat',
    unitLabel: '60 kg bag',
    standardBagKg: 60,
    maxMoisturePercent: 13,
    tone: 'warning',
  },
}

/** Metadata for cooperative grain reception and financial settlement stages. */
export const cooperativeSettlementMeta: Record<
  CooperativeSettlementStatus,
  { label: string; description: string; tone: AgricultureTone }
> = {
  'pending-grading': {
    label: 'Pending grading',
    description: 'Sample drawn at weighbridge; laboratory classification in progress.',
    tone: 'neutral',
  },
  'moisture-adjustment': {
    label: 'Moisture adjustment',
    description: 'Drying and impurity discounts calculated prior to silo intake.',
    tone: 'warning',
  },
  approved: {
    label: 'Approved for intake',
    description: 'Lot classified and credited to producer cooperative balance.',
    tone: 'primary',
  },
  settled: {
    label: 'Settled',
    description: 'Contract liquidated and net proceeds transferred to producer.',
    tone: 'success',
  },
  quarantined: {
    label: 'Quarantined',
    description: 'Lot held for phytosanitary or mycotoxin re-inspection.',
    tone: 'danger',
  },
}

/** Metadata for silo lot quality classification grades. */
export const siloQualityGradeMeta: Record<
  SiloLotQualityGrade,
  { label: string; description: string; tone: 'success' | 'primary' | 'warning' | 'danger' }
> = {
  'export-a': {
    label: 'Export Grade A',
    description: 'Meets international port specifications with minimal defects.',
    tone: 'success',
  },
  'standard-b': {
    label: 'Standard Grade B',
    description: 'Commercial domestic milling and crushing grade.',
    tone: 'primary',
  },
  'industrial-c': {
    label: 'Industrial Grade C',
    description: 'Routed to feed or industrial processing after discounts.',
    tone: 'warning',
  },
  rejected: {
    label: 'Rejected',
    description: 'Exceeds contamination or damage thresholds for storage.',
    tone: 'danger',
  },
}

const defaultCurrencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const rateFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
})

/** Formats a commodity price or settlement amount in currency (defaults to BRL). */
export function formatAgricultureCurrency(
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
 * Formats a Brazilian CAR (Cadastro Ambiental Rural) identifier as `UF-0000000-XXXX...`
 * when 41 alphanumeric characters are provided (2-letter state + 7-digit municipality + 32-char hash).
 */
export function formatCarRegistration(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  if (/^[A-Z]{2}\d{7}[A-F0-9]{32}$/.test(cleaned)) {
    return `${cleaned.slice(0, 2)}-${cleaned.slice(2, 9)}-${cleaned.slice(9)}`
  }
  return raw.trim().toUpperCase()
}

/** Formats crop productivity per hectare (e.g., `62.5 bags/ha` or `3,750 kg/ha`). */
export function formatYieldRate(
  totalKilograms: number,
  hectares: number,
  bagWeightKg?: number,
): string {
  if (!Number.isFinite(totalKilograms) || !Number.isFinite(hectares) || hectares <= 0) {
    return bagWeightKg ? '0.0 bags/ha' : '0.0 kg/ha'
  }
  const safeKg = Math.max(0, totalKilograms)
  if (bagWeightKg && bagWeightKg > 0) {
    const bagsPerHectare = safeKg / bagWeightKg / hectares
    return `${rateFormatter.format(bagsPerHectare)} bags/ha`
  }
  return `${rateFormatter.format(safeKg / hectares)} kg/ha`
}

/**
 * Computes net grain weight after applying cooperative impurity and excess-moisture discounts.
 * Maintains a fixed return shape for predictable V8 hidden classes.
 */
export function calculateNetGrainWeight(
  grossWeightKg: number,
  moisturePercent: number,
  maxMoisturePercent: number,
  impurityPercent: number,
): NetGrainWeightBreakdown {
  const safeGross = Number.isFinite(grossWeightKg) ? Math.max(0, grossWeightKg) : 0
  const safeImpurityRate = Number.isFinite(impurityPercent)
    ? Math.min(100, Math.max(0, impurityPercent))
    : 0
  const impurityDiscountKg = Number(((safeGross * safeImpurityRate) / 100).toFixed(2))
  const weightAfterImpurity = Math.max(0, safeGross - impurityDiscountKg)

  const excessMoisture =
    Number.isFinite(moisturePercent) && Number.isFinite(maxMoisturePercent)
      ? Math.max(0, moisturePercent - maxMoisturePercent)
      : 0
  const moistureDenominator = Math.max(1, 100 - maxMoisturePercent)
  const moistureDiscountKg = Number(
    ((weightAfterImpurity * excessMoisture) / moistureDenominator).toFixed(2),
  )
  const netWeightKg = Number(Math.max(0, weightAfterImpurity - moistureDiscountKg).toFixed(2))

  return {
    grossWeightKg: safeGross,
    moistureDiscountKg,
    impurityDiscountKg,
    netWeightKg,
  }
}

/** Builds a structured JSON payload for cooperative silo receipts and lot traceability. */
export function buildCooperativeLotPayload(params: {
  lotCode: string
  cooperativeName: string
  carRegistration: string
  commodity: CommodityType
  qualityGrade: SiloLotQualityGrade
  settlementStatus: CooperativeSettlementStatus
  netWeightKg: number
  totalBags: number
}): string {
  const payload: CooperativeLotPayload = {
    lotCode: params.lotCode.trim().toUpperCase(),
    cooperativeName: params.cooperativeName.trim(),
    carRegistration: formatCarRegistration(params.carRegistration),
    commodity: params.commodity,
    commodityLabel: commodityTypeMeta[params.commodity].label,
    qualityGrade: params.qualityGrade,
    qualityLabel: siloQualityGradeMeta[params.qualityGrade].label,
    settlementStatus: params.settlementStatus,
    settlementLabel: cooperativeSettlementMeta[params.settlementStatus].label,
    netWeightKg: Number.isFinite(params.netWeightKg) ? Math.max(0, params.netWeightKg) : 0,
    totalBags: Number.isFinite(params.totalBags) ? Math.max(0, params.totalBags) : 0,
  }

  return JSON.stringify(payload)
}

/** Builds a multi-line cooperative delivery and settlement summary with calculated net grain weight. */
export function buildHarvestSettlementSummary(summary: CropLotDeliverySummary): string {
  const commodityMeta = commodityTypeMeta[summary.commodity]
  const stageMeta = cropCycleStageMeta[summary.stage]
  const gradeMeta = siloQualityGradeMeta[summary.qualityGrade]
  const settlementMeta = cooperativeSettlementMeta[summary.settlementStatus]
  const weights = calculateNetGrainWeight(
    summary.grossWeightKg,
    summary.moisturePercent,
    commodityMeta.maxMoisturePercent,
    summary.impurityPercent,
  )
  const totalBags = Number((weights.netWeightKg / commodityMeta.standardBagKg).toFixed(2))
  const estimatedValue = totalBags * Math.max(0, summary.pricePerBag)

  return [
    `Cooperative: ${summary.cooperativeName} | Lot: ${summary.lotCode.trim().toUpperCase()}`,
    `Producer: ${summary.producerName} (CAR: ${formatCarRegistration(summary.carRegistration)})`,
    `Commodity: ${commodityMeta.label} | Stage: ${stageMeta.label}`,
    `Quality: ${gradeMeta.label} | Settlement: ${settlementMeta.label}`,
    `Gross weight: ${weights.grossWeightKg} kg | Net weight: ${weights.netWeightKg} kg (${totalBags} x ${commodityMeta.unitLabel})`,
    `Estimated settlement: ${formatAgricultureCurrency(estimatedValue)} (${formatAgricultureCurrency(summary.pricePerBag)}/${commodityMeta.unitLabel})`,
  ].join('\n')
}

export const AgricultureDomain = {
  id: 'agriculture',
  name: 'Agribusiness, Crops & Cooperatives',
  cropCycleStageMeta,
  commodityTypeMeta,
  cooperativeSettlementMeta,
  siloQualityGradeMeta,
  formatAgricultureCurrency,
  formatCarRegistration,
  formatYieldRate,
  calculateNetGrainWeight,
  buildCooperativeLotPayload,
  buildHarvestSettlementSummary,
} as const
