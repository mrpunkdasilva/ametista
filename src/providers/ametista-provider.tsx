import type { ReactNode } from 'react'
import { ThemeProvider, type ThemeProviderProps } from './theme-provider'
import { BankingPrivacyProvider } from './banking-privacy-provider'
import { CartProvider, type CartProviderItem } from './cart-provider'
import { ToastProvider } from './toast-provider'

export interface AmetistaProviderProps extends Omit<ThemeProviderProps, 'children'> {
  defaultBankingHidden?: boolean
  defaultCartItems?: CartProviderItem[]
  children: ReactNode
}

/** Root provider composing theme (skin, brand preset, custom tokens), banking privacy, and cart state. */
export function AmetistaProvider({
  skin,
  density,
  locale,
  direction,
  brand,
  font,
  tokens,
  defaultBankingHidden = false,
  defaultCartItems = [],
  children,
}: AmetistaProviderProps) {
  return (
    <ThemeProvider
      skin={skin}
      density={density}
      locale={locale}
      direction={direction}
      brand={brand}
      font={font}
      tokens={tokens}
    >
      <BankingPrivacyProvider defaultHidden={defaultBankingHidden}>
        <CartProvider defaultItems={defaultCartItems}>
          <ToastProvider>{children}</ToastProvider>
        </CartProvider>
      </BankingPrivacyProvider>
    </ThemeProvider>
  )
}
