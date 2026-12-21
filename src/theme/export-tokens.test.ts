import { describe, expect, it } from 'vitest'
import {
  exportFigmaVariablesJson,
  exportTokensAsCss,
  exportTokensAsJson,
  getSkinTokens,
  skinTokenRegistry,
  type FigmaVariablesExport,
} from './export-tokens'
import { skins } from './skins'

describe('export-tokens', () => {
  it('registra todos os 13 skins no skinTokenRegistry', () => {
    expect(Object.keys(skinTokenRegistry).sort()).toEqual([...skins].sort())

    for (const skin of skins) {
      const tokens = skinTokenRegistry[skin]
      expect(tokens.background).toBeTruthy()
      expect(tokens.primary).toBeTruthy()
      expect(tokens.focus).toBeTruthy()
    }
  })

  it('resolve tokens completos por skin e aplica overrides customizados em getSkinTokens', () => {
    const ametista = getSkinTokens('ametista')
    expect(ametista.colorScheme).toBe('light')
    expect(ametista.primary).toBe('#6d28d9')
    expect(ametista.radiusMd).toBe('0.625rem')

    const midnight = getSkinTokens('midnight')
    expect(midnight.colorScheme).toBe('dark')
    expect(midnight.background).toBe('#0b0f19')
    expect(midnight.primary).toBe('#818cf8')

    const customized = getSkinTokens('opala', {
      primary: '#e11d48',
      radiusMd: '1rem',
      background: undefined,
    })
    expect(customized.primary).toBe('#e11d48')
    expect(customized.radiusMd).toBe('1rem')
    expect(customized.background).toBe('#fffaf7')
  })

  it('exporta tokens como JSON válido com e sem overrides', () => {
    const raw = exportTokensAsJson('esmeralda')
    const parsed = JSON.parse(raw) as Record<string, string>
    expect(parsed.primary).toBe('#047857')
    expect(parsed.surfaceMuted).toBe('#eaf7f2')

    const overriddenRaw = exportTokensAsJson('safira', { primary: '#0284c7' })
    const overridden = JSON.parse(overriddenRaw) as Record<string, string>
    expect(overridden.primary).toBe('#0284c7')
    expect(overridden.foreground).toBe('#0f172a')
  })

  it('exporta tokens como CSS com seletor padrão, seletor customizado e overrides', () => {
    const defaultCss = exportTokensAsCss('quartzo')
    expect(defaultCss).toContain("[data-skin='quartzo'] {")
    expect(defaultCss).toContain('--am-color-primary: #c2410c;')
    expect(defaultCss).toContain('--am-color-background: #fdfbf7;')

    const customCss = exportTokensAsCss('high-contrast', { primary: '#00ff88' }, ':root')
    expect(customCss).toContain(':root {')
    expect(customCss).toContain('--am-color-primary: #00ff88;')
    expect(customCss).toContain('color-scheme: dark;')
  })

  it('exporta variáveis estruturadas no formato Figma Variables JSON', () => {
    const raw = exportFigmaVariablesJson('obsidian', { primary: '#fb923c' })
    const parsed = JSON.parse(raw) as FigmaVariablesExport

    expect(parsed.collections).toHaveLength(1)
    expect(parsed.collections[0]?.name).toBe('Ametista Tokens')
    expect(parsed.collections[0]?.modes).toHaveLength(1)
    expect(parsed.collections[0]?.modes[0]?.name).toBe('obsidian')

    const variables = parsed.collections[0]?.modes[0]?.variables ?? []
    const primaryVar = variables.find((v) => v.name === 'color/primary')
    const radiusVar = variables.find((v) => v.name === 'radius/md')

    expect(primaryVar).toEqual({
      name: 'color/primary',
      type: 'COLOR',
      value: '#fb923c',
    })
    expect(radiusVar).toEqual({
      name: 'radius/md',
      type: 'STRING',
      value: '0.625rem',
    })
  })
})
