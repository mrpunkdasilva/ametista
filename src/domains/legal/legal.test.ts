import { describe, expect, it } from 'vitest'
import {
  buildLegalCalendarIcs,
  calculateLegalDeadline,
  formatCnjNumber,
  formatLegalCurrency,
} from './legal.domain'

describe('LegalDomain helpers', () => {
  it('formats 20-digit strings as standard CNJ numbers', () => {
    expect(formatCnjNumber('10234567820258260100')).toBe('1023456-78.2025.8.26.0100')
  })

  it('formats BRL currency values', () => {
    expect(formatLegalCurrency(1500)).toContain('1.500,00')
  })

  it('computes CPC business-day deadlines skipping weekends and holidays', () => {
    const result = calculateLegalDeadline({
      publicationDate: '2026-05-04',
      days: 15,
      rule: 'cpc-business-days',
    })
    expect(result.startDate).toBe('2026-05-05')
    expect(result.fatalDate).toBe('2026-05-25')
  })

  it('builds valid .ics calendar payloads', () => {
    const ics = buildLegalCalendarIcs({
      title: 'Audiência de Conciliação',
      date: '2026-05-22',
      time: '14:30',
      location: 'Telepresencial',
    })
    expect(ics).toContain('BEGIN:VCALENDAR')
    expect(ics).toContain('SUMMARY:Audiência de Conciliação')
    expect(ics).toContain('DTSTART:20260522T143000')
  })
})
