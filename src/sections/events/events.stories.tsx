import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  BanquetQuoteSimulator,
  CheckInValidator,
  EventLanding,
  type AttendeeRecord,
  type BanquetAddOn,
  type EventSpeaker,
  type EventVenueZone,
  type MenuTierOption,
  type TicketTier,
} from './index'

const meta: Meta = {
  title: 'Solutions/Events/Events Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Complete events, ticketing, gate check-in, and banquet venue suite: `EventLanding`, `TicketTierSelector`, `CheckInValidator`, `AttendeeList`, and `BanquetQuoteSimulator`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleSpeakers: EventSpeaker[] = [
  {
    id: 'spk-1',
    name: 'Clara Vasconcelos',
    role: 'Head of Live Experience',
    topic: 'Immersive Stage Design & Crowd Flow',
    stage: 'Main Stage',
    timeSlot: '19:00 - 20:00',
  },
  {
    id: 'spk-2',
    name: 'DJ Thiago Moura',
    role: 'Resident Producer',
    topic: 'Electronic Sunset Showcase',
    stage: 'Garden Deck',
    timeSlot: '20:30 - 22:00',
  },
  {
    id: 'spk-3',
    name: 'Marina & Banda',
    role: 'Headline Act',
    topic: 'Acoustic & Brass Live Tour',
    stage: 'Main Stage',
    timeSlot: '22:30 - 00:00',
  },
]

const sampleVenueZones: EventVenueZone[] = [
  { id: 'z-floor', name: 'Pista Central', sector: 'floor', capacityLabel: '800 lugares' },
  { id: 'z-vip', name: 'Camarote VIP', sector: 'vip', capacityLabel: '180 lugares' },
  { id: 'z-half', name: 'Meia-entrada', sector: 'half-price', capacityLabel: '240 lugares' },
  { id: 'z-combo', name: 'Combo 2 Dias', sector: 'combo', capacityLabel: '120 lugares' },
]

const sampleTiers: TicketTier[] = [
  {
    id: 'tier-floor-1',
    name: 'Pista — 1º Lote',
    sector: 'floor',
    batchLabel: '1º Lote',
    price: 120,
    remaining: 42,
    perks: ['Acesso à Pista Central', 'Praça de alimentação'],
  },
  {
    id: 'tier-vip-1',
    name: 'VIP Open Lounge — 2º Lote',
    sector: 'vip',
    batchLabel: '2º Lote',
    price: 290,
    remaining: 15,
    perks: ['Visão privilegiada do palco', 'Bar exclusivo e banheiros dedicados'],
  },
  {
    id: 'tier-half-1',
    name: 'Meia-entrada Estudante',
    sector: 'half-price',
    batchLabel: '1º Lote',
    price: 60,
    remaining: 20,
    perks: ['Mediante documento estudantil ou DNE'],
  },
  {
    id: 'tier-combo-1',
    name: 'Combo Amigos (2 Ingressos)',
    sector: 'combo',
    batchLabel: 'Promocional',
    price: 210,
    remaining: 8,
    perks: ['2 acessos Pista Central', 'Fast-pass na entrada'],
  },
]

const sampleAttendees: AttendeeRecord[] = [
  {
    id: 'att-1',
    name: 'Mariana Duarte',
    email: 'mariana@exemplo.com',
    ticketCode: 'AMT-VIP-001',
    sector: 'vip',
    tierName: 'VIP Open Lounge',
    status: 'checked-in',
    checkedInAt: '18:42',
  },
  {
    id: 'att-2',
    name: 'Rafael Costa',
    email: 'rafael@exemplo.com',
    ticketCode: 'AMT-FLR-002',
    sector: 'floor',
    tierName: 'Pista — 1º Lote',
    status: 'pending',
  },
  {
    id: 'att-3',
    name: 'Juliana Mendes',
    email: 'juliana@exemplo.com',
    ticketCode: 'AMT-HLF-003',
    sector: 'half-price',
    tierName: 'Meia-entrada',
    status: 'absent',
  },
  {
    id: 'att-4',
    name: 'Bruno Oliveira',
    email: 'bruno@exemplo.com',
    ticketCode: 'AMT-CMB-004',
    sector: 'combo',
    tierName: 'Combo Amigos',
    status: 'checked-in',
    checkedInAt: '19:05',
  },
]

const sampleMenuTiers: MenuTierOption[] = [
  {
    id: 'menu-classic',
    name: 'Coquetel & Jantar Clássico',
    description: 'Entradas frias, 2 opções de prato principal e sobremesa.',
    pricePerGuest: 185,
    includesOpenBar: false,
  },
  {
    id: 'menu-premium',
    name: 'Gastronomia Premium + Open Bar',
    description: 'Ilha gastronômica completa, jantar empratado e drinks autorais.',
    pricePerGuest: 295,
    includesOpenBar: true,
  },
]

const sampleAddOns: BanquetAddOn[] = [
  {
    id: 'addon-dj',
    category: 'dj',
    name: 'DJ + Sonorização & Iluminação',
    description: '6 horas de pista com equipamento completo e pista de LED.',
    price: 3200,
  },
  {
    id: 'addon-decor',
    category: 'decor',
    name: 'Decoração Floral Personalizada',
    description: 'Arranjos naturais, mesa do bolo e lounge receptivo.',
    price: 4800,
  },
  {
    id: 'addon-photo',
    category: 'photo',
    name: 'Fotografia & Cobertura em Vídeo',
    description: '2 fotógrafos, filmagem 4K e entrega digital em 7 dias.',
    price: 4100,
  },
]

export const EventLandingAndTicketing: Story = {
  name: 'EventLanding & TicketTierSelector',
  render: () => (
    <EventLanding
      title="Festival Ametista Live 2026"
      subtitle="Uma noite de música, design de palco e experiências gastronômicas ao ar livre."
      eventDateIso="2026-12-28T20:00:00-03:00"
      dateLabel="28 de Dezembro de 2026 • Abertura às 18h"
      venueName="Arena Parque Villa"
      cityLabel="São Paulo, SP"
      speakers={sampleSpeakers}
      tiers={sampleTiers}
      venueZones={sampleVenueZones}
    />
  ),
}

export const CheckInAndAttendeeList: Story = {
  name: 'CheckInValidator & AttendeeList',
  render: () => (
    <CheckInValidator
      eventTitle="Festival Ametista Live 2026"
      attendees={sampleAttendees}
    />
  ),
}

export const BanquetSimulator: Story = {
  name: 'BanquetQuoteSimulator',
  render: () => (
    <BanquetQuoteSimulator
      venueName="Espaço Jardim Imperial"
      menuTiers={sampleMenuTiers}
      addOns={sampleAddOns}
      whatsappPhone="5511999990000"
    />
  ),
}
