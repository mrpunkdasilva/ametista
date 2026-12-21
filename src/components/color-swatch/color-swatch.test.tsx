import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { ColorSwatch, ColorSwatchItem, getContrastColor } from './color-swatch'

const palette = [
  { value: 'amethyst', label: 'Amethyst', color: '#6d28d9' },
  { value: 'snow', label: 'Pure White', color: '#ffffff' },
  { value: 'amber', label: 'Warm Amber', color: '#f59e0b' },
  { value: 'obsidian', label: 'Obsidian', color: '#0d0d10', disabled: true },
] as const

describe('ColorSwatch', () => {
  it('renders semantic radiogroup with contrast-safe swatches and passes axe-core', async () => {
    const { container } = render(
      <ColorSwatch
        label="Theme accent"
        options={palette}
        defaultValue="amethyst"
        hint="Select the primary accent color."
      />,
    )

    expect(screen.getByRole('group', { name: /Theme accent/i })).toBeInTheDocument()
    const amethyst = screen.getByRole('radio', { name: 'Amethyst' })
    const snow = screen.getByRole('radio', { name: 'Pure White' })
    const obsidian = screen.getByRole('radio', { name: 'Obsidian' })

    expect(amethyst).toBeChecked()
    expect(snow).not.toBeChecked()
    expect(obsidian).toBeDisabled()

    await expectNoA11yViolations(container)
  })

  it('updates selection on click and keyboard arrow navigation', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    render(
      <ColorSwatch
        label="Brand color"
        options={palette}
        defaultValue="amethyst"
        onValueChange={onValueChange}
      />,
    )

    const amethyst = screen.getByRole('radio', { name: 'Amethyst' })
    const snow = screen.getByRole('radio', { name: 'Pure White' })

    await user.click(snow)
    expect(onValueChange).toHaveBeenCalledWith('snow')
    expect(snow).toBeChecked()

    snow.focus()
    await user.keyboard('{ArrowLeft}')
    expect(amethyst).toBeChecked()
    expect(onValueChange).toHaveBeenLastCalledWith('amethyst')
  })

  it('computes high-contrast checkmark colors for light and dark hex values', () => {
    expect(getContrastColor('#ffffff')).toBe('#000000')
    expect(getContrastColor('#fffbeb')).toBe('#000000')
    expect(getContrastColor('#0d0d10')).toBe('#FFFFFF')
    expect(getContrastColor('#6d28d9')).toBe('#FFFFFF')
  })

  it('supports standalone ColorSwatchItem toggle and error state', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    const { container } = render(
      <div>
        <ColorSwatch label="Required palette" options={palette} error="Please pick a color." />
        <ColorSwatchItem label="Emerald" color="#047857" selected onSelect={onSelect} />
      </div>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Please pick a color.')

    const item = screen.getByRole('button', { name: 'Emerald' })
    expect(item).toHaveAttribute('aria-pressed', 'true')
    await user.click(item)
    expect(onSelect).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })
})
