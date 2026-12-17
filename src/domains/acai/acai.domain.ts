export const acaiDomainPreset = 'acai' as const

export function calculateAcaiTotal(
  baseSizePrice: number,
  extraToppingPrices: number[],
): number {
  return baseSizePrice + extraToppingPrices.reduce((sum, price) => sum + price, 0)
}

export { AcaiBuilder, MenuItemCard } from '../../sections/food'
export type {
  AcaiBase,
  AcaiBuilderProps,
  AcaiSize,
  AcaiTopping,
  MenuItemCardProps,
} from '../../sections/food'
