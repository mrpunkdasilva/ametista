import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Text } from '../../primitives'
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

  it('não aninha <p> dentro de <p> quando description recebe um componente Text', () => {
    const { container } = render(
      <Footer brand={<span>Ametista</span>} description={<Text>Descrição rica em Text.</Text>} />,
    )

    expect(screen.getByText('Descrição rica em Text.')).toBeInTheDocument()
    expect(container.querySelectorAll('p p')).toHaveLength(0)
  })
})
