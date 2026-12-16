import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Link } from './link'

describe('Link', () => {
  it('renderiza link acessível com href', () => {
    render(<Link href="/catalogo">Ver catálogo</Link>)

    const link = screen.getByRole('link', { name: 'Ver catálogo' })
    expect(link).toHaveAttribute('href', '/catalogo')
  })

  it('configura target e rel seguros para links externos', () => {
    render(
      <Link href="https://example.com" external>
        Documentação
      </Link>,
    )

    const link = screen.getByRole('link', { name: 'Documentação' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noreferrer noopener')
  })

  it('remove href e marca aria-disabled quando desabilitado', () => {
    render(
      <Link href="/privado" disabled>
        Indisponível
      </Link>,
    )

    const element = screen.getByText('Indisponível')
    expect(element).not.toHaveAttribute('href')
    expect(element).toHaveAttribute('aria-disabled', 'true')
  })
})
