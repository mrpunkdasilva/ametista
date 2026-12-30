import type { Skin } from './skins'
import { tokensToCssVars, type ThemeTokens } from './tokens'

export type CoreSkinTokens = Required<
  Pick<
    ThemeTokens,
    | 'background'
    | 'surface'
    | 'surfaceMuted'
    | 'foreground'
    | 'muted'
    | 'border'
    | 'primary'
    | 'primaryHover'
    | 'primaryActive'
    | 'primaryFg'
    | 'secondary'
    | 'secondaryFg'
    | 'focus'
  >
>

/** Core semantic color tokens for every built-in Ametista skin, matching `src/styles/tokens.css`. */
export const skinTokenRegistry: Record<Skin, CoreSkinTokens> = {
  ametista: {
    background: '#ffffff',
    surface: '#ffffff',
    surfaceMuted: '#f6f4fb',
    foreground: '#201733',
    muted: '#6b6280',
    border: '#ded8ea',
    primary: '#6d28d9',
    primaryHover: '#5b21b6',
    primaryActive: '#4c1d95',
    primaryFg: '#ffffff',
    secondary: '#ede9fe',
    secondaryFg: '#4c1d95',
    focus: '#2563eb',
  },
  opala: {
    background: '#fffaf7',
    surface: '#ffffff',
    surfaceMuted: '#fff1eb',
    foreground: '#3d2029',
    muted: '#7c5e68',
    border: '#efd8d0',
    primary: '#be3c6b',
    primaryHover: '#a42e5c',
    primaryActive: '#8b244d',
    primaryFg: '#ffffff',
    secondary: '#ffe4ec',
    secondaryFg: '#8b244d',
    focus: '#2563eb',
  },
  esmeralda: {
    background: '#f7fcfa',
    surface: '#ffffff',
    surfaceMuted: '#eaf7f2',
    foreground: '#0f2e24',
    muted: '#476c60',
    border: '#cce8dd',
    primary: '#047857',
    primaryHover: '#065f46',
    primaryActive: '#064e3b',
    primaryFg: '#ffffff',
    secondary: '#d1fae5',
    secondaryFg: '#065f46',
    focus: '#2563eb',
  },
  safira: {
    background: '#f8fafc',
    surface: '#ffffff',
    surfaceMuted: '#eff6ff',
    foreground: '#0f172a',
    muted: '#475569',
    border: '#cbd5e1',
    primary: '#1d4ed8',
    primaryHover: '#1e40af',
    primaryActive: '#1e3a8a',
    primaryFg: '#ffffff',
    secondary: '#dbeafe',
    secondaryFg: '#1e3a8a',
    focus: '#2563eb',
  },
  quartzo: {
    background: '#fdfbf7',
    surface: '#ffffff',
    surfaceMuted: '#f7f0e6',
    foreground: '#292018',
    muted: '#6d5c4d',
    border: '#e8dccb',
    primary: '#c2410c',
    primaryHover: '#9a3412',
    primaryActive: '#7c2d12',
    primaryFg: '#ffffff',
    secondary: '#ffedd5',
    secondaryFg: '#9a3412',
    focus: '#2563eb',
  },
  midnight: {
    background: '#0b0f19',
    surface: '#111827',
    surfaceMuted: '#1f2937',
    foreground: '#f9fafb',
    muted: '#9ca3af',
    border: '#273244',
    primary: '#818cf8',
    primaryHover: '#6366f1',
    primaryActive: '#4f46e5',
    primaryFg: '#0b0f19',
    secondary: '#1e1b4b',
    secondaryFg: '#c7d2fe',
    focus: '#93c5fd',
  },
  obsidian: {
    background: '#0d0d10',
    surface: '#16161b',
    surfaceMuted: '#22222a',
    foreground: '#f5f5f7',
    muted: '#a1a1aa',
    border: '#2e2e38',
    primary: '#f59e0b',
    primaryHover: '#d97706',
    primaryActive: '#b45309',
    primaryFg: '#0d0d10',
    secondary: '#2e2614',
    secondaryFg: '#fde68a',
    focus: '#fde047',
  },
  'ocean-dark': {
    background: '#071521',
    surface: '#0c2030',
    surfaceMuted: '#132c40',
    foreground: '#f0f9ff',
    muted: '#93c5fd',
    border: '#1e425e',
    primary: '#38bdf8',
    primaryHover: '#0ea5e9',
    primaryActive: '#0284c7',
    primaryFg: '#071521',
    secondary: '#163b54',
    secondaryFg: '#bae6fd',
    focus: '#7dd3fc',
  },
  rubi: {
    background: '#fffafb',
    surface: '#ffffff',
    surfaceMuted: '#fdf2f4',
    foreground: '#2b1218',
    muted: '#6e4c54',
    border: '#ebd0d6',
    primary: '#be123c',
    primaryHover: '#9f1239',
    primaryActive: '#881337',
    primaryFg: '#ffffff',
    secondary: '#ffe4e6',
    secondaryFg: '#881337',
    focus: '#2563eb',
  },
  ambar: {
    background: '#fffdf7',
    surface: '#ffffff',
    surfaceMuted: '#fef7e6',
    foreground: '#291d09',
    muted: '#6b5839',
    border: '#e8d9bd',
    primary: '#b45309',
    primaryHover: '#92400e',
    primaryActive: '#78350f',
    primaryFg: '#ffffff',
    secondary: '#fef3c7',
    secondaryFg: '#78350f',
    focus: '#1d4ed8',
  },
  'carbon-light': {
    background: '#fafafa',
    surface: '#ffffff',
    surfaceMuted: '#f4f4f5',
    foreground: '#18181b',
    muted: '#52525b',
    border: '#d4d4d8',
    primary: '#18181b',
    primaryHover: '#27272a',
    primaryActive: '#09090b',
    primaryFg: '#ffffff',
    secondary: '#e4e4e7',
    secondaryFg: '#18181b',
    focus: '#2563eb',
  },
  'aurora-dark': {
    background: '#061311',
    surface: '#0b1f1c',
    surfaceMuted: '#122c27',
    foreground: '#ecfdf5',
    muted: '#86efac',
    border: '#1b433b',
    primary: '#34d399',
    primaryHover: '#10b981',
    primaryActive: '#059669',
    primaryFg: '#031410',
    secondary: '#133830',
    secondaryFg: '#a7f3d0',
    focus: '#6ee7b7',
  },
  'high-contrast': {
    background: '#000000',
    surface: '#000000',
    surfaceMuted: '#121212',
    foreground: '#ffffff',
    muted: '#e5e5e5',
    border: '#ffffff',
    primary: '#ffffff',
    primaryHover: '#e5e5e5',
    primaryActive: '#cccccc',
    primaryFg: '#000000',
    secondary: '#000000',
    secondaryFg: '#ffffff',
    focus: '#ffe608',
  },
}

