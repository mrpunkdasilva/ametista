import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { AestheticsClinical } from './aesthetics-clinical'
import { AppointmentSlotPicker, BookingConfirmation } from './appointment-picker'
import { BeautyRetention } from './beauty-retention'
import { ProfessionalSelector } from './professional-selector'
import { SalonAgendaBoard } from './salon-agenda-board'
import { SalonHeader } from './salon-header'
import { ServiceCatalog, type SelectedServiceEntry } from './service-catalog'

const meta: Meta = {
  title: 'Solutions/Beauty/Salon & Aesthetics',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Complete beauty salon, barbershop, and aesthetics clinic booking, clinical screening, retention, and internal operations suite.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleBranches = [
  {
    id: 'jardins',
    name: 'Ametista Atelier Jardins',
    neighborhood: 'Jardins',
    address: 'Alameda Lorena, 1420 • Sao Paulo',
    isOpen: true,
    nextSlotLabel: 'Next slot today at 14:30',
    openingHours: [
      { day: 'Tue - Fri', hours: '09:00 - 20:00' },
      { day: 'Saturday', hours: '09:00 - 18:00' },
    ],
    latenessPolicy: '15-minute grace period before rescheduling.',
    cancellationPolicy: 'Free cancellation or reschedule up to 24 hours in advance.',
    paymentMethods: ['Pix', 'Credit Card', 'Debit', 'Gift Card'],
  },
  {
    id: 'pinheiros',
    name: 'Ametista Lab Pinheiros',
    neighborhood: 'Pinheiros',
    address: 'Rua dos Pinheiros, 810 • Sao Paulo',
    isOpen: true,
    nextSlotLabel: 'Next slot today at 16:00',
    latenessPolicy: '10-minute grace period.',
    cancellationPolicy: '24h notice required.',
    paymentMethods: ['Pix', 'Credit Card'],
  },
]

const sampleServices = [
  {
    id: 'cut-blowout',
    name: 'Signature Haircut & Blowout',
    description: 'Includes scalp ritual, precision cut, and thermal finishing.',
    category: 'Hair' as const,
    durationMinutes: 60,
    price: 85,
    promoBadge: 'Blowout Tuesday -15%',
    variants: [
      { id: 'short', label: 'Short', durationMinutes: 45, price: 75 },
      { id: 'medium', label: 'Medium', durationMinutes: 60, price: 85 },
      { id: 'long', label: 'Long', durationMinutes: 75, price: 105 },
    ],
  },
  {
    id: 'beard-ritual',
    name: 'Hot Towel Beard Ritual',
    description: 'Steam therapy, straight-razor contour, and essential oil balm.',
    category: 'Beard' as const,
    durationMinutes: 35,
    price: 45,
  },
  {
    id: 'laser-session',
    name: 'Diode Laser Hair Removal',
    description: 'Cooled-tip laser tailored to skin phototype.',
    category: 'Laser & Waxing' as const,
    durationMinutes: 40,
    price: 60,
    isStartingPrice: true,
    variants: [
      { id: 'underarm', label: 'Underarms', durationMinutes: 20, price: 60 },
      { id: 'full-legs', label: 'Full Legs', durationMinutes: 45, price: 140 },
    ],
  },
  {
    id: 'facial-peeling',
    name: 'Illuminating Enzymatic Peeling',
    description: 'Gentle cellular renewal with soothing LED mask.',
    category: 'Facial Aesthetics' as const,
    durationMinutes: 50,
    price: 120,
  },
]

const sampleProfessionals = [
  {
    id: 'clara',
    name: 'Clara Monteiro',
    role: 'Master Visagist',
    rating: 4.9,
    reviewCount: 184,
    nextAvailableLabel: 'Today 14:30',
    specialties: ['Balayage', 'Precision Cut'],
  },
  {
    id: 'rafael',
    name: 'Rafael Duarte',
    role: 'Master Barber',
    rating: 4.8,
    reviewCount: 129,
    nextAvailableLabel: 'Today 15:15',
    specialties: ['Beard Sculpting', 'Fade'],
  },
]

function HeaderAndCatalogDemo() {
  const [branchId, setBranchId] = useState('jardins')
  const [selected, setSelected] = useState<SelectedServiceEntry[]>([])
  return (
    <div className="space-y-8">
      <SalonHeader
        name="Ametista Beauty & Aesthetics"
        tagline="Hair Atelier, Clinical Aesthetics & Brow Studio"
        rating={4.9}
        reviewCount={342}
        badges={['Unisex', 'Parking', 'Accessible', 'Vegan Products', 'Air-conditioned']}
        branches={sampleBranches}
        selectedBranchId={branchId}
        onBranchChange={setBranchId}
      />
      <ServiceCatalog
        services={sampleServices}
        selectedServices={selected}
        onSelectionChange={setSelected}
        packages={[
          {
            id: 'pkg-1',
            name: 'Lymphatic Drainage (5 Sessions)',
            usedSessions: 3,
            totalSessions: 5,
            expiresLabel: 'Valid until Dec 31, 2026',
          },
        ]}
      />
    </div>
  )
}

export const HeaderAndCatalog: Story = {
  render: () => <HeaderAndCatalogDemo />,
}

export const ProfessionalsAndBooking: Story = {
  render: () => (
    <div className="space-y-8">
      <ProfessionalSelector
        professionals={sampleProfessionals}
        hasMultipleServices
        portfolio={[
          {
            id: 'p1',
            title: 'Sun-kissed Honey Balayage',
            professionalName: 'Clara Monteiro',
            beforeDescription: 'Faded box dye with uneven brassy mid-lengths.',
            afterDescription: 'Seamless dimensional honey tone with gloss finish.',
          },
        ]}
      />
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
          { id: 's3', time: '14:30', period: 'afternoon', available: true },
          { id: 's4', time: '19:00', period: 'evening', available: true },
        ]}
      />
      <BookingConfirmation
        serviceSummary="Signature Haircut & Blowout"
        appointmentDateTime="Dec 18, 2026 at 14:30"
        professionalName="Clara Monteiro"
        totalLabel="$85.00"
      />
    </div>
  ),
}

