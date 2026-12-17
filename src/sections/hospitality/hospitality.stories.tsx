import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '../../primitives'
import {
  AccommodationCard,
  BookingCalculatorCard,
  BookingCheckoutFlow,
  HostUnitBoard,
  MapListingView,
  MyBookingsPanel,
  StaySearchBar,
} from './index'

const meta: Meta = {
  title: 'Solutions/Hospitality/Hospitality Sections',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Hospitality, pousadas, and vacation rental sections including stay search, accommodation cards with unit/rate selection, stay pricing calculator, Brazilian Pix checkout & voucher, guest booking portal, and host unit board.',
      },
    },
  },
}

export default meta

type Story = StoryObj

export const SearchBar: Story = {
  render: () => (
    <StaySearchBar
      defaultDestination="Praia do Rosa"
      minNights={2}
      defaultSelectedCategories={['oceanfront', 'breakfast']}
    />
  ),
}

export const AccommodationWithRates: Story = {
  render: () => (
    <Box className="max-w-lg">
      <AccommodationCard
        title="Pousada Mar Azul — Beachfront"
        location="Praia do Rosa, Imbituba"
        images={[
          {
            src: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
            alt: 'Oceanfront pool and deck at Pousada Mar Azul',
          },
          {
            src: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
            alt: 'Ocean view suite with balcony',
          },
        ]}
        badges={[
          { label: 'Oceanfront', tone: 'primary' },
          { label: 'Superhost', tone: 'success' },
          { label: 'Free cancellation', tone: 'neutral' },
        ]}
        rating={4.9}
        reviewCount={128}
        guests={4}
        bedrooms={2}
        bathrooms={2}
        nightlyRate={540}
        nights={4}
        units={[
          {
            id: 'suite-mar',
            name: 'Ocean View Suite',
            capacitySummary: 'Up to 2 guests • King bed',
            availableCount: 2,
            rates: [
              {
                id: 'room-only',
                label: 'Room only',
                description: 'Non-refundable',
                nightlyRate: 480,
              },
              {
                id: 'breakfast',
                label: 'With breakfast',
                description: 'Regional buffet included',
                nightlyRate: 540,
              },
              {
                id: 'refundable',
                label: 'Refundable',
                description: 'Free cancel up to 48h',
                nightlyRate: 590,
              },
            ],
          },
        ]}
      />
    </Box>
  ),
}

export const BookingCalculator: Story = {
  render: () => (
    <Box className="max-w-md">
      <BookingCalculatorCard
        title="Apto 201 Beachfront"
        nights={7}
        nightlyRate={540}
        weekendNightlyRate={640}
        weekendNights={2}
        seasonalLabel="High season"
      />
    </Box>
  ),
}

export const CheckoutAndVoucher: Story = {
  render: () => (
    <Box className="max-w-3xl">
      <BookingCheckoutFlow
        propertyName="Pousada Mar Azul"
        unitName="Apto 201 Beachfront"
        checkInLabel="Dec 20, 2026"
        checkOutLabel="Dec 27, 2026"
        totalAmount={3480}
      />
    </Box>
  ),
}

export const GuestBookingsPortal: Story = {
  render: () => (
    <Box className="max-w-3xl">
      <MyBookingsPanel
        bookings={[
          {
            id: 'b1',
            code: 'RES-2026-4410',
            propertyName: 'Pousada Mar Azul',
            unitName: 'Ocean View Suite',
            dateRange: { start: '2026-12-20', end: '2026-12-24' },
            guests: 2,
            nightlyRate: 540,
            totalPaid: 2160,
            status: 'active',
            refundPolicy: 'Free cancellation up to 48h before check-in.',
          },
          {
            id: 'b2',
            code: 'RES-2026-1098',
            propertyName: 'Edifício Costa Esmeralda',
            unitName: 'Apto 101',
            dateRange: { start: '2026-08-10', end: '2026-08-14' },
            guests: 4,
            nightlyRate: 420,
            totalPaid: 1680,
            status: 'past',
            refundPolicy: 'Completed stay.',
          },
        ]}
      />
    </Box>
  ),
}

export const HostBoard: Story = {
  render: () => (
    <HostUnitBoard
      units={[
        {
          id: 'u-101',
          code: 'Apto 101',
          label: 'Ground Floor • Pool Access',
          status: 'available',
          nextEvent: 'Check-in tomorrow at 14:00',
          icalSynced: true,
          icalSource: 'Airbnb / Booking',
        },
        {
          id: 'u-102',
          code: 'Apto 102',
          label: '1st Floor • Lateral Ocean View',
          status: 'occupied',
          currentGuest: 'Lucas Almeida',
          nextEvent: 'Check-out today at 12:00',
          icalSynced: true,
          icalSource: 'Booking.com',
        },
        {
          id: 'u-201',
          code: 'Apto 201',
          label: '2nd Floor • Beachfront',
          status: 'cleaning',
          datesBlocked: true,
          icalSynced: true,
          icalSource: 'Airbnb',
        },
      ]}
      movements={[
        {
          id: 'm1',
          type: 'check-in',
          unitCode: 'Apto 201',
          guestName: 'Marina Costa',
          time: '15:00',
        },
        {
          id: 'm2',
          type: 'check-out',
          unitCode: 'Apto 102',
          guestName: 'Lucas Almeida',
          time: '12:00',
        },
      ]}
    />
  ),
}

export const SplitMapListing: Story = {
  render: () => (
    <MapListingView
      listings={[
        {
          id: 'stay-1',
          mapPosition: { x: 35, y: 40 },
          clusterCount: 2,
          card: {
            title: 'Pousada Mar Azul',
            location: 'Praia do Rosa, Imbituba',
            images: [
              {
                src: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
                alt: 'Pousada Mar Azul pool',
              },
            ],
            badges: [{ label: 'Oceanfront', tone: 'primary' }],
            guests: 4,
            bedrooms: 2,
            bathrooms: 2,
            nightlyRate: 540,
            nights: 3,
          },
        },
        {
          id: 'stay-2',
          mapPosition: { x: 68, y: 62 },
          card: {
            title: 'Edifício Costa Esmeralda — Apto 102',
            location: 'Jurerê Internacional, Florianópolis',
            images: [
              {
                src: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80',
                alt: 'Coastal apartment living room',
              },
            ],
            badges: [{ label: 'Pet-friendly', tone: 'success' }],
            guests: 6,
            bedrooms: 3,
            bathrooms: 2,
            nightlyRate: 460,
            nights: 3,
          },
        },
      ]}
    />
  ),
}
