import type { CSSProperties } from 'react'
import type { Skin } from './skins'

export interface ThemeTokens {
  colorScheme?: 'light' | 'dark'
  fontSans?: string
  fontDisplay?: string
  fontMono?: string
  background?: string
  surface?: string
  surfaceMuted?: string
  surfaceSelected?: string
  surfaceSelectedFg?: string
  surfaceSelectedBorder?: string
  foreground?: string
  muted?: string
  border?: string
  primary?: string
  primaryHover?: string
  primaryActive?: string
  primaryFg?: string
  secondary?: string
  secondaryHover?: string
  secondaryFg?: string
  success?: string
  successSurface?: string
  warning?: string
  warningSurface?: string
  danger?: string
  dangerHover?: string
  dangerSurface?: string
  focus?: string
  radiusSm?: string
  radiusMd?: string
  radiusLg?: string
  controlHeight?: string
}

const TOKEN_TO_CSS_VAR: Record<keyof ThemeTokens, string> = {
  colorScheme: 'colorScheme',
  fontSans: '--am-font-sans',
  fontDisplay: '--am-font-display',
  fontMono: '--am-font-mono',
  background: '--am-color-background',
  surface: '--am-color-surface',
  surfaceMuted: '--am-color-surface-muted',
  surfaceSelected: '--am-color-surface-selected',
  surfaceSelectedFg: '--am-color-surface-selected-fg',
  surfaceSelectedBorder: '--am-color-surface-selected-border',
  foreground: '--am-color-foreground',
  muted: '--am-color-muted',
  border: '--am-color-border',
  primary: '--am-color-primary',
  primaryHover: '--am-color-primary-hover',
  primaryActive: '--am-color-primary-active',
  primaryFg: '--am-color-primary-fg',
  secondary: '--am-color-secondary',
  secondaryHover: '--am-color-secondary-hover',
  secondaryFg: '--am-color-secondary-fg',
  success: '--am-color-success',
  successSurface: '--am-color-success-surface',
  warning: '--am-color-warning',
  warningSurface: '--am-color-warning-surface',
  danger: '--am-color-danger',
  dangerHover: '--am-color-danger-hover',
  dangerSurface: '--am-color-danger-surface',
  focus: '--am-color-focus',
  radiusSm: '--am-radius-sm',
  radiusMd: '--am-radius-md',
  radiusLg: '--am-radius-lg',
  controlHeight: '--am-control-height',
}

/** Converts semantic `ThemeTokens` into inline CSS custom properties for `ThemeProvider`. */
export function tokensToCssVars(tokens?: ThemeTokens): CSSProperties {
  if (!tokens) return {}
  const vars: Record<string, string> = {}

  for (const [key, value] of Object.entries(tokens) as Array<
    [keyof ThemeTokens, string | undefined]
  >) {
    if (value !== undefined) {
      vars[TOKEN_TO_CSS_VAR[key]] = value
    }
  }

  return vars as CSSProperties
}

/**
 * Recommended CSS `font-display` strategies for webfont loading.
 * Prefer `'swap'` or `'optional'` (never `'block'`) to avoid render-blocking text and minimize CLS.
 */
export type FontDisplayStrategy = 'swap' | 'optional' | 'fallback'

/** Default `font-display` strategy for `@font-face` declarations paired with `fontPresets`. */
export const FONT_DISPLAY_DEFAULT: FontDisplayStrategy = 'swap'

export type FontPreset =
  | 'inter'
  | 'plus-jakarta'
  | 'dm-sans'
  | 'geist'
  | 'humanist'
  | 'accessible'
  | 'lexend'
  | 'editorial'
  | 'luxury-serif'
  | 'technical'
  | 'system'
  | 'mono'

/**
 * Curated typography presets with zero-CLS system font fallback stacks.
 * Presets do not trigger external font requests on their own; pair with `@font-face`
 * using `FONT_DISPLAY_DEFAULT` (`'swap'`) or `'optional'`.
 */