export const ClinicalAndNicheModules: Story = {
  render: () => <AestheticsClinical />,
}

export const RetentionAndReviews: Story = {
  render: () => (
    <BeautyRetention
      plans={[
        {
          id: 'beard-club',
          name: 'Unlimited Beard Club',
          priceLabel: '$49/mo',
          creditsLabel: 'Unlimited visits',
          benefits: ['Weekly hot towel trim', '10% off home care', 'Priority booking'],
          highlighted: true,
        },
        {
          id: 'nail-club',
          name: 'Gel Nail Club',
          priceLabel: '$79/mo',
          creditsLabel: '2 sessions / month',
          benefits: ['Gel manicure + pedicure', 'Free soak-off'],
        },
        {
          id: 'laser-club',
          name: 'Laser Maintenance Club',
          priceLabel: '$99/mo',
          creditsLabel: '2 regions / month',
          benefits: ['Custom diode settings', 'Soothing post-care'],
        },
      ]}
      homeCareProducts={[
        {
          id: 'hc1',
          name: 'Post-Keratin Silk Shampoo',
          recommendedFor: 'Recommended after Blowout & Smoothing',
          priceLabel: '$32.00',
        },
        {
          id: 'hc2',
          name: 'Mineral Tinted SPF 50+',
          recommendedFor: 'Essential after Facial Peeling',
          priceLabel: '$38.00',
        },
        {
          id: 'hc3',
          name: 'Cedarwood Beard Balm',
          recommendedFor: 'Daily hydration after Beard Ritual',
          priceLabel: '$24.00',
        },
      ]}
      reviews={[
        {
          id: 'r1',
          author: 'Beatriz Alves',
          serviceName: 'Signature Haircut & Blowout',
          punctuality: 5,
          hygiene: 5,
          result: 5,
          service: 5,
          comment: 'Spotless studio and Clara understood the exact layers I wanted.',
          studioReply: 'Thank you, Beatriz! Looking forward to your next visit.',
          hasPhoto: true,
        },
      ]}
    />
  ),
}

export const InternalAgendaAndCheckout: Story = {
  render: () => (
    <SalonAgendaBoard
      specialistColumns={[
        { id: 'clara', label: 'Clara Monteiro', subtitle: 'Visagist • Chair 01' },
        { id: 'rafael', label: 'Rafael Duarte', subtitle: 'Barber • Chair 02' },
        { id: 'cabin-1', label: 'Dr. Helena Costa', subtitle: 'Aesthetics • Cabin A' },
      ]}
      roomColumns={[
        { id: 'chair-1', label: 'Styling Chair 01' },
        { id: 'cabin-a', label: 'Laser & Facial Cabin A' },
      ]}
      blocks={[
        {
          id: 'b1',
          columnId: 'clara',
          timeRange: '10:00 - 11:00',
          title: 'Balayage & Gloss',
          clientName: 'Juliana Ferreira',
          status: 'in-service',
        },
        {
          id: 'b2',
          columnId: 'clara',
          timeRange: '12:00 - 13:00',
          title: 'Lunch Break',
          isBreak: true,
        },
        {
          id: 'b3',
          columnId: 'rafael',
          timeRange: '11:00 - 11:45',
          title: 'Beard Ritual',
          clientName: 'Bruno Rocha',
          status: 'confirmed',
          hasConflict: true,
        },
        {
          id: 'b4',
          columnId: 'cabin-1',
          timeRange: '14:00 - 15:00',
          title: 'Enzymatic Peeling',
          clientName: 'Carla Dias',
          status: 'arrived',
        },
      ]}
      checkoutStockItems={[
        {
          id: 'st1',
          name: 'Oxidant Cream 20vol (60ml)',
          quantityUsed: 1,
          remainingStock: 2,
          lowStockThreshold: 3,
          unitPrice: 12,
        },
        {
          id: 'st2',
          name: 'Post-Color Mask Sachet',
          quantityUsed: 1,
          remainingStock: 14,
          lowStockThreshold: 3,
          unitPrice: 18,
        },
      ]}
      metrics={[
        {
          id: 'occ',
          label: 'Occupancy Rate',
          value: '86%',
          change: '+4% vs last week',
          trend: 'up',
        },
        { id: 'noshow', label: 'No-show Rate', value: '2.1%', change: '-1.2%', trend: 'up' },
        { id: 'ticket', label: 'Average Ticket', value: '$94.50', change: '+$8.00', trend: 'up' },
        { id: 'return', label: 'Client Return', value: '74%', change: '+3%', trend: 'up' },
      ]}
      chartData={[
        { label: 'Tue', value: 78 },
        { label: 'Wed', value: 82 },
        { label: 'Thu', value: 88 },
        { label: 'Fri', value: 94 },
        { label: 'Sat', value: 98 },
      ]}
    />
  ),
}