const baseThemeTokens: ThemeTokens = {
  colorScheme: 'light',
  fontSans: "'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
  surfaceSelected: 'color-mix(in srgb, var(--am-color-primary) 8%, var(--am-color-surface))',
  surfaceSelectedFg: 'var(--am-color-foreground)',
  surfaceSelectedBorder: 'color-mix(in srgb, var(--am-color-primary) 45%, var(--am-color-border))',
  secondaryHover: '#ddd6fe',
  success: '#15803d',
  successSurface: '#ecfdf3',
  warning: '#b45309',
  warningSurface: '#fffbeb',
  danger: '#b91c1c',
  dangerHover: '#991b1b',
  dangerSurface: '#fef2f2',
  radiusSm: '0.375rem',
  radiusMd: '0.625rem',
  radiusLg: '1rem',
  controlHeight: '40px',
}

const skinExtraTokens: Partial<Record<Skin, ThemeTokens>> = {
  opala: { secondaryHover: '#ffd3e0' },
  esmeralda: { secondaryHover: '#a7f3d0' },
  safira: { secondaryHover: '#bfdbfe' },
  quartzo: { secondaryHover: '#fed7aa' },
  midnight: {
    colorScheme: 'dark',
    secondaryHover: '#312e81',
    success: '#4ade80',
    successSurface: '#052e16',
    warning: '#fbbf24',
    warningSurface: '#271a03',
    danger: '#f87171',
    dangerHover: '#ef4444',
    dangerSurface: '#2b0909',
  },
  obsidian: {
    colorScheme: 'dark',
    secondaryHover: '#42341a',
    success: '#4ade80',
    successSurface: '#052e16',
    warning: '#fbbf24',
    warningSurface: '#271a03',
    danger: '#f87171',
    dangerHover: '#ef4444',
    dangerSurface: '#2b0909',
  },
  'ocean-dark': {
    colorScheme: 'dark',
    secondaryHover: '#1e4d6d',
    success: '#34d399',
    successSurface: '#052e23',
    warning: '#fbbf24',
    warningSurface: '#271a03',
    danger: '#fb7185',
    dangerHover: '#f43f5e',
    dangerSurface: '#2d0914',
  },
  rubi: { secondaryHover: '#fecdd3' },
  ambar: { secondaryHover: '#fde68a', warning: '#a16207' },
  'carbon-light': { secondaryHover: '#d4d4d8' },
  'aurora-dark': {
    colorScheme: 'dark',
    secondaryHover: '#1b4d42',
    success: '#4ade80',
    successSurface: '#052e16',
    warning: '#fbbf24',
    warningSurface: '#271a03',
    danger: '#fb7185',
    dangerHover: '#f43f5e',
    dangerSurface: '#2d0914',
  },
  'high-contrast': {
    colorScheme: 'dark',
    secondaryHover: '#1a1a1a',
    success: '#b7f7c2',
    successSurface: '#001b08',
    warning: '#ffe08a',
    warningSurface: '#1c1300',
    danger: '#ffb4b4',
    dangerHover: '#ffcdcd',
    dangerSurface: '#240000',
  },
}

