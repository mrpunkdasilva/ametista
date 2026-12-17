export const wineCellarDomainPreset = 'wine-cellar' as const

export function formatWineCellarCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

export { MenuItemCard, WebMenuCatalog } from '../../sections/food'
export type { MenuItemCardProps, WebMenuCatalogProps, WebMenuCategory } from '../../sections/food'
