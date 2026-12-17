export type EcommerceOrderStatus =
  | 'approved'
  | 'invoiced'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'returned'

export const ecommerceOrderStatusMeta: Record<
  EcommerceOrderStatus,
  { label: string; tone: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' }
> = {
  approved: { label: 'Pagamento aprovado', tone: 'primary' },
  invoiced: { label: 'Nota fiscal emitida', tone: 'primary' },
  in_transit: { label: 'Em transporte', tone: 'warning' },
  out_for_delivery: { label: 'Saiu para entrega', tone: 'warning' },
  delivered: { label: 'Entregue', tone: 'success' },
  returned: { label: 'Devolvido', tone: 'danger' },
}

export type EcommerceSupportedCurrency = 'BRL' | 'USD' | 'EUR'

/** Formats a numeric monetary value for supported e-commerce regions. */
export function formatEcommerceCurrency(
  amount: number,
  currency: EcommerceSupportedCurrency = 'BRL',
): string {
  const localeMap: Record<EcommerceSupportedCurrency, string> = {
    BRL: 'pt-BR',
    USD: 'en-US',
    EUR: 'de-DE',
  }
  return new Intl.NumberFormat(localeMap[currency], {
    style: 'currency',
    currency,
  }).format(amount)
}

/** Computes progressive bundle discount rate (10% for 2 items, 15% for 3+ items). */
export function calculateProgressiveDiscountRate(itemCount: number): number {
  if (itemCount >= 3) return 0.15
  if (itemCount === 2) return 0.1
  return 0
}

/** Calculates area in m² with a 10% waste margin and the required number of boxes. */
export function calculateAreaBoxesWithWaste(
  widthMeters: number,
  lengthMeters: number,
  boxCoverageM2: number,
  wasteFactor = 0.1,
): { rawArea: number; areaWithWaste: number; boxesNeeded: number } {
  const rawArea = Math.max(0, widthMeters) * Math.max(0, lengthMeters)
  const areaWithWaste = rawArea * (1 + wasteFactor)
  const boxesNeeded = boxCoverageM2 > 0 ? Math.ceil(areaWithWaste / boxCoverageM2) : 0
  return { rawArea, areaWithWaste, boxesNeeded }
}

export const EcommerceDomain = {
  id: 'ecommerce',
  orderStatusMeta: ecommerceOrderStatusMeta,
  formatCurrency: formatEcommerceCurrency,
  calculateProgressiveDiscountRate,
  calculateAreaBoxesWithWaste,
} as const

export * from '../../sections/ecommerce'