function stripUndefinedTokens(overrides?: ThemeTokens): ThemeTokens {
  if (!overrides) return {}
  const clean: ThemeTokens = {}
  for (const [key, value] of Object.entries(overrides) as Array<
    [keyof ThemeTokens, ThemeTokens[keyof ThemeTokens]]
  >) {
    if (value !== undefined) {
      ;(clean as Record<string, string>)[key] = value
    }
  }
  return clean
}

/** Resolves the full `ThemeTokens` map for a given skin, optionally merged with custom overrides. */
export function getSkinTokens(skin: Skin, overrides?: ThemeTokens): ThemeTokens {
  return {
    ...baseThemeTokens,
    ...skinTokenRegistry[skin],
    ...skinExtraTokens[skin],
    ...stripUndefinedTokens(overrides),
  }
}

/** Exports resolved skin tokens as formatted JSON. */
export function exportTokensAsJson(skin: Skin, overrides?: ThemeTokens): string {
  return JSON.stringify(getSkinTokens(skin, overrides), null, 2)
}

/** Exports resolved skin tokens as a CSS rule with custom properties. */
export function exportTokensAsCss(
  skin: Skin,
  overrides?: ThemeTokens,
  selector = `[data-skin='${skin}']`,
): string {
  const cssVars = tokensToCssVars(getSkinTokens(skin, overrides)) as Record<string, string>
  const declarations = Object.entries(cssVars).map(([prop, value]) => {
    const cssProp = prop === 'colorScheme' ? 'color-scheme' : prop
    return `  ${cssProp}: ${value};`
  })
  return `${selector} {\n${declarations.join('\n')}\n}`
}

export interface FigmaVariable {
  name: string
  type: 'COLOR' | 'STRING'
  value: string
}

export interface FigmaVariablesExport {
  collections: Array<{
    name: string
    modes: Array<{
      name: Skin
      variables: FigmaVariable[]
    }>
  }>
}

const NON_COLOR_KEYS = new Set<keyof ThemeTokens>([
  'colorScheme',
  'fontSans',
  'radiusSm',
  'radiusMd',
  'radiusLg',
  'controlHeight',
])

function toFigmaVariableName(key: keyof ThemeTokens): string {
  const kebab = key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
  if (key.startsWith('radius')) {
    return `radius/${kebab.replace(/^radius-/, '')}`
  }
  if (key === 'fontSans') {
    return 'typography/font-sans'
  }
  if (key === 'controlHeight') {
    return 'layout/control-height'
  }
  if (key === 'colorScheme') {
    return 'theme/color-scheme'
  }
  return `color/${kebab}`
}

/** Exports resolved skin tokens in a structured Figma Variables JSON format. */
export function exportFigmaVariablesJson(skin: Skin, overrides?: ThemeTokens): string {
  const resolved = getSkinTokens(skin, overrides)
  const variables: FigmaVariable[] = (
    Object.entries(resolved) as Array<[keyof ThemeTokens, string | undefined]>
  )
    .filter((entry): entry is [keyof ThemeTokens, string] => entry[1] !== undefined)
    .map(([key, value]) => ({
      name: toFigmaVariableName(key),
      type: NON_COLOR_KEYS.has(key) ? 'STRING' : 'COLOR',
      value,
    }))

  const payload: FigmaVariablesExport = {
    collections: [
      {
        name: 'Ametista Tokens',
        modes: [
          {
            name: skin,
            variables,
          },
        ],
      },
    ],
  }

  return JSON.stringify(payload, null, 2)
}
