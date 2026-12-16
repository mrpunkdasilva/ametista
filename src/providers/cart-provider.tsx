import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { useControllableState } from '../hooks'

export interface CartProviderItem {
  id: string
  name: string
  price: number
  quantity: number
  subtitle?: string
}

export interface CartContextValue {
  items: CartProviderItem[]
  totalCount: number
  subtotal: number
  addItem: (item: Omit<CartProviderItem, 'quantity'>, quantity?: number) => void
  updateQuantity: (id: string, quantity: number) => void
  removeItem: (id: string) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export interface CartProviderProps {
  items?: CartProviderItem[]
  defaultItems?: CartProviderItem[]
  onItemsChange?: (items: CartProviderItem[]) => void
  children: ReactNode
}

/** Shared shopping bag / cart state provider for pharmacy and storefront flows. */
export function CartProvider({
  items: controlledItems,
  defaultItems = [],
  onItemsChange,
  children,
}: CartProviderProps) {
  const [items, setItems] = useControllableState<CartProviderItem[]>({
    value: controlledItems,
    defaultValue: defaultItems,
    onChange: onItemsChange,
  })

  const addItem = useCallback(
    (item: Omit<CartProviderItem, 'quantity'>, quantity = 1) => {
      setItems((prev) => {
        const existing = prev.find((entry) => entry.id === item.id)
        if (existing) {
          return prev.map((entry) =>
            entry.id === item.id ? { ...entry, quantity: entry.quantity + quantity } : entry,
          )
        }
        return [...prev, { ...item, quantity }]
      })
    },
    [setItems],
  )

  const updateQuantity = useCallback(
    (id: string, quantity: number) => {
      setItems((prev) =>
        quantity <= 0
          ? prev.filter((entry) => entry.id !== id)
          : prev.map((entry) => (entry.id === id ? { ...entry, quantity } : entry)),
      )
    },
    [setItems],
  )

  const removeItem = useCallback(
    (id: string) => {
      setItems((prev) => prev.filter((entry) => entry.id !== id))
    },
    [setItems],
  )

  const clearCart = useCallback(() => {
    setItems([])
  }, [setItems])

  const { totalCount, subtotal } = useMemo(
    () =>
      items.reduce(
        (acc, item) => ({
          totalCount: acc.totalCount + item.quantity,
          subtotal: acc.subtotal + item.price * item.quantity,
        }),
        { totalCount: 0, subtotal: 0 },
      ),
    [items],
  )

  return (
    <CartContext.Provider
      value={{ items, totalCount, subtotal, addItem, updateQuantity, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  )
}

/** Returns shared cart state when inside `CartProvider`, or `null` otherwise. */
export function useCart(): CartContextValue | null {
  return useContext(CartContext)
}
