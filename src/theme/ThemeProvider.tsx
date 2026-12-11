import { createContext, useContext, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '../lib/cn'
import type { Density, Skin } from './skins'

export interface Theme {
  skin: Skin
  density: Density
  locale: string
  direction: 'ltr' | 'rtl'
}

export const defaultTheme: Theme = {
  skin: 'ametista',
  density: 'comfortable',
  locale: 'pt-BR',
  direction: 'ltr',
}

const ThemeContext = createContext<Theme>(defaultTheme)

export interface ThemeProviderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  skin?: Skin
  density?: Density
  locale?: string
  direction?: Theme['direction']
}

export function ThemeProvider({
  children,
  skin,
  density,
  locale,
  direction,
  className,
  ...props
}: ThemeProviderProps) {
  const parent = useContext(ThemeContext)
  const theme: Theme = {
    skin: skin ?? parent.skin,
    density: density ?? parent.density,
    locale: locale ?? parent.locale,
    direction: direction ?? parent.direction,
  }

  return (
    <ThemeContext.Provider value={theme}>
      <div
        data-am-root=""
        data-skin={theme.skin}
        data-density={theme.density}
        dir={theme.direction}
        lang={locale}
        className={cn('bg-am-background text-am-foreground font-am-sans', className)}
        {...props}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  )
}

export function useTheme(): Theme {
  return useContext(ThemeContext)
}
