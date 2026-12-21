import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { SortControl } from './sort-control'

const sampleOptions = [
  { value: 'updated', label: 'Last updated' },
  { value: 'name', label: 'Name' },
  { value: 'price', label: 'Price' },
]

describe('SortControl', () => {
  it('renders accessible group, field selector, and direction toggle without axe violations', async () => {
    const { container } = render(<SortControl options={sampleOptions} />)

    expect(screen.getByRole('group', { name: 'Sort by' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Sort field' })).toHaveTextContent('Last updated')
    expect(screen.getByRole('button', { name: /Ascending/i })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('toggles sort direction and announces the updated sort state', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    render(<SortControl options={sampleOptions} onValueChange={onValueChange} />)

    const directionButton = screen.getByRole('button', { name: /Ascending/i })
    await user.click(directionButton)

    expect(onValueChange).toHaveBeenCalledWith({ field: 'updated', direction: 'desc' })
    expect(screen.getByRole('button', { name: /Descending/i })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Sorted by Last updated, Descending')
  })

  it('changes sort field via dropdown menu while preserving direction', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    const { container } = render(
      <SortControl
        options={sampleOptions}
        defaultValue={{ field: 'updated', direction: 'desc' }}
        onValueChange={onValueChange}
      />,
    )

    const trigger = screen.getByRole('combobox', { name: 'Sort field' })
    await user.click(trigger)

    const priceOption = await screen.findByRole('option', { name: 'Price' })
    await user.click(priceOption)

    expect(onValueChange).toHaveBeenCalledWith({ field: 'price', direction: 'desc' })
    expect(trigger).toHaveTextContent('Price')

    await expectNoA11yViolations(container)
  })

  it('disables both controls when disabled is true', async () => {
    const onValueChange = vi.fn()
    const user = userEvent.setup()

    const { container } = render(
      <SortControl options={sampleOptions} disabled onValueChange={onValueChange} />,
    )

    const directionButton = screen.getByRole('button', { name: /Ascending/i })
    expect(directionButton).toBeDisabled()

    await user.click(directionButton)
    expect(onValueChange).not.toHaveBeenCalled()

    await expectNoA11yViolations(container)
  })
})
