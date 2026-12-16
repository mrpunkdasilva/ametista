import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Spacer } from './spacer.primitives'

describe('Spacer', () => {
  it('aplica classes responsivas no eixo vertical por padrão', () => {
    const { container } = render(<Spacer size={{ mobile: 2, desktop: 6 }} />)
    const el = container.firstChild as HTMLElement

    expect(el).toHaveAttribute('aria-hidden', 'true')
    expect(el).toHaveClass('h-2', 'lg:h-6')
  })

  it('aplica flex-1 quando flex está ativo', () => {
    const { container } = render(<Spacer flex />)
    const el = container.firstChild as HTMLElement

    expect(el).toHaveClass('flex-1')
  })
})
