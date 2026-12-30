import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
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
const NestedThemeContext = createContext(false)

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
  /**
   * Syncs skin, density, brand, locale, direction, and custom CSS variables to `document.documentElement`
   * so portals rendered in `document.body` (Drawer, Dialog, Select, Toast) inherit the active theme.
   * Defaults to `true` for the outermost `ThemeProvider` and `false` for nested providers.
   */
  syncToDocument?: boolean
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
  syncToDocument,
  className,
  style,
  ...props
}: ThemeProviderProps) {
  const parent = useContext(ThemeContext)
  const isNested = useContext(NestedThemeContext)
  const shouldSyncToDocument = syncToDocument ?? !isNested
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

  useEffect(() => {
    if (!shouldSyncToDocument || typeof document === 'undefined') {
      return
    }

    const root = document.documentElement
    const prevAttrs = {
      'data-skin': root.getAttribute('data-skin'),
      'data-density': root.getAttribute('data-density'),
      'data-brand': root.getAttribute('data-brand'),
      dir: root.getAttribute('dir'),
      lang: root.getAttribute('lang'),
    }

    root.setAttribute('data-skin', theme.skin)
    root.setAttribute('data-density', theme.density)
    if (theme.brand) {
      root.setAttribute('data-brand', theme.brand)
    } else {
      root.removeAttribute('data-brand')
    }
    root.setAttribute('dir', theme.direction)
    root.setAttribute('lang', theme.locale)

    const tokenEntries = Object.entries(tokenStyle as Record<string, string | undefined>)
    const prevStyles: Array<[string, string]> = []
    for (const [prop, val] of tokenEntries) {
      if (val !== undefined) {
        const cssProp = prop === 'colorScheme' ? 'color-scheme' : prop
        prevStyles.push([cssProp, root.style.getPropertyValue(cssProp)])
        root.style.setProperty(cssProp, String(val))
      }
    }

    return () => {
      for (const [attr, prevVal] of Object.entries(prevAttrs)) {
        if (prevVal === null) {
          root.removeAttribute(attr)
        } else {
          root.setAttribute(attr, prevVal)
        }
      }
      for (const [prop, prevVal] of prevStyles) {
        if (prevVal) {
          root.style.setProperty(prop, prevVal)
        } else {
          root.style.removeProperty(prop)
        }
      }
    }
  }, [
    shouldSyncToDocument,
    theme.skin,
    theme.density,
    theme.brand,
    theme.direction,
    theme.locale,
    tokenStyle,
  ])

  return (
    <NestedThemeContext.Provider value={true}>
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
    </NestedThemeContext.Provider>
  )
}

export function useTheme(): Theme {
  return useContext(ThemeContext)
}
