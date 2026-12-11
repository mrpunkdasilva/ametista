import { describe, expect, it } from 'vitest'
import { responsive, spacing } from './responsive'

describe('responsive', () => {
  it('retorna uma única classe para valor fixo', () => {
    expect(spacing(2, 'p')).toBe('p-2')
  })

  it('gera classes por breakpoint na ordem mobile, tablet, desktop', () => {
    expect(
      responsive(
        { mobile: 'column', tablet: 'row', desktop: 'column' },
        (value) => `flex-${value}`,
      ),
    ).toBe('flex-column md:flex-row lg:flex-column')
  })

  it('ignora breakpoints ausentes', () => {
    expect(spacing({ desktop: 6 }, 'gap')).toBe('lg:gap-6')
  })
})
