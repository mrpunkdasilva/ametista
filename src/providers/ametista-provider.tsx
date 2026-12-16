import type { ReactNode } from 'react'
import { ThemeProvider, type ThemeProviderProps } from './theme-provider'
import { BankingPrivacyProvider } from './banking-privacy-provider'
import { CartProvider, type CartProviderItem } from './cart-provider'

export interface AmetistaProviderProps extends Omit<ThemeProviderProps, 'children'> {
  defaultBankingHidden?: boolean
  defaultCartItems?: CartProviderItem[]
  children: ReactNode
}

/** Root provider composing theme, banking privacy, and cart state for Ametista applications. */
export function AmetistaProvider({
  skin,
  density,
  defaultBankingHidden = false,
  defaultCartItems = [],
  children,
}: AmetistaProviderProps) {
  return (
    <ThemeProvider skin={skin} density={density}>
      <BankingPrivacyProvider defaultHidden={defaultBankingHidden}>
        <CartProvider defaultItems={defaultCartItems}>{children}</CartProvider>
      </BankingPrivacyProvider>
    </ThemeProvider>
  )
}
