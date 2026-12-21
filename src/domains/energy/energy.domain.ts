export type EnergySemanticTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger'

export type UtilityServiceType =
  'solar-dg' | 'grid-electricity' | 'battery-storage' | 'ev-charging' | 'water-metering'

export type SmartMeterStatus = 'online' | 'degraded' | 'offline' | 'tamper-alert' | 'maintenance'

export type TariffFlag = 'green' | 'yellow' | 'red-1' | 'red-2'

export type EnergyInvoiceStatus = 'paid' | 'open' | 'overdue' | 'compensated' | 'disputed'

export type SolarInverterState = 'producing' | 'standby' | 'exporting' | 'curtailed' | 'fault'

export interface UtilityServiceMetaEntry {
  label: string
  description: string
  tone: EnergySemanticTone
  unit: string
}

export interface SmartMeterStatusMetaEntry {
  label: string
  description: string
  tone: EnergySemanticTone
  requiresAction: boolean
}

export interface TariffFlagMetaEntry {
  label: string
  description: string
  tone: EnergySemanticTone
  surchargePer100Kwh: number
}

export interface EnergyInvoiceStatusMetaEntry {
  label: string
  tone: EnergySemanticTone
}

export interface SolarInverterStateMetaEntry {
  label: string
  description: string
  tone: EnergySemanticTone
}

export const utilityServiceMeta: Record<UtilityServiceType, UtilityServiceMetaEntry> = {
  'solar-dg': {
    label: 'Distributed Solar',
    description: 'Rooftop or remote photovoltaic generation with net-metering credits.',
    tone: 'success',
    unit: 'kWh',
  },
  'grid-electricity': {
    label: 'Grid Electricity',
    description: 'Regulated utility distribution supply and demand metering.',
    tone: 'primary',
    unit: 'kWh',
  },
  'battery-storage': {
    label: 'Battery Storage',
    description: 'Peak-shaving and backup lithium energy storage dispatch.',
    tone: 'warning',
    unit: 'kWh',
  },
  'ev-charging': {
    label: 'EV Charging',
    description: 'Smart electric vehicle supply equipment session metering.',
    tone: 'primary',
    unit: 'kWh',
  },
  'water-metering': {
    label: 'Smart Water',
    description: 'Telemetry-enabled potable water flow and leak monitoring.',
    tone: 'neutral',
    unit: 'm3',
  },
}

export const smartMeterStatusMeta: Record<SmartMeterStatus, SmartMeterStatusMetaEntry> = {
  online: {
    label: 'Online',
    description: 'Telemetry link healthy and reporting 15-minute intervals.',
    tone: 'success',
    requiresAction: false,
  },
  degraded: {
    label: 'Weak Signal',
    description: 'Intermittent telemetry packets; queued readings syncing.',
    tone: 'warning',
    requiresAction: false,
  },
  offline: {
    label: 'Offline',
    description: 'No telemetry heartbeat received within the configured window.',
    tone: 'danger',
    requiresAction: true,
  },
  'tamper-alert': {
    label: 'Tamper Alert',
    description: 'Enclosure or magnetic seal event detected by meter sensors.',
    tone: 'danger',
    requiresAction: true,
  },
  maintenance: {
    label: 'Scheduled Maintenance',
    description: 'Meter firmware update or field calibration in progress.',
    tone: 'neutral',
    requiresAction: false,
  },
}

export const tariffFlagMeta: Record<TariffFlag, TariffFlagMetaEntry> = {
  green: {
    label: 'Green Flag',
    description: 'Favorable generation conditions with no extra tariff surcharge.',
    tone: 'success',
    surchargePer100Kwh: 0,
  },
  yellow: {
    label: 'Yellow Flag',
    description: 'Moderate generation cost; small surcharge applies per 100 kWh.',
    tone: 'warning',
    surchargePer100Kwh: 1.885,
  },
  'red-1': {
    label: 'Red Flag Tier 1',
    description: 'Elevated thermal dispatch cost; tier 1 surcharge applies.',
    tone: 'danger',
    surchargePer100Kwh: 4.463,
  },
  'red-2': {
    label: 'Red Flag Tier 2',
    description: 'Critical generation scarcity; maximum tariff surcharge applies.',
    tone: 'danger',
    surchargePer100Kwh: 7.877,
  },
}

export const energyInvoiceStatusMeta: Record<EnergyInvoiceStatus, EnergyInvoiceStatusMetaEntry> = {
  paid: { label: 'Paid', tone: 'success' },
  open: { label: 'Open', tone: 'primary' },
  overdue: { label: 'Overdue', tone: 'danger' },
  compensated: { label: 'Solar Compensated', tone: 'success' },
  disputed: { label: 'Under Review', tone: 'warning' },
}

