import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Animate } from './Animate'
import { Stagger } from './Stagger'

describe('Motion (animejs)', () => {
  it('renderiza Animate e Stagger com conteúdo visível mesmo com prefers-reduced-motion', () => {
    const matchMediaSpy = vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))

    render(
      <div>
        <Animate preset="slideUp">
          <p>Bloco animado</p>
        </Animate>
        <Stagger preset="fadeIn" staggerMs={40}>
          <span>Item 1</span>
          <span>Item 2</span>
        </Stagger>
      </div>,
    )

    expect(screen.getByText('Bloco animado')).toBeVisible()
    expect(screen.getByText('Item 1')).toBeVisible()
    expect(screen.getByText('Item 2')).toBeVisible()

    matchMediaSpy.mockRestore()
  })

  it('monta e desmonta animações ativas sem erros', () => {
    const { unmount } = render(
      <Animate preset="pop">
        <span>Conteúdo</span>
      </Animate>,
    )

    expect(screen.getByText('Conteúdo')).toBeInTheDocument()
    expect(() => unmount()).not.toThrow()
  })
})
