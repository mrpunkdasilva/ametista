import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ThemeProvider, useTheme } from './ThemeProvider'

function CurrentTheme() {
  const { skin, density, locale } = useTheme()
  return <span>{`${skin}/${density}/${locale}`}</span>
}

describe('ThemeProvider', () => {
  it('aplica tokens por atributos e expõe o tema via hook', () => {
    render(
      <ThemeProvider skin="opala" density="compact" locale="pt-BR">
        <CurrentTheme />
      </ThemeProvider>,
    )

    const root = screen.getByText('opala/compact/pt-BR').parentElement
    expect(root).toHaveAttribute('data-skin', 'opala')
    expect(root).toHaveAttribute('data-density', 'compact')
    expect(root).toHaveAttribute('lang', 'pt-BR')
  })

  it('herda valores do provider pai quando não recebe override', () => {
    render(
      <ThemeProvider skin="high-contrast">
        <ThemeProvider>
          <CurrentTheme />
        </ThemeProvider>
      </ThemeProvider>,
    )

    expect(screen.getByText('high-contrast/comfortable/pt-BR')).toBeInTheDocument()
  })
})
