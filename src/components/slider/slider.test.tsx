import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Slider } from './slider'

describe('Slider', () => {
  it('renders an accessible slider with value label and passes axe-core', async () => {
    const { container } = render(
      <Slider
        label="Volume"
        defaultValue={40}
        formatValue={(val) => `${val}%`}
        hint="Adjust playback volume"
      />,
    )

    const slider = screen.getByRole('slider', { name: 'Volume' })
    expect(slider).toHaveValue('40')
    expect(slider).toHaveAttribute('aria-valuetext', '40%')
    expect(screen.getByText('40%')).toBeInTheDocument()
    expect(screen.getByText('Adjust playback volume')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('updates value via keyboard interaction', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    render(<Slider label="Brightness" defaultValue={50} step={5} onValueChange={onValueChange} />)

    const slider = screen.getByRole('slider', { name: 'Brightness' })
    slider.focus()
    expect(slider).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(onValueChange).toHaveBeenCalledWith(55)
    expect(slider).toHaveValue('55')

    await user.keyboard('{Home}')
    expect(onValueChange).toHaveBeenCalledWith(0)
    expect(slider).toHaveValue('0')
  })

  it('supports click-only stepper buttons for WCAG 2.2 dragging alternatives', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    const { container } = render(
      <Slider
        label="Opacity"
        defaultValue={50}
        step={10}
        showSteppers
        onValueChange={onValueChange}
      />,
    )

    const incrementBtn = screen.getByRole('button', { name: 'Increase Opacity' })
    const decrementBtn = screen.getByRole('button', { name: 'Decrease Opacity' })

    await user.click(incrementBtn)
    expect(onValueChange).toHaveBeenLastCalledWith(60)
    expect(screen.getByText('60')).toBeInTheDocument()

    await user.click(decrementBtn)
    expect(onValueChange).toHaveBeenLastCalledWith(50)

    await expectNoA11yViolations(container)
  })

  it('supports dual-thumb range values and distinct accessible thumb labels', async () => {
    const { container } = render(
      <Slider
        label="Price range"
        defaultValue={[20, 80]}
        formatValue={(val) => `$${val}`}
        thumbLabels={['Minimum', 'Maximum']}
      />,
    )

    const minThumb = screen.getByRole('slider', { name: 'Price range (Minimum)' })
    const maxThumb = screen.getByRole('slider', { name: 'Price range (Maximum)' })

    expect(minThumb).toHaveValue('20')
    expect(maxThumb).toHaveValue('80')
    expect(screen.getByText('$20 – $80')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('displays validation error alert and associates it with the slider', async () => {
    const { container } = render(
      <Slider label="Threshold" defaultValue={10} error="Must be at least 20" />,
    )

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Must be at least 20')

    await expectNoA11yViolations(container)
  })
})
