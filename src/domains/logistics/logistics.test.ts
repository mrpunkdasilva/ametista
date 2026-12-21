import { describe, expect, it } from 'vitest'
import {
  buildFreightDispatchSummary,
  buildTrackingManifestPayload,
  calculateVolumetricWeight,
  cargoCategoryMeta,
  deliveryPriorityMeta,
  formatCargoWeight,
  formatLogisticsCurrency,
  formatPostalCode,
  formatTrackingCode,
  freightModeMeta,
  LogisticsDomain,
  shipmentStatusMeta,
} from './index'

describe('LogisticsDomain', () => {
  it('exposes complete metadata records with semantic tones and descriptive labels', () => {
    expect(LogisticsDomain.id).toBe('logistics')
    expect(shipmentStatusMeta['label-created'].tone).toBe('neutral')
    expect(shipmentStatusMeta['in-transit'].tone).toBe('primary')
    expect(shipmentStatusMeta['out-for-delivery'].tone).toBe('warning')
    expect(shipmentStatusMeta.delivered.tone).toBe('success')
    expect(shipmentStatusMeta.delivered.isTerminal).toBe(true)
    expect(shipmentStatusMeta.exception.tone).toBe('danger')

    expect(freightModeMeta.air.averageLeadDays).toBe(1)
    expect(cargoCategoryMeta.hazardous.requiresSpecialHandling).toBe(true)
    expect(cargoCategoryMeta.parcel.requiresSpecialHandling).toBe(false)
    expect(deliveryPriorityMeta['same-day'].slaHours).toBe(12)
  })

  it('formats currency, postal codes, tracking codes, and cargo weights', () => {
    const brl = formatLogisticsCurrency(1280.5)
    expect(brl).toContain('R$')
    expect(brl).toContain('1.280,50')

    const usd = formatLogisticsCurrency(99.5, 'en-US', 'USD')
    expect(usd).toBe('$99.50')

    expect(formatPostalCode('01310100')).toBe('01310-100')
    expect(formatPostalCode('01310')).toBe('01310')

    expect(formatTrackingCode('br123456789sp')).toBe('BR 123 456 789 SP')
    expect(formatTrackingCode('awb-908172')).toBe('AWB908172')

    expect(formatCargoWeight(42.5)).toBe('42.5 kg')
    expect(formatCargoWeight(2500)).toBe('2.5 t')
  })

  it('calculates volumetric weight from parcel dimensions', () => {
    expect(calculateVolumetricWeight(60, 40, 50)).toBe(20)
    expect(calculateVolumetricWeight(0, 40, 50)).toBe(0)
  })

  it('builds structured manifest payloads and freight dispatch summaries', () => {
    const payload = JSON.parse(
      buildTrackingManifestPayload({
        trackingCode: 'br987654321rj',
        status: 'in-transit',
        mode: 'road',
        cargoCategory: 'refrigerated',
        originPostalCode: '01310100',
        destinationPostalCode: '20040020',
        weightKg: 320,
        checkpoints: [
          {
            timestamp: '2026-12-19T10:00:00Z',
            location: 'São Paulo Hub',
            status: 'picked-up',
            description: 'Collected from shipper dock.',
          },
          {
            timestamp: '2026-12-19T16:30:00Z',
            location: 'Resende Checkpost',
            status: 'in-transit',
            description: 'Linehaul temperature verified at 4°C.',
          },
        ],
      }),
    )

    expect(payload.trackingCode).toBe('BR 987 654 321 RJ')
    expect(payload.statusLabel).toBe('In transit')
    expect(payload.originPostalCode).toBe('01310-100')
    expect(payload.destinationPostalCode).toBe('20040-020')
    expect(payload.checkpointCount).toBe(2)
    expect(payload.latestCheckpoint.location).toBe('Resende Checkpost')

    const summary = buildFreightDispatchSummary({
      carrierName: 'Expresso Cerrado',
      trackingCode: 'br987654321rj',
      mode: 'road',
      cargoCategory: 'refrigerated',
      priority: 'express',
      originPostalCode: '01310100',
      destinationPostalCode: '20040020',
      weightKg: 1500,
      declaredValue: 18500,
      freightCost: 940.75,
      estimatedDays: 2,
      status: 'out-for-delivery',
    })

    expect(summary).toContain('Expresso Cerrado (BR 987 654 321 RJ)')
    expect(summary).toContain('Status: Out for delivery')
    expect(summary).toContain('Route: 01310-100 -> 20040-020')
    expect(summary).toContain('Weight: 1.5 t')
    expect(summary).toContain('940,75')
  })
})
