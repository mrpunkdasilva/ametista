import { createContext, useCallback, useContext, type ReactNode } from 'react'
import { useControllableState } from '../hooks'

export interface BankingPrivacyContextValue {
  /** Whether sensitive banking values (balances, card numbers, CVV) are masked. */
  hidden: boolean
  setHidden: (hidden: boolean) => void
  toggleHidden: () => void
}

const BankingPrivacyContext = createContext<BankingPrivacyContextValue | null>(null)

export interface BankingPrivacyProviderProps {
  hidden?: boolean
  defaultHidden?: boolean
  onHiddenChange?: (hidden: boolean) => void
  children: ReactNode
}

/** Synchronizes privacy masking across banking cards, balances, and limits. */
export function BankingPrivacyProvider({
  hidden: controlledHidden,
  defaultHidden = false,
  onHiddenChange,
  children,
}: BankingPrivacyProviderProps) {
  const [hidden, setHidden] = useControllableState<boolean>({
    value: controlledHidden,
    defaultValue: defaultHidden,
    onChange: onHiddenChange,
  })

  const toggleHidden = useCallback(() => {
    setHidden((prev) => !prev)
  }, [setHidden])

  return (
    <BankingPrivacyContext.Provider value={{ hidden, setHidden, toggleHidden }}>
      {children}
    </BankingPrivacyContext.Provider>
  )
}

/** Returns banking privacy state when inside `BankingPrivacyProvider`, or `null` otherwise. */
export function useBankingPrivacy(): BankingPrivacyContextValue | null {
  return useContext(BankingPrivacyContext)
}
