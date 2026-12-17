export const restaurantDomainPreset = 'restaurant' as const

export function formatRestaurantCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

export { MenuItemCard, TableReservationCard } from '../../sections/food'
export type {
  MenuItemCardProps,
  SeatingArea,
  TableReservationCardProps,
  TableReservationData,
} from '../../sections/food'
