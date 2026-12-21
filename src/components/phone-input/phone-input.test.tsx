import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { PhoneInput } from './phone-input'

describe('PhoneInput', () => {
  it('renders accessible country selector and telephone input with zero a11y violations', async () => {
    const { container } = render(
      <PhoneInput label="Phone number" hint="Include area code." defaultCountryCode="BR" />,
    )

    const select = screen.getByLabelText('Country code')
    const input = screen.getByLabelText('Phone number')

    expect(select).toHaveValue('BR')
    expect(input).toHaveAttribute('type', 'tel')
    expect(input).toHaveAttribute('autocomplete', 'tel-national')
    expect(screen.getByText('Include area code.')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('formats national digits and emits normalized E.164 details on change', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    render(<PhoneInput label="Mobile" defaultCountryCode="BR" onValueChange={onValueChange} />)

    const input = screen.getByLabelText('Mobile')
    await user.type(input, '11987654321')

    expect(input).toHaveValue('(11) 98765-4321')
    expect(onValueChange).toHaveBeenLastCalledWith('(11) 98765-4321', {
      countryCode: 'BR',
      dialCode: '+55',
      nationalNumber: '11987654321',
      formattedValue: '(11) 98765-4321',
      e164: '+5511987654321',
    })
  })

  it('switches country code and re-formats the national number', async () => {
    const user = userEvent.setup()
    const onCountryChange = vi.fn()
    const onValueChange = vi.fn()

    render(
      <PhoneInput
        label="Phone"
        defaultCountryCode="BR"
        defaultValue="4155550199"
        onCountryChange={onCountryChange}
        onValueChange={onValueChange}
      />,
    )

    const select = screen.getByLabelText('Country code')
    await user.selectOptions(select, 'US')

    expect(select).toHaveValue('US')
    expect(onCountryChange).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'US', dialCode: '+1' }),
    )
    expect(screen.getByLabelText('Phone')).toHaveValue('(415) 555-0199')
    expect(onValueChange).toHaveBeenLastCalledWith('(415) 555-0199', {
      countryCode: 'US',
      dialCode: '+1',
      nationalNumber: '4155550199',
      formattedValue: '(415) 555-0199',
      e164: '+14155550199',
    })
  })

  it('exposes validation error with role="alert" and passes axe-core', async () => {
    const { container } = render(
      <PhoneInput label="Phone" required error="Enter a valid phone number." />,
    )

    const input = screen.getByLabelText(/Phone/)
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid phone number.')

    await expectNoA11yViolations(container)
  })
})
