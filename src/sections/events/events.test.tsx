import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  buildBanquetWhatsAppMessage,
  buildEventsWhatsAppUrl,
  EventsDomain,
  formatEventsCurrency,
} from '../../domains/events'
import { expectNoA11yViolations } from '../../tests/a11y'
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

const speakers: EventSpeaker[] = [
  {
    id: 'spk-1',
    name: 'Clara Vasconcelos',
    role: 'Head of Live Experience',
    topic: 'Immersive Stage Design',
    stage: 'Main Stage',
    timeSlot: '19:00 - 20:00',
  },
]

const venueZones: EventVenueZone[] = [
  { id: 'z-floor', name: 'Pista Central', sector: 'floor', capacityLabel: '800 lugares' },
  { id: 'z-vip', name: 'Camarote VIP', sector: 'vip', capacityLabel: '180 lugares' },
]

const tiers: TicketTier[] = [
  {
    id: 'tier-floor-1',
    name: 'Pista — 1º Lote',
    sector: 'floor',
    batchLabel: '1º Lote',
    price: 120,
    remaining: 42,
    perks: ['Acesso à Pista Central'],
  },
  {
    id: 'tier-vip-1',
    name: 'VIP Open Lounge — 2º Lote',
    sector: 'vip',
    batchLabel: '2º Lote',
    price: 290,
    remaining: 15,
    perks: ['Visão privilegiada'],
  },
  {
    id: 'tier-half-1',
    name: 'Meia-entrada Estudante',
    sector: 'half-price',
    batchLabel: '1º Lote',
    price: 60,
    remaining: 20,
  },
  {
    id: 'tier-combo-1',
    name: 'Combo Amigos',
    sector: 'combo',
    batchLabel: 'Promocional',
    price: 210,
    remaining: 8,
  },
]

const attendees: AttendeeRecord[] = [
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
]

const menuTiers: MenuTierOption[] = [
  {
    id: 'menu-classic',
    name: 'Coquetel & Jantar Clássico',
    description: 'Entradas frias e jantar.',
    pricePerGuest: 185,
    includesOpenBar: false,
  },
  {
    id: 'menu-premium',
    name: 'Gastronomia Premium + Open Bar',
    description: 'Ilha gastronômica e drinks autorais.',
    pricePerGuest: 295,
    includesOpenBar: true,
  },
]

const addOns: BanquetAddOn[] = [
  {
    id: 'addon-dj',
    category: 'dj',
    name: 'DJ + Sonorização',
    description: '6 horas de pista.',
    price: 3200,
  },
  {
    id: 'addon-decor',
    category: 'decor',
    name: 'Decoração Floral',
    description: 'Arranjos naturais.',
    price: 4800,
  },
  {
    id: 'addon-photo',
    category: 'photo',
    name: 'Fotografia & Vídeo',
    description: '2 fotógrafos.',
    price: 4100,
  },
]

describe('Events Section & EventsDomain', () => {
  it('renders EventLanding with countdown, speakers, sector filter, and copyable QR voucher checkout', async () => {
    const user = userEvent.setup()
    const onCheckout = vi.fn()

    const { container } = render(
      <EventLanding
        title="Festival Ametista Live"
        subtitle="Música e experiências"
        eventDateIso="2026-12-28T20:00:00-03:00"
        dateLabel="28 de Dezembro de 2026"
        venueName="Arena Parque Villa"
        cityLabel="São Paulo, SP"
        speakers={speakers}
        tiers={tiers}
        venueZones={venueZones}
        onCheckout={onCheckout}
      />,
    )

    expect(screen.getByText('Festival Ametista Live')).toBeInTheDocument()
    expect(screen.getByText('Clara Vasconcelos')).toBeInTheDocument()
    expect(screen.getByText('Contagem regressiva')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'VIP' }))
    expect(screen.getByText('VIP Open Lounge — 2º Lote')).toBeInTheDocument()
    expect(screen.queryByText('Combo Amigos')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Selecionar ingresso' }))
    await user.click(screen.getByRole('button', { name: 'Aumentar quantidade' }))
    await user.type(screen.getByLabelText(/Nome do participante/i), 'Mariana Duarte')
    await user.type(screen.getByLabelText(/E-mail para envio/i), 'mariana@exemplo.com')
    await user.click(screen.getByRole('button', { name: /Gerar voucher QR Code/i }))

    expect(onCheckout).toHaveBeenCalledTimes(1)
    expect(onCheckout.mock.calls[0]?.[0]).toMatchObject({
      buyerName: 'Mariana Duarte',
      sector: 'vip',
      quantity: 2,
      totalAmount: 580,
    })
    expect(screen.getByRole('button', { name: /Copiar código do voucher/i })).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('validates gate check-in by ticket code, searches attendees, and updates MetricStrip', async () => {
    const user = userEvent.setup()
    const onToggleCheckIn = vi.fn()

    const { container } = render(
      <CheckInValidator
        eventTitle="Festival Ametista Live"
        attendees={attendees}
        onToggleCheckIn={onToggleCheckIn}
      />,
    )

    expect(screen.getByText('33%')).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Validar código do ingresso/i), 'AMT-FLR-002')
    await user.click(screen.getByRole('button', { name: /Validar código/i }))

    expect(onToggleCheckIn).toHaveBeenCalledTimes(1)
    expect(screen.getByText('67%')).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Buscar por nome/i), 'Juliana')
    expect(screen.getByText('Juliana Mendes')).toBeInTheDocument()
    expect(screen.queryByText('Mariana Duarte')).not.toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('calculates banquet quote with DatePicker, guests, menu tier, add-ons, and WhatsApp message', async () => {
    const user = userEvent.setup()
    const onSendWhatsApp = vi.fn()

    const { container } = render(
      <BanquetQuoteSimulator
        venueName="Espaço Jardim Imperial"
        menuTiers={menuTiers}
        addOns={addOns}
        defaultGuestCount={100}
        onSendWhatsApp={onSendWhatsApp}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Formatura' }))
    await user.click(screen.getByRole('button', { name: '150' }))

    const chooseButtons = screen.getAllByRole('button', { name: /Escolher cardápio/i })
    await user.click(chooseButtons[0]!)

    await user.click(screen.getByLabelText(/DJ \+ Sonorização/i))
    await user.click(screen.getByRole('button', { name: /Enviar orçamento no WhatsApp/i }))

    expect(onSendWhatsApp).toHaveBeenCalledTimes(1)
    expect(onSendWhatsApp.mock.calls[0]?.[0]).toMatchObject({
      eventType: 'graduation',
      guestCount: 150,
      subtotalMenu: 44250,
      subtotalAddOns: 3200,
      totalAmount: 47450,
    })
    expect(
      screen.getByRole('button', { name: /Copiar orçamento para WhatsApp/i }),
    ).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('exposes EventsDomain metadata and formatting helpers', () => {
    expect(EventsDomain.ticketSectorMeta.vip.label).toBe('VIP')
    expect(EventsDomain.attendeeStatusMeta['checked-in'].tone).toBe('success')
    expect(formatEventsCurrency(290)).toContain('290,00')

    const message = buildBanquetWhatsAppMessage({
      venueName: 'Espaço Jardim Imperial',
      eventType: 'wedding',
      eventDate: '2026-11-21',
      guestCount: 120,
      menuTier: menuTiers[0]!,
      addOns: [addOns[0]!],
      totalAmount: 25400,
    })

    expect(message).toContain('Casamento')
    expect(message).toContain('120 pessoas')

    const url = buildEventsWhatsAppUrl('(11) 99999-0000', message)
    expect(url).toContain('https://wa.me/11999990000?text=')
  })
})
