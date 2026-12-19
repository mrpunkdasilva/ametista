import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AestheticsClinical } from './aesthetics-clinical'
import { AppointmentSlotPicker, BookingConfirmation } from './appointment-picker'
import { BeautyRetention } from './beauty-retention'
import { ProfessionalSelector, ROUND_ROBIN_ID } from './professional-selector'
import { SalonAgendaBoard } from './salon-agenda-board'
import { SalonHeader } from './salon-header'
import { ServiceCatalog } from './service-catalog'

const branches = [
  {
    id: 'jardins',
    name: 'Ametista Jardins',
    neighborhood: 'Jardins',
    address: 'Alameda Lorena, 1420',
    isOpen: true,
    nextSlotLabel: 'Next slot today at 14:30',
    openingHours: [{ day: 'Tue - Fri', hours: '09:00 - 20:00' }],
    latenessPolicy: '15-minute tolerance.',
    cancellationPolicy: 'Free cancellation up to 24h prior.',
    paymentMethods: ['Pix', 'Credit Card'],
  },
  {
    id: 'pinheiros',
    name: 'Ametista Pinheiros',
    neighborhood: 'Pinheiros',
    address: 'Rua dos Pinheiros, 810',
    isOpen: true,
    nextSlotLabel: 'Next slot today at 16:00',
  },
]

const services = [
  {
    id: 'cut',
    name: 'Signature Haircut',
    category: 'Hair' as const,
    durationMinutes: 45,
    price: 75,
    promoBadge: 'Tuesday -15%',
    variants: [
      { id: 'short', label: 'Short', durationMinutes: 45, price: 75 },
      { id: 'long', label: 'Long', durationMinutes: 75, price: 105 },
    ],
  },
  {
    id: 'beard',
    name: 'Beard Ritual',
    category: 'Beard' as const,
    durationMinutes: 30,
    price: 45,
  },
]

