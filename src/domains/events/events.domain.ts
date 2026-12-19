import type {
  AttendeeCheckInStatus,
  BanquetEventType,
  BanquetQuoteSummary,
  TicketSector,
} from '../../sections/events'

export const ticketSectorMeta: Record<
  TicketSector,
  { label: string; tone: 'neutral' | 'warning' | 'primary' | 'success' }
> = {
  floor: { label: 'Pista', tone: 'neutral' },
  vip: { label: 'VIP', tone: 'warning' },
  'half-price': { label: 'Meia-entrada', tone: 'primary' },
  combo: { label: 'Combo', tone: 'success' },
}

export const attendeeStatusMeta: Record<
  AttendeeCheckInStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' }
> = {
  'checked-in': { label: 'Credenciado', tone: 'success' },
  pending: { label: 'Aguardando', tone: 'warning' },
  absent: { label: 'Ausente', tone: 'danger' },
}

export const banquetEventTypeMeta: Record<BanquetEventType, { label: string; minGuests: number }> =
  {
    wedding: { label: 'Casamento', minGuests: 50 },
    graduation: { label: 'Formatura', minGuests: 80 },
    corporate: { label: 'Corporativo', minGuests: 30 },
  }

/** Formats a numeric ticket or banquet amount using Brazilian Real currency formatting. */
export function formatEventsCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/** Builds a structured QR voucher payload string for event check-in. */
export function buildEventVoucherPayload(params: {
  voucherCode: string
  eventTitle: string
  tierName: string
  sector: TicketSector
  quantity: number
  buyerName: string
}): string {
  return JSON.stringify({
    code: params.voucherCode,
    event: params.eventTitle,
    tier: params.tierName,
    sector: params.sector,
    qty: params.quantity,
    buyer: params.buyerName,
  })
}

/** Builds a formatted WhatsApp quote summary message from a banquet simulation. */
export function buildBanquetWhatsAppMessage(
  summary: Pick<
    BanquetQuoteSummary,
    'venueName' | 'eventType' | 'eventDate' | 'guestCount' | 'menuTier' | 'addOns' | 'totalAmount'
  >,
): string {
  const eventLabel = banquetEventTypeMeta[summary.eventType].label
  const addOnsText =
    summary.addOns.length > 0
      ? summary.addOns
          .map((item) => `- ${item.name}: ${formatEventsCurrency(item.price)}`)
          .join('\n')
      : '- Nenhum adicional selecionado'

  return [
    `Olá, ${summary.venueName}! Gostaria de solicitar um orçamento:`,
    `Tipo de evento: ${eventLabel}`,
    `Data: ${summary.eventDate || 'A definir'}`,
    `Convidados: ${summary.guestCount} pessoas`,
    `Cardápio: ${summary.menuTier.name} (${formatEventsCurrency(summary.menuTier.pricePerGuest)}/pessoa)`,
    `Adicionais:\n${addOnsText}`,
    `Investimento estimado: ${formatEventsCurrency(summary.totalAmount)}`,
  ].join('\n')
}

/** Builds a WhatsApp deep link with pre-filled event or banquet quote text. */
export function buildEventsWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export const EventsDomain = {
  ticketSectorMeta,
  attendeeStatusMeta,
  banquetEventTypeMeta,
  formatEventsCurrency,
  buildEventVoucherPayload,
  buildBanquetWhatsAppMessage,
  buildEventsWhatsAppUrl,
} as const

export * from '../../sections/events'
