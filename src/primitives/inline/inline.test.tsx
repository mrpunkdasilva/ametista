import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Inline } from './inline.primitives'

describe('Inline', () => {
  it('applies justify and wrap={false} classes', () => {
    const { container } = render(
      <Inline justify="between" wrap={false}>
        <span>A</span>
        <span>B</span>
      </Inline>,
    )

    const el = container.firstElementChild
    expect(el).toHaveClass('flex-row', 'justify-between')
    expect(el).not.toHaveClass('flex-wrap')
  })
})
