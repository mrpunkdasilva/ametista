import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { RangeSlider } from './range-slider'

describe('RangeSlider', () => {
  it('renders single-thumb slider with formatted value and passes axe-core checks', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    const { container } = render(
      <RangeSlider
        label="Volume"
        defaultValue={40}
        min={0}
        max={100}
        step={5}
        formatValue={(v) => `${v}%`}
        onValueChange={onValueChange}
      />,
    )

    const slider = screen.getByRole('slider', { name: 'Volume' })
    expect(slider).toHaveAttribute('aria-valuenow', '40')
    expect(screen.getByText('40%')).toBeInTheDocument()

    slider.focus()
    await user.keyboard('{ArrowRight}')
    expect(onValueChange).toHaveBeenCalledWith(45)

    await expectNoA11yViolations(container)
  })

  it('renders dual-thumb range slider with distinct thumb labels and non-dragging step controls', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    const { container } = render(
      <RangeSlider
        label="Price range"
        defaultValue={[200, 800]}
        min={0}
        max={1000}
        step={50}
        minStepsBetweenValues={1}
        formatValue={(v) => `$${v}`}
        thumbLabels={['Minimum price', 'Maximum price']}
        showStepControls
        onValueChange={onValueChange}
      />,
    )

    const minSlider = screen.getByRole('slider', { name: 'Minimum price' })
    const maxSlider = screen.getByRole('slider', { name: 'Maximum price' })
    expect(minSlider).toHaveAttribute('aria-valuenow', '200')
    expect(maxSlider).toHaveAttribute('aria-valuenow', '800')
    expect(screen.getByText('$200 – $800')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Increase Minimum price' }))
    expect(onValueChange).toHaveBeenLastCalledWith([250, 800])

    await user.click(screen.getByRole('button', { name: 'Decrease Maximum price' }))
    expect(onValueChange).toHaveBeenLastCalledWith([250, 750])

    await expectNoA11yViolations(container)
  })

  it('displays hint and error feedback accessibly', async () => {
    const { container } = render(
      <RangeSlider
        label="Daily budget"
        defaultValue={10}
        hint="Choose between $10 and $500."
        error="Budget is below the recommended minimum."
      />,
    )

    expect(screen.getByText('Choose between $10 and $500.')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Budget is below the recommended minimum.')

    await expectNoA11yViolations(container)
  })
})
