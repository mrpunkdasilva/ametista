import { describe, expect, it } from 'vitest'
import {
  companyProcessTypeMeta,
  CompanyOpeningTracker,
  documentCategoryMeta,
  FinancialSnapshot,
  formatAccountingCurrency,
  GuiaCard,
  MonthlyDocumentDropzone,
  TaxObligationsCalendar,
  taxObligationStatusMeta,
} from './index'

describe('AccountingDomain', () => {
  it('exports all accounting section components and domain helpers', () => {
    expect(GuiaCard).toBeDefined()
    expect(TaxObligationsCalendar).toBeDefined()
    expect(MonthlyDocumentDropzone).toBeDefined()
    expect(CompanyOpeningTracker).toBeDefined()
    expect(FinancialSnapshot).toBeDefined()
    expect(taxObligationStatusMeta.due.tone).toBe('warning')
    expect(companyProcessTypeMeta['vehicle-transfer'].tone).toBe('warning')
    expect(documentCategoryMeta['bank-statement'].label).toBe('Bank statement')
  })

  it('formats monetary values in BRL', () => {
    const formatted = formatAccountingCurrency(3480.5)
    expect(formatted).toContain('R$')
    expect(formatted).toContain('3.480,50')
  })
})
