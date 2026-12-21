import { describe, expect, it } from 'vitest'
import {
  AgricultureDomain,
  buildCooperativeLotPayload,
  buildHarvestSettlementSummary,
  calculateNetGrainWeight,
  commodityTypeMeta,
  cooperativeSettlementMeta,
  cropCycleStageMeta,
  formatAgricultureCurrency,
  formatCarRegistration,
  formatYieldRate,
  siloQualityGradeMeta,
} from './index'

describe('AgricultureDomain', () => {
  it('exposes crop cycle, commodity, grade, and settlement metadata with semantic tones', () => {
    expect(AgricultureDomain.id).toBe('agriculture')
    expect(cropCycleStageMeta['soil-prep'].stepIndex).toBe(0)
    expect(cropCycleStageMeta.flowering.tone).toBe('warning')
    expect(cropCycleStageMeta.harvesting.tone).toBe('success')

    expect(commodityTypeMeta.soybean.standardBagKg).toBe(60)
    expect(commodityTypeMeta.soybean.maxMoisturePercent).toBe(14)
    expect(commodityTypeMeta.coffee.maxMoisturePercent).toBe(12)

    expect(cooperativeSettlementMeta.settled.tone).toBe('success')
    expect(cooperativeSettlementMeta.quarantined.tone).toBe('danger')
    expect(siloQualityGradeMeta['export-a'].tone).toBe('success')
    expect(siloQualityGradeMeta.rejected.tone).toBe('danger')
  })

  it('formats currency, CAR registrations, and yield rates', () => {
    const brl = formatAgricultureCurrency(142.5)
    expect(brl).toContain('R$')
    expect(brl).toContain('142,50')

    const usd = formatAgricultureCurrency(18.75, 'en-US', 'USD')
    expect(usd).toBe('$18.75')

    const rawCar = 'mt5107925a1b2c3d4e5f60718293a4b5c6d7e8f90'
    expect(formatCarRegistration(rawCar)).toBe('MT-5107925-A1B2C3D4E5F60718293A4B5C6D7E8F90')
    expect(formatCarRegistration('invalid-car')).toBe('INVALID-CAR')

    expect(formatYieldRate(360_000, 100, 60)).toBe('60.0 bags/ha')
    expect(formatYieldRate(450_000, 100)).toBe('4,500.0 kg/ha')
    expect(formatYieldRate(1000, 0, 60)).toBe('0.0 bags/ha')
  })

  it('calculates net grain weight with impurity and excess moisture discounts', () => {
    const cleanLot = calculateNetGrainWeight(30_000, 13, 14, 0)
    expect(cleanLot.impurityDiscountKg).toBe(0)
    expect(cleanLot.moistureDiscountKg).toBe(0)
    expect(cleanLot.netWeightKg).toBe(30_000)

    const humidLot = calculateNetGrainWeight(10_000, 18.3, 14, 1)
    expect(humidLot.impurityDiscountKg).toBe(100)
    expect(humidLot.moistureDiscountKg).toBe(495)
    expect(humidLot.netWeightKg).toBe(9405)
  })

  it('builds structured cooperative lot payloads and harvest settlement summaries', () => {
    const car = 'pr41152000123456789abcdef0123456789abcdef'
    const payload = JSON.parse(
      buildCooperativeLotPayload({
        lotCode: 'lot-2026-88',
        cooperativeName: 'Coamo Agroindustrial',
        carRegistration: car,
        commodity: 'soybean',
        qualityGrade: 'export-a',
        settlementStatus: 'approved',
        netWeightKg: 24_000,
        totalBags: 400,
      }),
    )

    expect(payload.lotCode).toBe('LOT-2026-88')
    expect(payload.carRegistration).toBe('PR-4115200-0123456789ABCDEF0123456789ABCDEF')
    expect(payload.commodityLabel).toBe('Soybean')
    expect(payload.qualityLabel).toBe('Export Grade A')
    expect(payload.settlementLabel).toBe('Approved for intake')
    expect(payload.totalBags).toBe(400)

    const summary = buildHarvestSettlementSummary({
      lotCode: 'lot-2026-88',
      cooperativeName: 'Coamo Agroindustrial',
      producerName: 'Fazenda Boa Vista',
      carRegistration: car,
      commodity: 'soybean',
      stage: 'post-harvest',
      settlementStatus: 'settled',
      qualityGrade: 'export-a',
      grossWeightKg: 30_000,
      moisturePercent: 14,
      impurityPercent: 0,
      pricePerBag: 135,
    })

    expect(summary).toContain('Cooperative: Coamo Agroindustrial | Lot: LOT-2026-88')
    expect(summary).toContain('Commodity: Soybean | Stage: Post-harvest storage')
    expect(summary).toContain('Net weight: 30000 kg (500 x 60 kg bag)')
    expect(summary).toContain('67.500,00')
  })
})
