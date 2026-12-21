import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Kbd } from './kbd'

describe('Kbd', () => {
  it('renders a semantic kbd element and passes axe-core checks', async () => {
    const { container } = render(<Kbd>Esc</Kbd>)

    const keycap = screen.getByText('Esc')
    expect(keycap.tagName).toBe('KBD')

    await expectNoA11yViolations(container)
  })

  it('renders key combinations with hidden visual separators', async () => {
    const { container } = render(<Kbd keys={['Ctrl', 'Shift', 'P']} />)

    expect(screen.getByText('Ctrl').tagName).toBe('KBD')
    expect(screen.getByText('Shift').tagName).toBe('KBD')
    expect(screen.getByText('P').tagName).toBe('KBD')

    const separators = container.querySelectorAll('[aria-hidden="true"]')
    expect(separators).toHaveLength(2)

    await expectNoA11yViolations(container)
  })

  it('exposes spoken accessible text for symbolic keys', async () => {
    const { container } = render(<Kbd keys={['⌘', { key: 'K', label: 'K' }]} />)

    expect(screen.getByText('Command')).toHaveClass('sr-only')
    expect(screen.getByText('K')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('supports size and variant styles', () => {
    render(
      <Kbd variant="subtle" size="lg" data-testid="kbd-lg">
        Enter
      </Kbd>,
    )

    const kbd = screen.getByTestId('kbd-lg')
    expect(kbd).toHaveClass('h-7')
    expect(kbd).toHaveClass('bg-am-surface-muted')
  })
})
