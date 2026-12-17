export const pizzeriaDomainPreset = 'pizzeria' as const

export function calculatePizzaTotal(
  sizePrice: number,
  crustPrice: number,
  flavorExtras: number[],
): number {
  const maxFlavorExtra = flavorExtras.length > 0 ? Math.max(...flavorExtras) : 0
  return sizePrice + crustPrice + maxFlavorExtra
}

export { MenuItemCard, PizzaBuilder } from '../../sections/food'
export type {
  MenuItemCardProps,
  PizzaBuilderProps,
  PizzaCrust,
  PizzaFlavor,
  PizzaSize,
} from '../../sections/food'
