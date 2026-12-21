import { describe, expect, it } from 'vitest'
import {
  FONT_DISPLAY_DEFAULT,
  fontPresetNames,
  fontPresets,
  tokensToCssVars,
  type FontPreset,
} from './tokens'

const EXPECTED_PRESETS: FontPreset[] = [
  'inter',
  'plus-jakarta',
  'dm-sans',
  'geist',
  'humanist',
  'accessible',
  'lexend',
  'editorial',
  'luxury-serif',
  'technical',
  'system',
  'mono',
]

describe('fontPresets', () => {
  it('registers all expected curated font presets', () => {
    expect([...fontPresetNames].sort()).toEqual([...EXPECTED_PRESETS].sort())
    expect(Object.keys(fontPresets).sort()).toEqual([...EXPECTED_PRESETS].sort())
  })

  it('provides valid fontSans, fontDisplay, and fontMono stacks with generic fallbacks for every preset', () => {
    for (const preset of fontPresetNames) {
      const stack = fontPresets[preset]

      expect(stack.fontSans.trim().length).toBeGreaterThan(0)
      expect(stack.fontDisplay.trim().length).toBeGreaterThan(0)
      expect(stack.fontMono.trim().length).toBeGreaterThan(0)

      expect(stack.fontSans).toMatch(/,\s*(sans-serif|monospace)$/)
      expect(stack.fontDisplay).toMatch(/,\s*(sans-serif|serif|monospace)$/)
      expect(stack.fontMono).toMatch(/,\s*monospace$/)

      // Zero blocking external font URLs embedded in token values
      expect(stack.fontSans).not.toMatch(/https?:\/\//i)
      expect(stack.fontDisplay).not.toMatch(/https?:\/\//i)
      expect(stack.fontMono).not.toMatch(/https?:\/\//i)
    }
  })

  it('includes high-legibility and dyslexia-friendly accessible presets with system fallbacks', () => {
    expect(fontPresets.accessible.fontSans).toContain('Atkinson Hyperlegible')
    expect(fontPresets.accessible.fontSans).toContain('system-ui')
    expect(fontPresets.lexend.fontSans).toContain('Lexend')
    expect(fontPresets.lexend.fontSans).toContain('system-ui')
  })

  it('uses non-blocking font-display default', () => {
    expect(FONT_DISPLAY_DEFAULT).toBe('swap')
  })

  it('maps every font preset to --am-font-* CSS custom properties via tokensToCssVars', () => {
    for (const preset of fontPresetNames) {
      const vars = tokensToCssVars(fontPresets[preset]) as Record<string, string>
      expect(vars['--am-font-sans']).toBe(fontPresets[preset].fontSans)
      expect(vars['--am-font-display']).toBe(fontPresets[preset].fontDisplay)
      expect(vars['--am-font-mono']).toBe(fontPresets[preset].fontMono)
    }
  })
})
