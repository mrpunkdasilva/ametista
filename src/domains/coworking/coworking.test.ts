import { describe, expect, it } from 'vitest'
import {
  bookingCheckInStatusMeta,
  buildCoworkingAccessPayload,
  buildCoworkingBookingSummary,
  buildCoworkingWhatsAppUrl,
  calculateCoworkingTotal,
  CoworkingDomain,
  deskAvailabilityMeta,
  formatCoworkingCurrency,
  formatWorkspaceUnitCode,
  membershipPlanMeta,
  normalizeBookingReference,
  workspaceCategoryMeta,
} from './index'

describe('CoworkingDomain', () => {
  it('exposes complete workspace, availability, billing, and check-in metadata with semantic tones', () => {
    expect(CoworkingDomain.workspaceCategoryMeta).toBe(workspaceCategoryMeta)
    expect(workspaceCategoryMeta['hot-desk'].tone).toBe('neutral')
    expect(workspaceCategoryMeta['private-office'].tone).toBe('success')
    expect(workspaceCategoryMeta['meeting-room'].defaultCapacity).toBe(10)

    expect(deskAvailabilityMeta.available.bookable).toBe(true)
    expect(deskAvailabilityMeta.available.tone).toBe('success')
    expect(deskAvailabilityMeta.occupied.bookable).toBe(false)
    expect(deskAvailabilityMeta.occupied.tone).toBe('danger')
    expect(deskAvailabilityMeta.maintenance.tone).toBe('neutral')

    expect(membershipPlanMeta['daily-pass'].tone).toBe('primary')
    expect(bookingCheckInStatusMeta['checked-in'].tone).toBe('success')
    expect(bookingCheckInStatusMeta.cancelled.tone).toBe('danger')
  })

  it('formats BRL currency values and workspace identifiers deterministically', () => {
    const formatted = formatCoworkingCurrency(1250.5)
    expect(formatted).toContain('R$')
    expect(formatted).toContain('1.250,50')
    expect(formatCoworkingCurrency(Number.NaN)).toContain('0,00')

    expect(formatWorkspaceUnitCode(3, 'alpha', 12)).toBe('FL03-ALPHA-012')
    expect(formatWorkspaceUnitCode('2nd', 'b-wing', 'A4')).toBe('FL02-BWING-004')
    expect(normalizeBookingReference('cw2026042')).toBe('CW-2026042')
    expect(normalizeBookingReference('res-99')).toBe('CW-RES99')
    expect(normalizeBookingReference('')).toBe('CW-0000')
  })

  it('calculates coworking totals and builds structured access payloads and summaries', () => {
    const total = calculateCoworkingTotal(85, 4, [
      { id: 'monitor', name: '4K External Monitor', unitPrice: 30, quantity: 1 },
      { id: 'coffee', name: 'Specialty Coffee Pass', unitPrice: 15, quantity: 2 },
    ])
    expect(total).toBe(400)

    const payload = buildCoworkingAccessPayload({
      bookingCode: 'cw2026118',
      spaceName: 'Opala Hub Paulista',
      unitCode: 'FL03-ALPHA-012',
      category: 'meeting-room',
      memberName: 'Ada Lovelace',
      bookingDate: '2026-12-20',
      accessTier: 'hourly',
    })
    expect(JSON.parse(payload)).toEqual({
      code: 'CW-2026118',
      space: 'Opala Hub Paulista',
      unit: 'FL03-ALPHA-012',
      category: 'meeting-room',
      member: 'Ada Lovelace',
      date: '2026-12-20',
      accessTier: 'hourly',
    })

    const summary = buildCoworkingBookingSummary({
      bookingCode: '2026118',
      spaceName: 'Opala Hub Paulista',
      unitCode: 'FL03-ALPHA-012',
      category: 'meeting-room',
      billingCycle: 'hourly',
      memberName: 'Ada Lovelace',
      bookingDate: '2026-12-20',
      durationHours: 4,
      addOns: [{ id: 'monitor', name: '4K External Monitor', unitPrice: 30, quantity: 1 }],
      totalAmount: 370,
    })
    expect(summary).toContain('Booking Reference: CW-2026118')
    expect(summary).toContain('Space: Opala Hub Paulista (FL03-ALPHA-012)')
    expect(summary).toContain('Category: Meeting Room | Plan: Hourly')
    expect(summary).toContain('- 4K External Monitor (x1):')
    expect(summary).toContain('370,00')

    const emptyAddOnsSummary = buildCoworkingBookingSummary({
      bookingCode: '2026119',
      spaceName: 'Opala Hub Paulista',
      unitCode: 'FL01-HOT-005',
      category: 'hot-desk',
      billingCycle: 'daily-pass',
      memberName: 'Grace Hopper',
      bookingDate: '',
      durationHours: 8,
      addOns: [],
      totalAmount: 95,
    })
    expect(emptyAddOnsSummary).toContain('Date: TBD (8h)')
    expect(emptyAddOnsSummary).toContain('- No add-ons selected')

    const whatsappUrl = buildCoworkingWhatsAppUrl('+55 (11) 99999-1234', summary)
    expect(whatsappUrl).toMatch(/^https:\/\/wa\.me\/5511999991234\?text=/)
    expect(decodeURIComponent(whatsappUrl)).toContain('CW-2026118')
  })
})
