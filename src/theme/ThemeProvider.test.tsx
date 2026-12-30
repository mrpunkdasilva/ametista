import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ThemeProvider, useTheme } from './ThemeProvider'
import { skins, skinLabels } from './skins'
import { createBrandTheme } from './tokens'

function CurrentTheme() {
  const { skin, density, locale, brand } = useTheme()
  return <span>{`${skin}/${density}/${locale}/${brand ?? 'none'}`}</span>
}

describe('ThemeProvider', () => {
  it('aplica tokens por atributos e expõe o tema via hook', () => {
    render(
      <ThemeProvider skin="opala" density="compact" locale="pt-BR">
        <CurrentTheme />
      </ThemeProvider>,
    )

    const root = screen.getByText('opala/compact/pt-BR/none').parentElement
    expect(root).toHaveAttribute('data-skin', 'opala')
    expect(root).toHaveAttribute('data-density', 'compact')
    expect(root).toHaveAttribute('lang', 'pt-BR')
  })

  it.each(['rubi', 'ambar', 'carbon-light', 'aurora-dark'] as const)(
    'suporta o skin %s com atributos e label registrados',
    (skin) => {
      render(
        <ThemeProvider skin={skin}>
          <CurrentTheme />
        </ThemeProvider>,
      )

      const root = screen.getByText(`${skin}/comfortable/pt-BR/none`).parentElement
      expect(root).toHaveAttribute('data-skin', skin)
      expect(skins).toContain(skin)
      expect(skinLabels[skin]).toBeTruthy()
    },
  )

  it('herda valores do provider pai quando não recebe override', () => {
    render(
      <ThemeProvider skin="high-contrast">
        <ThemeProvider>
          <CurrentTheme />
        </ThemeProvider>
      </ThemeProvider>,
    )

    expect(screen.getByText('high-contrast/comfortable/pt-BR/none')).toBeInTheDocument()
  })

  it('aplica brand presets e custom tokens inline via CSS custom properties', () => {
    const custom = createBrandTheme({
      brand: 'burger',
      tokens: { radiusMd: '1rem' },
    })

    render(
      <ThemeProvider brand="burger" tokens={{ ...custom.tokens, primary: '#e11d48' }}>
        <CurrentTheme />
      </ThemeProvider>,
    )

    const root = screen.getByText('quartzo/comfortable/pt-BR/burger').parentElement
    expect(root).toHaveAttribute('data-brand', 'burger')
    expect(root).toHaveStyle({
      '--am-color-primary': '#e11d48',
      '--am-radius-md': '1rem',
    })
  })

  it('aplica font presets e overrides de fontDisplay e fontMono', () => {
    render(
      <ThemeProvider font="editorial" tokens={{ fontMono: "'Fira Code', monospace" }}>
        <CurrentTheme />
      </ThemeProvider>,
    )

    const root = screen.getByText('ametista/comfortable/pt-BR/none').parentElement
    expect(root).toHaveStyle({
      '--am-font-display': "'Playfair Display', Georgia, Cambria, 'Times New Roman', serif",
      '--am-font-mono': "'Fira Code', monospace",
    })
  })

  it('sincroniza tokens e atributos no documentElement para portais e limpa ao desmontar', () => {
    const { unmount } = render(
      <ThemeProvider skin="opala" brand="fashion" tokens={{ primary: '#dc2626' }}>
        <ThemeProvider skin="rubi" tokens={{ primary: '#991b1b' }}>
          <CurrentTheme />
        </ThemeProvider>
      </ThemeProvider>,
    )

    // O provider raiz sincroniza no documentElement; o aninhado não sobrescreve por padrão
    expect(document.documentElement).toHaveAttribute('data-skin', 'opala')
    expect(document.documentElement).toHaveAttribute('data-brand', 'fashion')
    expect(document.documentElement.style.getPropertyValue('--am-color-primary')).toBe('#dc2626')

    unmount()

    expect(document.documentElement).not.toHaveAttribute('data-skin')
    expect(document.documentElement.style.getPropertyValue('--am-color-primary')).toBe('')
  })

  it('aplica colorScheme sem emitir warning de propriedade kebab-case no React', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const { unmount } = render(
      <ThemeProvider tokens={{ colorScheme: 'dark' }}>
        <CurrentTheme />
      </ThemeProvider>,
    )

    expect(errorSpy).not.toHaveBeenCalled()
    expect(document.documentElement.style.getPropertyValue('color-scheme')).toBe('dark')

    unmount()
    errorSpy.mockRestore()
  })
})