export const solarInverterStateMeta: Record<SolarInverterState, SolarInverterStateMetaEntry> = {
  producing: {
    label: 'Generating',
    description: 'PV arrays are actively supplying local loads.',
    tone: 'success',
  },
  standby: {
    label: 'Standby',
    description: 'Waiting for sufficient solar irradiance to synchronize.',
    tone: 'neutral',
  },
  exporting: {
    label: 'Exporting to Grid',
    description: 'Surplus solar generation is being injected as net-metering credits.',
    tone: 'primary',
  },
  curtailed: {
    label: 'Power Curtailed',
    description: 'Output throttled due to grid voltage or export limits.',
    tone: 'warning',
  },
  fault: {
    label: 'Inverter Fault',
    description: 'Protection trip active; technician inspection recommended.',
    tone: 'danger',
  },
}

// Reuse Intl.NumberFormat instances across calls to avoid per-call allocation overhead.
const brlCurrencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const energyReadingFormatterCache = new Map<number, Intl.NumberFormat>()

function getEnergyNumberFormatter(fractionDigits: number): Intl.NumberFormat {
  const safeDigits = Math.max(0, Math.min(4, Math.floor(fractionDigits)))
  let formatter = energyReadingFormatterCache.get(safeDigits)
  if (!formatter) {
    formatter = new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: safeDigits,
      maximumFractionDigits: safeDigits,
    })
    energyReadingFormatterCache.set(safeDigits, formatter)
  }
  return formatter
}

/** Formats a numeric utility bill or solar savings amount in Brazilian Real (BRL). */
export function formatEnergyCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0
  return brlCurrencyFormatter.format(safeAmount)
}

/** Formats an energy volume in kilowatt-hours (kWh) with locale-aware grouping. */
export function formatEnergyKwh(kwh: number, fractionDigits = 1): string {
  const safeKwh = Number.isFinite(kwh) ? kwh : 0
  return `${getEnergyNumberFormatter(fractionDigits).format(safeKwh)} kWh`
}

/** Formats an electrical demand value in kilowatts (kW). */
export function formatDemandKw(kw: number, fractionDigits = 2): string {
  const safeKw = Number.isFinite(kw) ? kw : 0
  return `${getEnergyNumberFormatter(fractionDigits).format(safeKw)} kW`
}

/** Formats a utility Consumer Unit (UC) identifier into standard XXXX.XXXX-XX notation. */
export function formatConsumerUnitCode(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.length === 10) {
    return `${digits.slice(0, 4)}.${digits.slice(4, 8)}-${digits.slice(8, 10)}`
  }
  if (digits.length >= 6 && digits.length < 10) {
    const padded = digits.padStart(10, '0')
    return `${padded.slice(0, 4)}.${padded.slice(4, 8)}-${padded.slice(8, 10)}`
  }
  return raw.trim().toUpperCase()
}

/** Normalizes a smart meter serial number into an uppercase hyphenated identifier. */
export function formatMeterSerial(raw: string): string {
  const clean = raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  if (!clean) return ''
  if (clean.startsWith('MTR') && clean.length > 3) {
    return `MTR-${clean.slice(3)}`
  }
  return `MTR-${clean}`
}

export interface EnergyMeterReading {
  meterSerial: string
  consumerUnit: string
  timestampIso: string
  importedKwh: number
  exportedKwh: number
  peakDemandKw: number
  powerFactor: number
  status: SmartMeterStatus
}

export interface SmartMeterTelemetryPayload {
  meterSerial: string
  consumerUnit: string
  status: SmartMeterStatus
  statusLabel: string
  tone: EnergySemanticTone
  requiresAction: boolean
  importedKwh: number
  exportedKwh: number
  netKwh: number
  peakDemandKw: number
  powerFactor: number
  timestampIso: string
  accessibleSummary: string
}

/** Builds a normalized, monomorphic telemetry payload for smart meter dashboards and alerts. */
export function buildSmartMeterTelemetryPayload(
  reading: EnergyMeterReading,
): SmartMeterTelemetryPayload {
  const meta = smartMeterStatusMeta[reading.status]
  const meterSerial = formatMeterSerial(reading.meterSerial)
  const consumerUnit = formatConsumerUnitCode(reading.consumerUnit)
  const importedKwh = Math.max(0, Number(reading.importedKwh.toFixed(2)))
  const exportedKwh = Math.max(0, Number(reading.exportedKwh.toFixed(2)))
  const netKwh = Number((importedKwh - exportedKwh).toFixed(2))
  const peakDemandKw = Math.max(0, Number(reading.peakDemandKw.toFixed(2)))
  const powerFactor = Math.max(0, Math.min(1, Number(reading.powerFactor.toFixed(2))))

  const accessibleSummary = [
    `Meter ${meterSerial}`,
    `Consumer Unit ${consumerUnit}`,
    `Status: ${meta.label}`,
    `Imported ${formatEnergyKwh(importedKwh)}`,
    `Exported ${formatEnergyKwh(exportedKwh)}`,
    `Peak demand ${formatDemandKw(peakDemandKw)}`,
  ].join(' | ')

  return {
    meterSerial,
    consumerUnit,
    status: reading.status,
    statusLabel: meta.label,
    tone: meta.tone,
    requiresAction: meta.requiresAction,
    importedKwh,
    exportedKwh,
    netKwh,
    peakDemandKw,
    powerFactor,
    timestampIso: reading.timestampIso,
    accessibleSummary,
  }
}

