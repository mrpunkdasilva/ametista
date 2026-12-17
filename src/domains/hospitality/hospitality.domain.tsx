import { useState } from 'react'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { Box, Grid, Heading, Region, Stack, Text } from '../../primitives'
import {
  BookingCalculatorCard,
  BookingCheckoutFlow,
  HostUnitBoard,
  MapListingView,
  MyBookingsPanel,
  StaySearchBar,
  type BookingRecord,
  type DailyMovement,
  type HostUnit,
  type MapListingItem,
  type StayCategoryId,
  type UnitOperationalStatus,
} from '../../sections/hospitality'

export type HospitalityCurrency = 'BRL'

/** Formats a numeric monetary value using Brazilian Real currency formatting. */
export function formatHospitalityCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

const SAMPLE_LISTINGS: readonly MapListingItem[] = [
  {
    id: 'pousada-mar-azul',
    mapPosition: { x: 32, y: 42 },
    clusterCount: 2,
    card: {
      title: 'Pousada Mar Azul — Beachfront Suites',
      location: 'Praia do Rosa, Imbituba',
      images: [
        {
          src: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
          alt: 'Oceanfront pool and deck at Pousada Mar Azul',
        },
        {
          src: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
          alt: 'Ocean view suite with balcony',
        },
      ],
      badges: [
        { label: 'Oceanfront', tone: 'primary' },
        { label: 'Superhost', tone: 'success' },
      ],
      rating: 4.9,
      reviewCount: 128,
      guests: 4,
      bedrooms: 2,
      bathrooms: 2,
      nightlyRate: 540,
      nights: 4,
      units: [
        {
          id: 'suite-mar',
          name: 'Ocean View Suite',
          capacitySummary: 'Up to 2 guests • King bed • Private balcony',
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
              description: 'Includes coastal buffet',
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
        {
          id: 'apto-201',
          name: 'Apto 201 Beachfront',
          capacitySummary: 'Up to 4 guests • 2 bedrooms • Full kitchen',
          availableCount: 1,
          rates: [
            {
              id: 'room-only',
              label: 'Room only',
              description: 'Non-refundable',
              nightlyRate: 620,
            },
            {
              id: 'breakfast',
              label: 'With breakfast',
              description: 'Includes coastal buffet',
              nightlyRate: 690,
            },
          ],
        },
      ],
    },
  },
  {
    id: 'costa-esmeralda-102',
    mapPosition: { x: 64, y: 58 },
    card: {
      title: 'Edifício Costa Esmeralda — Apto 102',
      location: 'Jurerê Internacional, Florianópolis',
      images: [
        {
          src: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80',
          alt: 'Bright coastal apartment living room',
        },
      ],
      badges: [
        { label: 'Free cancellation', tone: 'success' },
        { label: 'Pet-friendly', tone: 'neutral' },
      ],
      rating: 4.8,
      reviewCount: 74,
      guests: 6,
      bedrooms: 3,
      bathrooms: 2,
      nightlyRate: 460,
      nights: 4,
    },
  },
]

const INITIAL_UNITS: readonly HostUnit[] = [
  {
    id: 'u-101',
    code: 'Apto 101',
    label: 'Ground Floor • Garden & Pool',
    status: 'available',
    nextEvent: 'Check-in tomorrow at 14:00',
    datesBlocked: false,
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
    datesBlocked: false,
    icalSynced: true,
    icalSource: 'Booking.com',
  },
  {
    id: 'u-201',
    code: 'Apto 201',
    label: '2nd Floor • Beachfront Penthouse',
    status: 'cleaning',
    nextEvent: 'Check-in today at 15:00',
    datesBlocked: true,
    icalSynced: true,
    icalSource: 'Airbnb',
  },
]

const INITIAL_MOVEMENTS: readonly DailyMovement[] = [
  {
    id: 'mov-1',
    type: 'check-in',
    unitCode: 'Apto 201',
    guestName: 'Marina Costa',
    time: '15:00',
    completed: false,
  },
  {
    id: 'mov-2',
    type: 'check-out',
    unitCode: 'Apto 102',
    guestName: 'Lucas Almeida',
    time: '12:00',
    completed: false,
  },
]

const INITIAL_BOOKINGS: readonly BookingRecord[] = [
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
    refundPolicy: 'Free cancellation up to 48 hours before check-in. 50% refund afterwards.',
  },
  {
    id: 'bk-2',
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
]

export interface HospitalityDomainProps {
  /** Initial active tab in the domain showcase. */
  defaultTab?: 'explore' | 'checkout' | 'bookings' | 'host'
  className?: string
}

/**
 * Complete Hospitality, Pousadas & Vacation Rental domain showcase composing
 * search, split map+list explorer, stay calculator, Brazilian checkout/web check-in,
 * guest booking portal, and host unit management board.
 */
export function HospitalityDomain({
  defaultTab = 'explore',
  className,
}: HospitalityDomainProps) {
  const [activeTab, setActiveTab] = useState<string>(defaultTab)
  const [selectedCategories, setSelectedCategories] = useState<StayCategoryId[]>(['oceanfront'])
  const [units, setUnits] = useState<HostUnit[]>([...INITIAL_UNITS])
  const [movements, setMovements] = useState<DailyMovement[]>([...INITIAL_MOVEMENTS])
  const [bookings, setBookings] = useState<BookingRecord[]>([...INITIAL_BOOKINGS])
  const [checkoutTotal, setCheckoutTotal] = useState<number>(2780)

  const handleStatusChange = (unitId: string, status: UnitOperationalStatus) => {
    setUnits((prev) => prev.map((u) => (u.id === unitId ? { ...u, status } : u)))
  }

  const handleToggleBlockDates = (unitId: string, datesBlocked: boolean) => {
    setUnits((prev) => prev.map((u) => (u.id === unitId ? { ...u, datesBlocked } : u)))
  }

  const handleCompleteMovement = (movementId: string) => {
    setMovements((prev) =>
      prev.map((m) => (m.id === movementId ? { ...m, completed: true } : m)),
    )
  }

  const tabs: TabItem[] = [
    {
      value: 'explore',
      label: 'Explore & Calculate',
      content: (
        <Stack space={6} className="pt-4">
          <StaySearchBar
            defaultDestination="Praia do Rosa"
            minNights={2}
            selectedCategories={selectedCategories}
            onCategoriesChange={setSelectedCategories}
          />

          <Grid columns={1} space={6} className="xl:grid-cols-[1.5fr_0.9fr] xl:items-start">
            <MapListingView
              listings={SAMPLE_LISTINGS}
              onSelectListing={() => setActiveTab('checkout')}
            />
            <BookingCalculatorCard
              title="Pousada Mar Azul — 7 nights"
              nights={7}
              nightlyRate={540}
              weekendNightlyRate={640}
              weekendNights={2}
              seasonalLabel="Summer season"
              onReserve={(summary) => {
                setCheckoutTotal(summary.total)
                setActiveTab('checkout')
              }}
            />
          </Grid>
        </Stack>
      ),
    },
    {
      value: 'checkout',
      label: 'Checkout & Voucher',
      content: (
        <Box className="pt-4">
          <BookingCheckoutFlow
            propertyName="Pousada Mar Azul"
            unitName="Apto 201 Beachfront"
            checkInLabel="Dec 20, 2026"
            checkOutLabel="Dec 27, 2026"
            totalAmount={checkoutTotal}
          />
        </Box>
      ),
    },
    {
      value: 'bookings',
      label: 'My Bookings',
      content: (
        <Box className="pt-4">
          <MyBookingsPanel
            bookings={bookings}
            onUpdateBooking={(bookingId, updates) => {
              setBookings((prev) =>
                prev.map((b) =>
                  b.id === bookingId
                    ? {
                        ...b,
                        dateRange: updates.dateRange,
                        guests: updates.guests,
                        totalPaid: b.totalPaid + updates.differenceAmount,
                      }
                    : b,
                ),
              )
            }}
            onCancelBooking={(bookingId) => {
              setBookings((prev) =>
                prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b)),
              )
            }}
          />
        </Box>
      ),
    },
    {
      value: 'host',
      label: 'Host Unit Board',
      content: (
        <Box className="pt-4">
          <HostUnitBoard
            units={units}
            movements={movements}
            onStatusChange={handleStatusChange}
            onToggleBlockDates={handleToggleBlockDates}
            onCompleteMovement={handleCompleteMovement}
          />
        </Box>
      ),
    },
  ]

  return (
    <Region aria-label="Hospitality domain showcase" className={className}>
      <Stack space={5}>
        <Stack space={1}>
          <Heading level={2} className="text-2xl font-bold text-am-foreground">
            Hospitality, Pousadas &amp; Beach Rentals
          </Heading>
          <Text variant="body-small" color="muted">
            End-to-end reservation engine, Brazilian Pix split checkout, guest portal, and host
            unit operations.
          </Text>
        </Stack>

        <Tabs
          label="Hospitality workspace views"
          items={tabs}
          value={activeTab}
          onValueChange={setActiveTab}
        />
      </Stack>
    </Region>
  )
}

export * from '../../sections/hospitality'