describe('Beauty Sections', () => {
  it('renders SalonHeader, opens unit policy modal, and passes axe-core', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <SalonHeader
        name="Ametista Beauty"
        tagline="Hair & Aesthetics"
        rating={4.9}
        reviewCount={120}
        badges={['Unisex', 'Parking', 'Vegan Products']}
        branches={branches}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Ametista Beauty', level: 1 })).toBeInTheDocument()
    expect(screen.getByText(/Open now • Next slot today at 14:30/)).toBeInTheDocument()
    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('button', { name: /Unit & Policy Info/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('15-minute tolerance.')).toBeInTheDocument()
  })

  it('filters ServiceCatalog, switches variants, totals combo, and passes axe-core', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <ServiceCatalog
        services={services}
        packages={[{ id: 'p1', name: 'Drainage 5x', usedSessions: 3, totalSessions: 5 }]}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Long' }))
    const selectButtons = screen.getAllByRole('button', { name: 'Select' })
    await user.click(selectButtons[0]!)
    await user.click(selectButtons[1]!)

    expect(screen.getByText('2 selected')).toBeInTheDocument()
    expect(screen.getByText('1h45')).toBeInTheDocument()
    expect(screen.getByText('$150.00')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('handles ProfessionalSelector Round Robin, combo mode, and keyboard Before & After slider', async () => {
    const user = userEvent.setup()
    const onSelectProfessional = vi.fn()
    const onComboModeChange = vi.fn()

    const { container } = render(
      <ProfessionalSelector
        professionals={[
          {
            id: 'clara',
            name: 'Clara Monteiro',
            role: 'Master Visagist',
            rating: 4.9,
            reviewCount: 90,
            nextAvailableLabel: 'Today 14:30',
          },
        ]}
        hasMultipleServices
        onSelectProfessional={onSelectProfessional}
        onComboModeChange={onComboModeChange}
        portfolio={[
          {
            id: 'p1',
            title: 'Balayage',
            professionalName: 'Clara Monteiro',
            beforeDescription: 'Uneven tone',
            afterDescription: 'Glossy honey balayage',
          },
        ]}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Select specialist' }))
    expect(onSelectProfessional).toHaveBeenCalledWith('clara')

    await user.click(screen.getByRole('button', { name: /Select first available/i }))
    expect(onSelectProfessional).toHaveBeenCalledWith(ROUND_ROBIN_ID)

    await user.click(screen.getByRole('radio', { name: /Simultaneous/i }))
    expect(onComboModeChange).toHaveBeenCalledWith('simultaneous')

    const slider = screen.getByRole('slider', { name: 'Before and after comparison balance' })
    slider.focus()
    await user.keyboard('{ArrowRight}')
    expect(slider).toHaveAttribute('aria-valuenow', '55')

    await expectNoA11yViolations(container)
  })

  it('handles AppointmentSlotPicker waitlist and BookingConfirmation flow with axe-core', async () => {
    const user = userEvent.setup()
    const onSelectSlot = vi.fn()
    const onConfirmBooking = vi.fn()

    const { container: pickerContainer } = render(
      <AppointmentSlotPicker
        selectedDate="2026-12-18"
        slots={[
          {
            id: 's1',
            time: '09:30',
            period: 'morning',
            available: true,
            offPeakDiscountLabel: '10% OFF',
          },
          { id: 's2', time: '11:00', period: 'morning', available: false },
        ]}
        onSelectSlot={onSelectSlot}
      />,
    )

    await user.click(screen.getByRole('button', { name: /09:30/i }))
    expect(onSelectSlot).toHaveBeenCalledWith(expect.objectContaining({ id: 's1' }))
    expect(screen.getByRole('button', { name: /11:00/i })).toBeDisabled()
    await expectNoA11yViolations(pickerContainer)

    const { container: confirmContainer } = render(
      <BookingConfirmation
        serviceSummary="Signature Haircut"
        appointmentDateTime="Dec 18 at 09:30"
        professionalName="Clara Monteiro"
        totalLabel="$75.00"
        onConfirmBooking={onConfirmBooking}
      />,
    )

    await user.type(screen.getByLabelText(/Full name/i), 'Marina Silva')
    await user.type(screen.getByLabelText(/WhatsApp/i), '11999998888')
    await user.click(screen.getByRole('checkbox', { name: /cancellation & no-show policy/i }))
    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }))

    expect(onConfirmBooking).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Appointment confirmed')).toBeInTheDocument()
    await expectNoA11yViolations(confirmContainer)
  })

  it('handles AestheticsClinical anamnesis, Lash mapping eligibility, and passes axe-core', async () => {
    const user = userEvent.setup()
    const onSubmitAnamnesis = vi.fn()

    const { container } = render(<AestheticsClinical onSubmitAnamnesis={onSubmitAnamnesis} />)

    await user.click(screen.getByRole('checkbox', { name: /Pregnancy or lactation/i }))
    expect(screen.getByText('Potential contraindication flagged')).toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: /informed consent term/i }))
    await user.click(screen.getByRole('button', { name: 'Save Clinical Record' }))
    expect(onSubmitAnamnesis).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('tab', { name: 'Lash & Brow Mapping' }))
    expect(screen.getByText('Maintenance Eligible')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders BeautyRetention gift card, clubs, home care, and reviews with axe-core', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <BeautyRetention
        plans={[
          {
            id: 'beard',
            name: 'Beard Club',
            priceLabel: '$49/mo',
            creditsLabel: 'Unlimited',
            benefits: ['Weekly trim'],
            highlighted: true,
          },
        ]}
        homeCareProducts={[
          {
            id: 'hc1',
            name: 'Silk Shampoo',
            recommendedFor: 'After Blowout',
            priceLabel: '$32.00',
          },
        ]}
        reviews={[
          {
            id: 'r1',
            author: 'Beatriz Alves',
            serviceName: 'Haircut',
            punctuality: 5,
            hygiene: 5,
            result: 5,
            service: 5,
            comment: 'Amazing experience!',
          },
        ]}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Generate Gift Card' }))
    expect(screen.getByText('AMETISTA-100-2026')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders SalonAgendaBoard schedule, double-booking override, checkout stock deduction, and passes axe-core', async () => {
    const user = userEvent.setup()
    const onCloseCheckout = vi.fn()

    const { container } = render(
      <SalonAgendaBoard
        specialistColumns={[{ id: 'clara', label: 'Clara Monteiro' }]}
        roomColumns={[{ id: 'chair-1', label: 'Chair 01' }]}
        blocks={[
          {
            id: 'b1',
            columnId: 'clara',
            timeRange: '10:00 - 11:00',
            title: 'Balayage',
            clientName: 'Juliana',
            status: 'confirmed',
          },
        ]}
        checkoutStockItems={[
          {
            id: 'st1',
            name: 'Oxidant 20vol',
            quantityUsed: 1,
            remainingStock: 2,
            lowStockThreshold: 3,
            unitPrice: 12,
          },
        ]}
        metrics={[{ id: 'occ', label: 'Occupancy', value: '86%' }]}
        chartData={[{ label: 'Tue', value: 80 }]}
        onCloseCheckout={onCloseCheckout}
      />,
    )

    await user.click(screen.getByRole('checkbox', { name: /Explicit double-booking override/i }))
    expect(screen.getByText('Double-booking override enabled')).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Checkout & Stock' }))
    expect(screen.getByText('Low cabin/retail stock alert')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Finalize Checkout & Deduct Stock/i }))
    expect(onCloseCheckout).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })
})
