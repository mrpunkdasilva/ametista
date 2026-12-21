import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Text } from './text'

describe('Text', () => {
  it('renders a paragraph by default with foreground token class', async () => {
    const { container } = render(<Text>Hello Ametista</Text>)
    const el = screen.getByText('Hello Ametista')

    expect(el.tagName).toBe('P')
    expect(el).toHaveClass('text-base', 'text-am-foreground')

    await expectNoA11yViolations(container)
  })

  it('supports polymorphic elements, visual variants, and token tones', async () => {
    const { container } = render(
      <div>
        <Text as="h2" variant="h1" tone="primary">
          Section heading
        </Text>
        <Text as="span" variant="caption" tone="success" tabularNums>
          99.98%
        </Text>
        <Text as="code" variant="code" tone="danger">
          ERR_TIMEOUT
        </Text>
      </div>,
    )

    const heading = screen.getByRole('heading', { level: 2, name: 'Section heading' })
    expect(heading).toHaveClass('text-am-primary', 'font-am-display')

    const metric = screen.getByText('99.98%')
    expect(metric.tagName).toBe('SPAN')
    expect(metric).toHaveClass('text-xs', 'text-am-success', 'tabular-nums')

    const code = screen.getByText('ERR_TIMEOUT')
    expect(code.tagName).toBe('CODE')
    expect(code).toHaveClass('font-am-mono', 'text-am-danger')

    await expectNoA11yViolations(container)
  })

  it('applies truncate and lineClamp utilities cleanly', () => {
    render(
      <div>
        <Text truncate>Single line truncated content</Text>
        <Text lineClamp={2}>Clamped multi-line content</Text>
      </div>,
    )

    expect(screen.getByText('Single line truncated content')).toHaveClass('truncate')
    expect(screen.getByText('Clamped multi-line content')).toHaveClass('line-clamp-2')
  })
})
