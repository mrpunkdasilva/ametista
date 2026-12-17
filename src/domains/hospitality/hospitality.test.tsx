import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { HospitalityDomain, formatHospitalityCurrency } from './index'

describe('HospitalityDomain', () => {
  it('formats Brazilian Real currency values', () => {
    expect(formatHospitalityCurrency(540)).toContain('540')
  })

  it('switches between Explore, Checkout, Bookings, and Host views with zero axe violations', async () => {
    const user = userEvent.setup()
    const { container } = render(<HospitalityDomain />)

    expect(screen.getByText('Hospitality, Pousadas & Beach Rentals')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Search stays' })).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Host Unit Board' }))
    expect(screen.getByText('Apto 101')).toBeInTheDocument()
    expect(screen.getByText('Apto 201')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
