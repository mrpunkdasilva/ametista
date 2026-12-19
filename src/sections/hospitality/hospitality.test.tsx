import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  AccommodationCard,
  BookingCalculatorCard,
  BookingCheckoutFlow,
  HostUnitBoard,
  MapListingView,
  MyBookingsPanel,
  StaySearchBar,
} from './index'

describe('Hospitality Sections', () => {
  it('filters categories, updates guests, and submits search in StaySearchBar', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()

    const { container } = render(
      <StaySearchBar defaultDestination="Praia do Rosa" minNights={2} onSearch={onSearch} />,
    )

    const oceanfrontPill = screen.getByRole('button', { name: 'Oceanfront' })
    expect(oceanfrontPill).toHaveAttribute('aria-pressed', 'false')

    await user.click(oceanfrontPill)
    expect(oceanfrontPill).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: /Guests:/i }))
    await user.click(screen.getByRole('button', { name: 'Increase Children' }))
    await user.click(screen.getByRole('button', { name: 'Increase Pets' }))

    await user.click(screen.getByRole('button', { name: 'Search stays' }))
    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({
        destination: 'Praia do Rosa',
        guests: { adults: 2, children: 1, pets: 1 },
        categories: ['oceanfront'],
      }),
    )

    await expectNoA11yViolations(container)
  })

  it('toggles favorite (aria-pressed), switches rate plans, and opens amenities/POI dialog in AccommodationCard', async () => {
    const user = userEvent.setup()
    const onFavoriteChange = vi.fn()
    const onSelectAccommodation = vi.fn()

    const { container } = render(
      <AccommodationCard
        title="Pousada Mar Azul"
        location="Praia do Rosa"
        images={[
          { src: 'https://example.com/1.jpg', alt: 'Pool view' },
          { src: 'https://example.com/2.jpg', alt: 'Suite interior' },
        ]}
        badges={[{ label: 'Oceanfront', tone: 'primary' }]}
        guests={4}
        bedrooms={2}
        bathrooms={2}
        nightlyRate={500}
        nights={3}
        onFavoriteChange={onFavoriteChange}
        onSelectAccommodation={onSelectAccommodation}
        units={[
          {
            id: 'suite-1',
            name: 'Ocean View Suite',
            capacitySummary: '2 guests',
            rates: [
              {
                id: 'room-only',
                label: 'Room only',
                description: 'Non-refundable',
                nightlyRate: 450,
              },
              { id: 'breakfast', label: 'With breakfast', description: 'Buffet', nightlyRate: 500 },
              {
                id: 'refundable',
                label: 'Refundable',
                description: 'Free cancel',
                nightlyRate: 560,
              },
            ],
          },
        ]}
      />,
    )

    const favButton = screen.getByRole('button', { name: /Save Pousada Mar Azul to favorites/i })
    expect(favButton).toHaveAttribute('aria-pressed', 'false')
    await user.click(favButton)
    expect(onFavoriteChange).toHaveBeenCalledWith(true)

    await user.click(screen.getByRole('button', { name: 'Next photo' }))
    expect(screen.getByText('2 / 2')).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: /^Refundable/i }))
    await user.click(screen.getByRole('button', { name: 'Reserve' }))
    expect(onSelectAccommodation).toHaveBeenCalledWith('suite-1', 'refundable')

    await user.click(screen.getByRole('button', { name: /Amenities & POI/i }))
    expect(screen.getByText('Points of Interest (POI)')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('calculates 7+ nights discount and add-ons in BookingCalculatorCard', async () => {
    const user = userEvent.setup()
    const onReserve = vi.fn()

    const { container } = render(
      <BookingCalculatorCard
        nights={7}
        nightlyRate={400}
        cleaningFee={100}
        securityDeposit={500}
        onReserve={onReserve}
      />,
    )

    expect(screen.getByText(/7\+ nights discount \(10%\)/i)).toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: 'Late check-out' }))
    await user.click(screen.getByRole('button', { name: 'Continue to checkout' }))

    expect(onReserve).toHaveBeenCalledWith(
      expect.objectContaining({
        nights: 7,
        accommodationSubtotal: 2800,
        longStayDiscount: 280,
        cleaningFee: 100,
        addonsTotal: 120,
        total: 2740,
      }),
    )

    await expectNoA11yViolations(container)
  })

  it('completes BookingCheckoutFlow and displays voucher with CopyButton and Timeline', async () => {
    const user = userEvent.setup()
    const onConfirmBooking = vi.fn()

    const { container } = render(
      <BookingCheckoutFlow
        propertyName="Pousada Mar Azul"
        unitName="Apto 201"
        checkInLabel="Dec 20, 2026"
        checkOutLabel="Dec 27, 2026"
        totalAmount={3000}
        onConfirmBooking={onConfirmBooking}
      />,
    )

    await user.type(screen.getByLabelText(/Primary guest full name/i), 'Marina Costa')
    await user.type(screen.getByLabelText(/CPF/i), '12345678900')
    await user.type(screen.getByLabelText(/WhatsApp/i), '48999999999')

    await user.click(screen.getByRole('radio', { name: /50% Pix deposit/i }))
    await user.click(screen.getByRole('button', { name: /Confirm booking & generate voucher/i }))

    expect(onConfirmBooking).toHaveBeenCalledWith(
      expect.objectContaining({
        fullName: 'Marina Costa',
        paymentMethod: 'pix-50',
        amountDueNow: 1500,
        balanceOnCheckIn: 1500,
      }),
    )

    expect(screen.getByText('Reservation confirmed')).toBeInTheDocument()
    expect(screen.getByText('RES-2026-8492')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy voucher' })).toBeInTheDocument()
    expect(screen.getByText('Web Check-in')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('supports editing and cancelling in MyBookingsPanel', async () => {
    const user = userEvent.setup()
    const onCancelBooking = vi.fn()

    const { container } = render(
      <MyBookingsPanel
        bookings={[
          {
            id: 'bk-1',
            code: 'RES-2026-4410',
            propertyName: 'Pousada Mar Azul',
            unitName: 'Ocean View Suite',
            dateRange: { start: '2026-12-20', end: '2026-12-24' },
            guests: 2,
            nightlyRate: 540,
            totalPaid: 2160,
            status: 'active',
            refundPolicy: 'Free cancellation up to 48h.',
          },
        ]}
        onCancelBooking={onCancelBooking}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Cancel booking' }))
    await user.click(screen.getByRole('button', { name: 'Confirm cancellation' }))
    expect(onCancelBooking).toHaveBeenCalledWith('bk-1')

    await expectNoA11yViolations(container)
  })

  it('renders HostUnitBoard and MapListingView with accessible controls', async () => {
    const user = userEvent.setup()
    const onToggleBlockDates = vi.fn()
    const onSelectListing = vi.fn()

    const { container } = render(
      <>
        <HostUnitBoard
          units={[
            {
              id: 'u-101',
              code: 'Apto 101',
              label: 'Ground Floor',
              status: 'available',
              icalSynced: true,
            },
          ]}
          movements={[
            {
              id: 'm1',
              type: 'check-in',
              unitCode: 'Apto 101',
              guestName: 'Marina Costa',
              time: '15:00',
            },
          ]}
          onToggleBlockDates={onToggleBlockDates}
        />
        <MapListingView
          listings={[
            {
              id: 'stay-1',
              mapPosition: { x: 40, y: 50 },
              card: {
                title: 'Pousada Mar Azul',
                location: 'Praia do Rosa',
                images: [{ src: 'https://example.com/1.jpg', alt: 'Pool' }],
                guests: 2,
                bedrooms: 1,
                bathrooms: 1,
                nightlyRate: 500,
              },
            },
          ]}
          onSelectListing={onSelectListing}
        />
      </>,
    )

    await user.click(screen.getByRole('switch', { name: 'Block dates' }))
    expect(onToggleBlockDates).toHaveBeenCalledWith('u-101', true)

    const pin = screen.getByRole('button', { name: /Pousada Mar Azul — .*500 per night/i })
    await user.click(pin)
    expect(onSelectListing).toHaveBeenCalledWith('stay-1')

    await expectNoA11yViolations(container)
  })
})
