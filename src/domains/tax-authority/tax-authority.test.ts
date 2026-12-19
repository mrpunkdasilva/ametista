import { describe, expect, it } from 'vitest'
import {
  calculateDarfObligation,
  cndStatusMeta,
  DarfCarneLeaoCalculator,
  darfRegimeMeta,
  formatTaxCurrency,
  irpfStageMeta,
  IrpfStatusTracker,
  MalhaFinaAndCndPanel,
} from './index'

describe('TaxAuthorityDomain', () => {
  it('exports all tax-authority section components and metadata', () => {
    expect(IrpfStatusTracker).toBeDefined()
    expect(DarfCarneLeaoCalculator).toBeDefined()
    expect(MalhaFinaAndCndPanel).toBeDefined()
    expect(irpfStageMeta['malha-fina'].tone).toBe('danger')
    expect(darfRegimeMeta['carne-leao'].revenueCode).toBe('0190')
    expect(darfRegimeMeta.gcap.revenueCode).toBe('4600')
    expect(cndStatusMeta.negative.tone).toBe('success')
  })

  it('calculates Carnê-Leão and GCAP DARF obligations including overdue fine and SELIC', () => {
    const onTime = calculateDarfObligation({
      regime: 'carne-leao',
      grossIncome: 10000,
      deductions: 2000,
      daysOverdue: 0,
      monthlySelicRate: 0.87,
    })
    expect(onTime.taxableBase).toBe(8000)
    expect(onTime.principalTax).toBeCloseTo(1304, 2)
    expect(onTime.fineAmount).toBe(0)
    expect(onTime.selicInterest).toBe(0)

    const overdueGcap = calculateDarfObligation({
      regime: 'gcap',
      grossIncome: 20000,
      deductions: 0,
      daysOverdue: 30,
      monthlySelicRate: 1.0,
    })
    expect(overdueGcap.principalTax).toBe(3000)
    expect(overdueGcap.fineAmount).toBeCloseTo(297, 2)
    expect(overdueGcap.selicInterest).toBeCloseTo(60, 2)
    expect(overdueGcap.totalAmount).toBeCloseTo(3357, 2)
  })

  it('formats monetary values in BRL', () => {
    const formatted = formatTaxCurrency(4250.9)
    expect(formatted).toContain('R$')
    expect(formatted).toContain('4.250,90')
  })
})
