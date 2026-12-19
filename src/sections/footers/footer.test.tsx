import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Footer } from './footer'

describe('Footer', () => {
  it('renderiza landmark contentinfo com colunas de links e copyright', () => {
    render(
      <Footer
        brand={<span>Ametista</span>}
        description="Sistema de design."
        columns={[
          {
            title: 'Produto',
            links: [{ label: 'Componentes', href: '#componentes' }],
          },
        ]}
        copyright="© 2026 Opala"
        bottomLinks={[{ label: 'Privacidade', href: '#privacidade' }]}
      />,
    )

    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Produto' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Componentes' })).toHaveAttribute(
      'href',
      '#componentes',
    )
    expect(screen.getByRole('link', { name: 'Privacidade' })).toHaveAttribute(
      'href',
      '#privacidade',
    )
    expect(screen.getByText('© 2026 Opala')).toBeInTheDocument()
  })
})
