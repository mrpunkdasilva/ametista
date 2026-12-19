import {
  calculateMortgageSimulation,
  type AmortizationSystem,
  type NearbyPoiCategory,
  type PropertyCostBreakdown,
  type PropertyPurpose,
  type PropertyType,
} from '../../sections/real-estate'

export const propertyPurposeMeta: Record<
  PropertyPurpose,
  { label: string; tone: 'primary' | 'success' | 'warning' }
> = {
  buy: { label: 'Compra', tone: 'primary' },
  rent: { label: 'Aluguel', tone: 'success' },
  launch: { label: 'Lançamento', tone: 'warning' },
}

export const propertyTypeMeta: Record<PropertyType, { label: string }> = {
  apartment: { label: 'Apartamento' },
  house: { label: 'Casa' },
  studio: { label: 'Studio' },
  penthouse: { label: 'Cobertura' },
  commercial: { label: 'Comercial' },
}

export const nearbyPoiCategoryMeta: Record<
  NearbyPoiCategory,
  { label: string; tone: 'primary' | 'success' | 'warning' | 'neutral' }
> = {
  metro: { label: 'Metrô / Trem', tone: 'primary' },
  school: { label: 'Escola', tone: 'neutral' },
  market: { label: 'Mercado', tone: 'success' },
  park: { label: 'Parque', tone: 'success' },
  hospital: { label: 'Hospital', tone: 'warning' },
}

export const amortizationSystemMeta: Record<
  AmortizationSystem,
  { label: string; description: string }
> = {
  SAC: {
    label: 'SAC',
    description: 'Amortização constante com parcelas decrescentes ao longo do contrato.',
  },
  PRICE: {
    label: 'Tabela Price',
    description: 'Parcelas mensais fixas durante todo o prazo do financiamento.',
  },
}

/** Formats a numeric real-estate amount using Brazilian Real currency formatting. */
export function formatRealEstateCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/** Formats a property area in square meters. */
export function formatPropertyArea(areaSqm: number): string {
  return `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(areaSqm)} m²`
}

/** Calculates the transparent monthly housing total from base amount, condo, IPTU, fire insurance, and extra fees. */
export function calculateMonthlyHousingTotal(costs: PropertyCostBreakdown): number {
  return (
    costs.baseAmount +
    costs.condoFee +
    costs.iptuMonthly +
    costs.fireInsurance +
    (costs.otherFees ?? 0)
  )
}

/** Builds a WhatsApp deep link for contacting a real-estate broker about a property. */
export function buildBrokerWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export const RealEstateDomain = {
  propertyPurposeMeta,
  propertyTypeMeta,
  nearbyPoiCategoryMeta,
  amortizationSystemMeta,
  formatRealEstateCurrency,
  formatPropertyArea,
  calculateMonthlyHousingTotal,
  calculateMortgageSimulation,
  buildBrokerWhatsAppUrl,
} as const

export * from '../../sections/real-estate'
