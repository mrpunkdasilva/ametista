import { createContext, useContext, useMemo, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '../lib/cn'
import type { Density, Skin } from './skins'
import {
  brandPresets,
  fontPresets,
  tokensToCssVars,
  type BrandPreset,
  type FontPreset,
  type ThemeTokens,
} from './tokens'

export interface Theme {
  skin: Skin
  density: Density
  locale: string
  direction: 'ltr' | 'rtl'
  brand?: BrandPreset
  font?: FontPreset
  tokens?: ThemeTokens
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
  /** Optional industry preset (`pharmacy`, `grocery`, `burger`, `fashion`, `fintech`, `tech`). */
  brand?: BrandPreset
  /** Optional typography preset (`inter`, `plus-jakarta`, `dm-sans`, `editorial`, `system`, `mono`). */
  font?: FontPreset
  /** Optional custom CSS token overrides for white-label / store branding. */
  tokens?: ThemeTokens
}

export function ThemeProvider({
  children,
  skin,
  density,
  locale,
  direction,
  brand,
  font,
  tokens,
  className,
  style,
  ...props
}: ThemeProviderProps) {
  const parent = useContext(ThemeContext)
  const preset = brand ? brandPresets[brand] : undefined
  const fontPreset = font ? fontPresets[font] : undefined

  const mergedTokens = useMemo<ThemeTokens | undefined>(() => {
    if (!parent.tokens && !preset?.tokens && !fontPreset && !tokens) {
      return undefined
    }
    return {
      ...parent.tokens,
      ...preset?.tokens,
      ...fontPreset,
      ...tokens,
    }
  }, [parent.tokens, preset?.tokens, fontPreset, tokens])

  const theme: Theme = {
    skin: skin ?? preset?.skin ?? parent.skin,
    density: density ?? parent.density,
    locale: locale ?? parent.locale,
    direction: direction ?? parent.direction,
    brand: brand ?? parent.brand,
    font: font ?? parent.font,
    tokens: mergedTokens,
  }

  const tokenStyle = useMemo(() => tokensToCssVars(mergedTokens), [mergedTokens])

  return (
    <ThemeContext.Provider value={theme}>
      <div
        data-am-root=""
        data-skin={theme.skin}
        data-density={theme.density}
        data-brand={theme.brand}
        dir={theme.direction}
        lang={theme.locale}
        style={{ ...tokenStyle, ...style }}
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
