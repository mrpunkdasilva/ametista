export type TaxObligationType = 'DAS' | 'DARF' | 'FGTS' | 'INSS' | 'IPTU' | 'Licenciamento'

export type TaxObligationStatus = 'due' | 'paid' | 'overdue'

export type DocumentCategory =
  | 'bank-statement'
  | 'invoice'
  | 'timesheet'
  | 'tax-receipt'
  | 'other'

export type CompanyProcessType = 'cnpj-opening' | 'permits' | 'vehicle-transfer'

export const taxObligationStatusMeta: Record<
  TaxObligationStatus,
  { label: string; tone: 'warning' | 'success' | 'danger' }
> = {
  due: { label: 'Due soon', tone: 'warning' },
  paid: { label: 'Paid', tone: 'success' },
  overdue: { label: 'Overdue', tone: 'danger' },
}

export const taxObligationTypeMeta: Record<
  TaxObligationType,
  { label: string; description: string }
> = {
  DAS: { label: 'DAS', description: 'Simples Nacional unified tax guide' },
  DARF: { label: 'DARF', description: 'Federal revenue collection document' },
  FGTS: { label: 'FGTS', description: 'Employee severance fund guide' },
  INSS: { label: 'INSS', description: 'Social security contribution' },
  IPTU: { label: 'IPTU', description: 'Municipal property tax' },
  Licenciamento: { label: 'Licensing', description: 'Annual vehicle or business licensing' },
}

export const documentCategoryMeta: Record<
  DocumentCategory,
  { label: string; tone: 'neutral' | 'primary' | 'success' | 'warning' }
> = {
  'bank-statement': { label: 'Bank statement', tone: 'primary' },
  invoice: { label: 'Invoices', tone: 'success' },
  timesheet: { label: 'Timesheet', tone: 'warning' },
  'tax-receipt': { label: 'Tax receipt', tone: 'neutral' },
  other: { label: 'Other', tone: 'neutral' },
}

export const companyProcessTypeMeta: Record<
  CompanyProcessType,
  { label: string; tone: 'primary' | 'neutral' | 'warning' }
> = {
  'cnpj-opening': { label: 'Company Opening (CNPJ)', tone: 'primary' },
  permits: { label: 'Permits & Licenses', tone: 'neutral' },
  'vehicle-transfer': { label: 'Vehicle Transfer (Despachante)', tone: 'warning' },
}

/** Formats a numeric monetary value using Brazilian Real currency formatting. */
export function formatAccountingCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}