export interface SolarGenerationSummaryInput {
  installationName: string
  consumerUnit: string
  billingPeriod: string
  generatedKwh: number
  consumedKwh: number
  injectedKwh: number
  tariffPerKwh: number
  tariffFlag: TariffFlag
  inverterState: SolarInverterState
}

export interface SolarGenerationSummary {
  installationName: string
  consumerUnit: string
  billingPeriod: string
  generatedKwh: number
  consumedKwh: number
  injectedKwh: number
  netGridKwh: number
  selfConsumptionPercent: number
  estimatedCreditKwh: number
  estimatedSavingsBrl: number
  tariffFlag: TariffFlag
  tariffFlagLabel: string
  tariffFlagTone: EnergySemanticTone
  inverterState: SolarInverterState
  inverterStateLabel: string
  inverterStateTone: EnergySemanticTone
  accessibleSummary: string
}

/** Calculates solar self-consumption, grid net-metering credits, and estimated BRL savings. */
export function buildSolarGenerationSummary(
  input: SolarGenerationSummaryInput,
): SolarGenerationSummary {
  const generatedKwh = Math.max(0, input.generatedKwh)
  const consumedKwh = Math.max(0, input.consumedKwh)
  const injectedKwh = Math.max(0, Math.min(generatedKwh, input.injectedKwh))
  const directSolarKwh = Math.max(0, generatedKwh - injectedKwh)
  const netGridKwh = Number(Math.max(0, consumedKwh - generatedKwh).toFixed(2))
  const estimatedCreditKwh = Number(Math.max(0, generatedKwh - consumedKwh).toFixed(2))

  const selfConsumptionPercent =
    generatedKwh > 0 ? Number(((directSolarKwh / generatedKwh) * 100).toFixed(1)) : 0

  const flagMeta = tariffFlagMeta[input.tariffFlag]
  const inverterMeta = solarInverterStateMeta[input.inverterState]
  const effectiveTariff = Math.max(0, input.tariffPerKwh) + flagMeta.surchargePer100Kwh / 100
  const compensatedKwh = Math.min(generatedKwh, consumedKwh)
  const estimatedSavingsBrl = Number((compensatedKwh * effectiveTariff).toFixed(2))

  const consumerUnit = formatConsumerUnitCode(input.consumerUnit)
  const accessibleSummary = [
    `${input.installationName} (${consumerUnit})`,
    `Period ${input.billingPeriod}`,
    `Generated ${formatEnergyKwh(generatedKwh)}`,
    `Self-consumption ${selfConsumptionPercent}%`,
    `Estimated savings ${formatEnergyCurrency(estimatedSavingsBrl)}`,
    `Inverter ${inverterMeta.label}`,
    `Tariff ${flagMeta.label}`,
  ].join(' | ')

  return {
    installationName: input.installationName,
    consumerUnit,
    billingPeriod: input.billingPeriod,
    generatedKwh: Number(generatedKwh.toFixed(2)),
    consumedKwh: Number(consumedKwh.toFixed(2)),
    injectedKwh: Number(injectedKwh.toFixed(2)),
    netGridKwh,
    selfConsumptionPercent,
    estimatedCreditKwh,
    estimatedSavingsBrl,
    tariffFlag: input.tariffFlag,
    tariffFlagLabel: flagMeta.label,
    tariffFlagTone: flagMeta.tone,
    inverterState: input.inverterState,
    inverterStateLabel: inverterMeta.label,
    inverterStateTone: inverterMeta.tone,
    accessibleSummary,
  }
}

export interface EnergyAlertMessageInput {
  consumerUnit: string
  meterSerial: string
  status: SmartMeterStatus
  readingDate: string
}

/** Builds a clear, human-readable alert summary for utility operations and field teams. */
export function buildEnergyAlertMessage(input: EnergyAlertMessageInput): string {
  const meta = smartMeterStatusMeta[input.status]
  const unitCode = formatConsumerUnitCode(input.consumerUnit)
  const serial = formatMeterSerial(input.meterSerial)

  return [
    `Smart Meter Status Notice (${meta.label})`,
    `Consumer Unit: ${unitCode}`,
    `Meter Serial: ${serial}`,
    `Observed At: ${input.readingDate}`,
    `Detail: ${meta.description}`,
    meta.requiresAction
      ? 'Action Required: Dispatch field verification or remote diagnostic check.'
      : 'Action Required: No immediate intervention needed.',
  ].join('\n')
}

export const EnergyDomain = {
  utilityServiceMeta,
  smartMeterStatusMeta,
  tariffFlagMeta,
  energyInvoiceStatusMeta,
  solarInverterStateMeta,
  formatEnergyCurrency,
  formatEnergyKwh,
  formatDemandKw,
  formatConsumerUnitCode,
  formatMeterSerial,
  buildSmartMeterTelemetryPayload,
  buildSolarGenerationSummary,
  buildEnergyAlertMessage,
} as const
