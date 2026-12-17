export const snackBarDomainPreset = 'snack-bar' as const

export function formatSnackBarCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

export { ComboModifierCard, MenuItemCard } from '../../sections/food'
export type {
  ComboModifierCardProps,
  ComboOption,
  ComboOptionGroup,
  MenuItemCardProps,
} from '../../sections/food'
