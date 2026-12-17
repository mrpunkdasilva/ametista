import { describe, expect, it } from 'vitest'
import {
  BeautyDomain,
  beautyAppointmentStatusMeta,
  beautyCategoryMeta,
  formatBeautyCurrency,
  formatServiceDuration,
} from './index'

describe('BeautyDomain', () => {
  it('exposes domain metadata and formatters', () => {
    expect(BeautyDomain.id).toBe('beauty')
    expect(beautyCategoryMeta.Hair.label).toBe('Hair & Styling')
    expect(beautyAppointmentStatusMeta['in-service'].label).toBe('In service')
    expect(formatBeautyCurrency(85)).toBe('$85.00')
    expect(formatServiceDuration(90)).toBe('1h30')
  })
})