export const fontPresets: Record<
  FontPreset,
  Required<Pick<ThemeTokens, 'fontSans' | 'fontDisplay' | 'fontMono'>>
> = {
  inter: {
    fontSans: "'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
    fontDisplay: "'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  'plus-jakarta': {
    fontSans: "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, sans-serif",
    fontDisplay: "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  'dm-sans': {
    fontSans: "'DM Sans', ui-sans-serif, system-ui, -apple-system, sans-serif",
    fontDisplay: "'DM Sans', ui-sans-serif, system-ui, -apple-system, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  geist: {
    fontSans: "'Geist', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    fontDisplay: "'Geist', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    fontMono: "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  humanist: {
    fontSans:
      "'Source Sans 3', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    fontDisplay:
      "'Source Sans 3', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  accessible: {
    fontSans:
      "'Atkinson Hyperlegible', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    fontDisplay:
      "'Atkinson Hyperlegible', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    fontMono:
      "'Atkinson Hyperlegible Mono', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  lexend: {
    fontSans: "'Lexend', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    fontDisplay:
      "'Lexend', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  editorial: {
    fontSans: "'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif",
    fontDisplay: "'Playfair Display', Georgia, Cambria, 'Times New Roman', serif",
    fontMono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  'luxury-serif': {
    fontSans:
      "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
    fontDisplay: "'Cormorant Garamond', Georgia, Cambria, 'Times New Roman', serif",
    fontMono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  technical: {
    fontSans:
      "'IBM Plex Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    fontDisplay:
      "'IBM Plex Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    fontMono: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  system: {
    fontSans: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    fontDisplay: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    fontMono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
  mono: {
    fontSans: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    fontDisplay:
      "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    fontMono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
}

/** Ordered list of all available `FontPreset` keys. */
export const fontPresetNames = Object.keys(fontPresets) as FontPreset[]

export type BrandPreset =
  | 'pharmacy'
  | 'grocery'
  | 'burger'
  | 'snack-bar'
  | 'restaurant'
  | 'pizzeria'
  | 'acai'
  | 'wine-cellar'
  | 'fashion'
  | 'fintech'
  | 'tech'

export interface BrandThemeConfig {
  skin: Skin
  tokens: ThemeTokens
}

/** Ready-to-use industry presets for adapting Ametista to different client storefronts. */
export const brandPresets: Record<BrandPreset, BrandThemeConfig> = {
  pharmacy: {
    skin: 'esmeralda',
    tokens: {
      primary: '#047857',
      primaryHover: '#065f46',
      secondary: '#d1fae5',
      secondaryFg: '#065f46',
    },
  },
  grocery: {
    skin: 'esmeralda',
    tokens: {
      background: '#fafdf7',
      surfaceMuted: '#eef7e6',
      primary: '#3f7d18',
      primaryHover: '#316212',
      primaryActive: '#254a0d',
      secondary: '#e2f5d3',
      secondaryFg: '#254a0d',
      border: '#cfe5be',
      radiusLg: '1.25rem',
    },
  },
  burger: {
    skin: 'quartzo',
    tokens: {
      background: '#fffaf5',
      surfaceMuted: '#fff1ea',
      foreground: '#2b1612',
      muted: '#7a5248',
      primary: '#c8281c',
      primaryHover: '#a61f15',
      primaryActive: '#86170f',
      primaryFg: '#ffffff',
      secondary: '#ffe4dc',
      secondaryFg: '#86170f',
      border: '#f1d4cb',
    },
  },
  'snack-bar': {
    skin: 'quartzo',
    tokens: {
      background: '#fffdf5',
      surfaceMuted: '#fef6d8',
      foreground: '#2d1e08',
      muted: '#785a28',
      primary: '#d97706',
      primaryHover: '#b45309',
      primaryActive: '#92400e',
      primaryFg: '#ffffff',
      secondary: '#fef3c7',
      secondaryFg: '#92400e',
      border: '#f3dfb0',
      fontDisplay: fontPresets['plus-jakarta'].fontDisplay,
      fontSans: fontPresets['plus-jakarta'].fontSans,
    },
  },
  restaurant: {
    skin: 'quartzo',
    tokens: {
      background: '#fcfaf8',
      surfaceMuted: '#f5efe9',
      foreground: '#261717',
      muted: '#6e5656',
      primary: '#881337',
      primaryHover: '#6b0f2b',
      primaryActive: '#4c0519',
      primaryFg: '#ffffff',
      secondary: '#ffe4e6',
      secondaryFg: '#881337',
      border: '#e7d7d4',
      fontDisplay: fontPresets.editorial.fontDisplay,
      fontSans: fontPresets.editorial.fontSans,
    },
  },
  pizzeria: {
    skin: 'quartzo',
    tokens: {
      background: '#fffaf7',
      surfaceMuted: '#fdeee7',
      foreground: '#291711',
      muted: '#735348',
      primary: '#b91c1c',
      primaryHover: '#991b1b',
      primaryActive: '#7f1d1d',
      primaryFg: '#ffffff',
      secondary: '#dcfce7',
      secondaryFg: '#166534',
      border: '#eed4ca',
      fontDisplay: fontPresets.editorial.fontDisplay,
      fontSans: fontPresets['plus-jakarta'].fontSans,
    },
  },
  acai: {
    skin: 'ametista',
    tokens: {
      background: '#fcf8ff',
      surfaceMuted: '#f5ebff',
      foreground: '#240b36',
      muted: '#684780',
      primary: '#6b21a8',
      primaryHover: '#581c87',
      primaryActive: '#3b0764',
      primaryFg: '#ffffff',
      secondary: '#dcfce7',
      secondaryFg: '#166534',
      border: '#e4d0f5',
      fontDisplay: fontPresets['plus-jakarta'].fontDisplay,
      fontSans: fontPresets['plus-jakarta'].fontSans,
    },
  },
  'wine-cellar': {
    skin: 'obsidian',
    tokens: {
      background: '#120b0e',
      surface: '#1b1116',
      surfaceMuted: '#26181f',
      foreground: '#faf5f7',
      muted: '#cbb8c0',
      primary: '#d97706',
      primaryHover: '#b45309',
      primaryActive: '#92400e',
      primaryFg: '#120b0e',
      secondary: '#3a1a26',
      secondaryFg: '#fecdd3',
      border: '#3b2630',
      fontDisplay: fontPresets.editorial.fontDisplay,
      fontSans: fontPresets['plus-jakarta'].fontSans,
    },
  },
  fashion: {
    skin: 'ametista',
    tokens: {
      background: '#ffffff',
      surfaceMuted: '#f4f4f5',
      foreground: '#18181b',
      muted: '#52525b',
      primary: '#18181b',
      primaryHover: '#27272a',
      primaryActive: '#09090b',
      primaryFg: '#ffffff',
      secondary: '#f4f4f5',
      secondaryFg: '#18181b',
      border: '#e4e4e7',
      radiusSm: '0.125rem',
      radiusMd: '0.25rem',
      radiusLg: '0.375rem',
    },
  },
  fintech: {
    skin: 'safira',
    tokens: {
      primary: '#1d4ed8',
      primaryHover: '#1e40af',
    },
  },
  tech: {
    skin: 'midnight',
    tokens: {
      primary: '#818cf8',
      primaryHover: '#6366f1',
    },
  },
}

/** Helper to compose a custom brand theme from a base skin or industry preset. */
export function createBrandTheme({
  brand,
  skin,
  tokens,
}: {
  brand?: BrandPreset
  skin?: Skin
  tokens?: ThemeTokens
}): BrandThemeConfig {
  const preset = brand ? brandPresets[brand] : undefined
  return {
    skin: skin ?? preset?.skin ?? 'ametista',
    tokens: {
      ...preset?.tokens,
      ...tokens,
    },
  }
}
