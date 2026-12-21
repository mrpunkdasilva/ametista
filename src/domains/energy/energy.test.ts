import { describe, expect, it } from 'vitest'
import {
  buildEnergyAlertMessage,
  buildSmartMeterTelemetryPayload,
  buildSolarGenerationSummary,
  EnergyDomain,
  energyInvoiceStatusMeta,
  formatConsumerUnitCode,
  formatDemandKw,
  formatEnergyCurrency,
  formatEnergyKwh,
  formatMeterSerial,
  smartMeterStatusMeta,
  solarInverterStateMeta,
  tariffFlagMeta,
  utilityServiceMeta,
} from './index'

describe('EnergyDomain', () => {
  it('exposes complete metadata records with semantic tones and accessible labels', () => {
    expect(utilityServiceMeta['solar-dg'].tone).toBe('success')
    expect(utilityServiceMeta['water-metering'].unit).toBe('m3')
    expect(smartMeterStatusMeta.online.requiresAction).toBe(false)
    expect(smartMeterStatusMeta['tamper-alert'].tone).toBe('danger')
    expect(smartMeterStatusMeta['tamper-alert'].requiresAction).toBe(true)
    expect(tariffFlagMeta['red-2'].tone).toBe('danger')
    expect(tariffFlagMeta.green.surchargePer100Kwh).toBe(0)
    expect(energyInvoiceStatusMeta.compensated.tone).toBe('success')
    expect(solarInverterStateMeta.exporting.tone).toBe('primary')
    expect(EnergyDomain.smartMeterStatusMeta).toBe(smartMeterStatusMeta)
  })

  it('formats currency, energy units, consumer units, and meter serials', () => {
    const currency = formatEnergyCurrency(1250.75)
    expect(currency).toContain('R$')
    expect(currency).toContain('1.250,75')

    expect(formatEnergyKwh(1420.36)).toBe('1.420,4 kWh')
    expect(formatDemandKw(18.5)).toBe('18,50 kW')
    expect(formatConsumerUnitCode('1234567890')).toBe('1234.5678-90')
    expect(formatConsumerUnitCode('987654')).toBe('0000.9876-54')
    expect(formatMeterSerial(' mtr 004589ab ')).toBe('MTR-004589AB')
    expect(formatMeterSerial('88332211')).toBe('MTR-88332211')
  })

  it('builds smart meter telemetry payloads with net balance and accessible summary', () => {
    const payload = buildSmartMeterTelemetryPayload({
      meterSerial: '88441122',
      consumerUnit: '4500123499',
      timestampIso: '2026-12-19T14:30:00Z',
      importedKwh: 320.4,
      exportedKwh: 410.9,
      peakDemandKw: 7.45,
      powerFactor: 0.96,
      status: 'online',
    })

    expect(payload.meterSerial).toBe('MTR-88441122')
    expect(payload.consumerUnit).toBe('4500.1234-99')
    expect(payload.netKwh).toBe(-90.5)
    expect(payload.statusLabel).toBe('Online')
    expect(payload.tone).toBe('success')
    expect(payload.requiresAction).toBe(false)
    expect(payload.accessibleSummary).toContain('Meter MTR-88441122')
    expect(payload.accessibleSummary).toContain('Status: Online')
  })

  it('builds solar generation summaries with savings and net-metering credits', () => {
    const summary = buildSolarGenerationSummary({
      installationName: 'Plant Norte 01',
      consumerUnit: '1122334455',
      billingPeriod: '2026-12',
      generatedKwh: 800,
      consumedKwh: 620,
      injectedKwh: 500,
      tariffPerKwh: 0.92,
      tariffFlag: 'red-1',
      inverterState: 'exporting',
    })

    expect(summary.consumerUnit).toBe('1122.3344-55')
    expect(summary.selfConsumptionPercent).toBe(37.5)
    expect(summary.netGridKwh).toBe(0)
    expect(summary.estimatedCreditKwh).toBe(180)
    expect(summary.estimatedSavingsBrl).toBeCloseTo(598.07, 2)
    expect(summary.tariffFlagTone).toBe('danger')
    expect(summary.inverterStateLabel).toBe('Exporting to Grid')
    expect(summary.accessibleSummary).toContain('Plant Norte 01')
  })

  it('builds human-readable alert messages indicating required actions', () => {
    const urgent = buildEnergyAlertMessage({
      consumerUnit: '9988776655',
      meterSerial: 'mtr990011',
      status: 'tamper-alert',
      readingDate: '2026-12-19 15:00',
    })

    expect(urgent).toContain('Smart Meter Status Notice (Tamper Alert)')
    expect(urgent).toContain('Consumer Unit: 9988.7766-55')
    expect(urgent).toContain('Meter Serial: MTR-990011')
    expect(urgent).toContain('Dispatch field verification')

    const nominal = buildEnergyAlertMessage({
      consumerUnit: '9988776655',
      meterSerial: 'mtr990011',
      status: 'maintenance',
      readingDate: '2026-12-19 15:00',
    })
    expect(nominal).toContain('No immediate intervention needed.')
  })
})
