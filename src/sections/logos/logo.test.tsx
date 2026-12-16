import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Logo } from './logo'
import { LogoCloud } from './logo-cloud'

describe('Logo', () => {
  it('renderiza variantes full, mark e link acessível', () => {
    const { rerender } = render(<Logo name="Ametista" tagline="Design System" />)
    expect(screen.getByText('Ametista')).toBeInTheDocument()
    expect(screen.getByText('Design System')).toBeInTheDocument()

    rerender(<Logo name="Ametista" variant="mark" href="/" />)
    expect(screen.getByRole('link', { name: 'Ametista' })).toHaveAttribute('href', '/')
  })

  it('renderiza LogoCloud com título e itens', () => {
    render(
      <LogoCloud
        title="Parceiros"
        logos={[
          { id: 'opala', name: 'Opala', logo: <Logo name="Opala" /> },
          { id: 'ametista', name: 'Ametista', logo: <Logo name="Ametista" />, href: '#ametista' },
        ]}
      />,
    )

    expect(screen.getByText('Parceiros')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ametista' })).toHaveAttribute('href', '#ametista')
  })
})
