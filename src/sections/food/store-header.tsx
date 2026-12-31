import {
  CalendarClock,
  Clock,
  CreditCard,
  Info,
  MapPin,
  QrCode,
  ShoppingBag,
  Star,
  Store,
  Truck,
  UtensilsCrossed,
} from 'lucide-react'
import { useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Avatar } from '../../components/avatar/avatar'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Dialog } from '../../components/dialog/dialog'
import { Divider } from '../../components/divider/divider'
import { Input } from '../../components/input/input'
import { Select, type SelectOption } from '../../components/select/select'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import {
  Box,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Heading,
  Inline,
  LandmarkHeader,
  List,
  ListItem,
  Region,
  Span,
  Stack,
  Text,
} from '../../primitives'

export type StoreOrderMode = 'delivery' | 'pickup' | 'table'
export type StoreScheduleMode = 'now' | 'later'

export interface StoreOpeningHour {
  /** Day of the week label (e.g. "Segunda-feira"). */
  day: string
  /** Formatted opening hours (e.g. "18:00 - 23:30" or "Fechado"). */
  hours: string
  /** Highlights the current day in the Store Info dialog. */
  isToday?: boolean
}

export interface StoreScheduleSlot {
  /** Unique slot identifier. */
  id: string
  /** Human-readable date and time window (e.g. "Hoje • 19:30 - 20:00"). */
  label: string
}

export interface StoreHeaderProps {
  /** Storefront display name. */
  storeName: string
  /** Short description, cuisine type, or specialty. */
  storeDescription?: string
  /** Optional cover banner image URL (`aspect-[16/9]` / responsive banner). */
  coverImageUrl?: string
  /** Optional store logo image URL. */
  logoUrl?: string
  /** Fallback initials when `logoUrl` is omitted. */
  logoInitials?: string
  /** Formatted rating score (e.g. "4.9"). */
  rating?: string
  /** Formatted review count (e.g. "(640+)" or "640 avaliações"). */
  ratingCount?: string
  /** Distance from customer (e.g. "1,8 km"). */
  distance?: string
  /** Estimated delivery or prep time (e.g. "25-35 min"). */
  deliveryTime?: string
  /** Minimum order label (e.g. "Pedido mín. R$ 25,00"). */
  minOrder?: string
  /** Whether the store is currently open for immediate orders. */
  isOpen?: boolean
  /** Next opening time shown when `isOpen` is `false` (e.g. "às 18:00"). */
  nextOpenTime?: string
  /** Full storefront address shown in the Store Info dialog. */
  address: string
  /** Delivery neighborhood / fee summary shown when `orderMode === 'delivery'`. */
  deliverySummary?: string
  /** Pickup instructions shown when `orderMode === 'pickup'`. */
  pickupSummary?: string
  /** Accepted payment methods displayed in the Store Info dialog. */
  paymentMethods?: readonly string[]
  /** Weekly opening hours displayed in the Store Info dialog. */
  openingHours?: readonly StoreOpeningHour[]
  /** Available fulfillment modes (defaults to `['delivery', 'pickup', 'table']`). */
  availableModes?: readonly StoreOrderMode[]
  /** Controlled order fulfillment mode. */
  orderMode?: StoreOrderMode
  /** Initial uncontrolled order fulfillment mode. */
  defaultOrderMode?: StoreOrderMode
  /** Callback invoked when the fulfillment mode changes. */
  onOrderModeChange?: (mode: StoreOrderMode) => void
  /** Controlled table number when `orderMode === 'table'`. */
  tableNumber?: string
  /** Initial uncontrolled table number. */
  defaultTableNumber?: string
  /** Callback invoked when the table number changes. */
  onTableNumberChange?: (tableNumber: string) => void
  /** Controlled schedule mode (`'now'` or `'later'`). */
  scheduleMode?: StoreScheduleMode
  /** Initial uncontrolled schedule mode. */
  defaultScheduleMode?: StoreScheduleMode
  /** Callback invoked when the schedule mode changes. */
  onScheduleModeChange?: (mode: StoreScheduleMode) => void
  /** Available time slots for scheduled orders. */
  scheduleSlots?: readonly StoreScheduleSlot[]
  /** Controlled selected schedule slot id. */
  selectedScheduleSlot?: string | null
  /** Initial uncontrolled schedule slot id. */
  defaultScheduleSlot?: string | null
  /** Callback invoked when a schedule slot is selected. */
  onScheduleSlotChange?: (slotId: string | null) => void
  className?: string
}

const MODE_META: Record<StoreOrderMode, { label: string; Icon: typeof Truck }> = {
  delivery: { label: 'Entrega', Icon: Truck },
  pickup: { label: 'Retirada', Icon: Store },
  table: { label: 'Salão / Mesa', Icon: UtensilsCrossed },
}

const DEFAULT_HOURS: readonly StoreOpeningHour[] = [
  { day: 'Segunda-feira', hours: 'Fechado' },
  { day: 'Terça-feira', hours: '18:00 - 23:00' },
  { day: 'Quarta-feira', hours: '18:00 - 23:00' },
  { day: 'Quinta-feira', hours: '18:00 - 23:30' },
  { day: 'Sexta-feira', hours: '18:00 - 00:00', isToday: true },
  { day: 'Sábado', hours: '18:00 - 00:00' },
  { day: 'Domingo', hours: '18:00 - 23:00' },
]

const DEFAULT_PAYMENTS: readonly string[] = [
  'Pix',
  'Cartão de Crédito',
  'Cartão de Débito',
  'Vale-Refeição',
  'Dinheiro',
]

const DEFAULT_SLOTS: readonly StoreScheduleSlot[] = [
  { id: 'today-19-00', label: 'Hoje • 19:00 - 19:30' },
  { id: 'today-19-30', label: 'Hoje • 19:30 - 20:00' },
  { id: 'today-20-00', label: 'Hoje • 20:00 - 20:30' },
  { id: 'tomorrow-12-00', label: 'Amanhã • 12:00 - 12:30' },
]

/**
 * Full-featured storefront header for web menus with cover banner, logo,
 * dynamic open/closed status, Store Info dialog, fulfillment mode selector
 * (delivery / pickup / table), and order scheduling (now / later).
 */
export function StoreHeader({
  storeName,
  storeDescription,
  coverImageUrl,
  logoUrl,
  logoInitials,
  rating,
  ratingCount,
  distance,
  deliveryTime,
  minOrder,
  isOpen = true,
  nextOpenTime,
  address,
  deliverySummary,
  pickupSummary = 'Sem taxa de entrega • Retire direto no balcão',
  paymentMethods = DEFAULT_PAYMENTS,
  openingHours = DEFAULT_HOURS,
  availableModes = ['delivery', 'pickup', 'table'],
  orderMode,
  defaultOrderMode = 'delivery',
  onOrderModeChange,
  tableNumber,
  defaultTableNumber = '12',
  onTableNumberChange,
  scheduleMode,
  defaultScheduleMode,
  onScheduleModeChange,
  scheduleSlots = DEFAULT_SLOTS,
  selectedScheduleSlot,
  defaultScheduleSlot,
  onScheduleSlotChange,
  className,
}: StoreHeaderProps) {
  const [infoOpen, setInfoOpen] = useState(false)

  const [activeMode, setActiveMode] = useControllableState<StoreOrderMode>({
    value: orderMode,
    defaultValue: availableModes.includes(defaultOrderMode)
      ? defaultOrderMode
      : (availableModes[0] ?? 'delivery'),
    onChange: onOrderModeChange,
  })

  const [activeTable, setActiveTable] = useControllableState<string>({
    value: tableNumber,
    defaultValue: defaultTableNumber,
    onChange: onTableNumberChange,
  })

  const [activeScheduleMode, setActiveScheduleMode] = useControllableState<StoreScheduleMode>({
    value: scheduleMode,
    defaultValue: defaultScheduleMode ?? (isOpen ? 'now' : 'later'),
    onChange: onScheduleModeChange,
  })

  const [activeSlot, setActiveSlot] = useControllableState<string | null>({
    value: selectedScheduleSlot,
    defaultValue: defaultScheduleSlot ?? scheduleSlots[0]?.id ?? null,
    onChange: onScheduleSlotChange,
  })

  const slotOptions: SelectOption[] = scheduleSlots.map((slot) => ({
    label: slot.label,
    value: slot.id,
  }))

  const resolvedInitials =
    logoInitials ??
    storeName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('')

  const statusLabel = isOpen
    ? 'Aberto agora'
    : nextOpenTime
      ? `Fechado • Abre ${nextOpenTime}`
      : 'Fechado'

  return (
    <LandmarkHeader
      background="surface"
      radius="lg"
      border
      className={cn('w-full overflow-hidden shadow-am-sm', className)}
    >
      {/* Cover Banner */}
      <Box
        background="muted"
        backgroundImage={coverImageUrl}
        backgroundSize="cover"
        backgroundPosition="center"
        className={cn(
          'relative h-32 w-full sm:h-44',
          !coverImageUrl &&
            'bg-gradient-to-r from-am-primary/20 via-am-secondary to-am-surface-muted',
        )}
      >
        <Box className="absolute top-3 right-3">
          <Dialog
            open={infoOpen}
            onOpenChange={setInfoOpen}
            title={`Informações • ${storeName}`}
            description="Horários de funcionamento, endereço e formas de pagamento aceitas."
            size="md"
            trigger={
              <Button
                variant="secondary"
                size="sm"
                startIcon={<Info aria-hidden="true" className="size-4" />}
              >
                Informações da loja
              </Button>
            }
          >
            <Stack space={5}>
              <Stack space={2}>
                <Inline align="center" space={2}>
                  <MapPin aria-hidden="true" className="size-4 text-am-primary" />
                  <Heading level={3} className="text-sm font-semibold text-am-foreground">
                    Endereço
                  </Heading>
                </Inline>
                <Text variant="body" className="text-sm text-am-muted">
                  {address}
                </Text>
              </Stack>

              <Divider />

              <Stack space={2}>
                <Inline align="center" space={2}>
                  <Clock aria-hidden="true" className="size-4 text-am-primary" />
                  <Heading level={3} className="text-sm font-semibold text-am-foreground">
                    Horários de funcionamento
                  </Heading>
                </Inline>
                <DescriptionList className="divide-y divide-am-border rounded-am-md border border-am-border bg-am-surface-muted/40">
                  {openingHours.map((entry) => (
                    <Inline
                      key={entry.day}
                      align="center"
                      space={3}
                      className={cn(
                        'justify-between px-3 py-2 text-sm',
                        entry.isToday &&
                          'bg-am-surface-selected font-semibold text-am-surface-selected-fg',
                      )}
                    >
                      <DescriptionTerm className="text-am-foreground">
                        {entry.day}
                        {entry.isToday ? ' (Hoje)' : ''}
                      </DescriptionTerm>
                      <DescriptionDetails className="text-am-muted">
                        {entry.hours}
                      </DescriptionDetails>
                    </Inline>
                  ))}
                </DescriptionList>
              </Stack>

              <Divider />

              <Stack space={2}>
                <Inline align="center" space={2}>
                  <CreditCard aria-hidden="true" className="size-4 text-am-primary" />
                  <Heading level={3} className="text-sm font-semibold text-am-foreground">
                    Formas de pagamento
                  </Heading>
                </Inline>
                <List className="flex flex-wrap gap-2">
                  {paymentMethods.map((method) => (
                    <ListItem key={method}>
                      <Badge tone="neutral" appearance="soft">
                        {method}
                      </Badge>
                    </ListItem>
                  ))}
                </List>
              </Stack>
            </Stack>
          </Dialog>
        </Box>
      </Box>

      {/* Store Identity & Metadata */}
      <Box padding={5}>
        <Stack space={4}>
          <Inline align="start" space={4} className="flex-wrap sm:flex-nowrap">
            <Avatar
              src={logoUrl}
              alt={`Logo de ${storeName}`}
              initials={resolvedInitials}
              size="lg"
              className="-mt-10 border-2 border-am-surface shadow-am-sm sm:-mt-12"
            />

            <Stack space={1.5} className="min-w-0 flex-1">
              <Inline align="center" space={2.5} className="flex-wrap">
                <Heading level={1} className="text-xl font-bold text-am-foreground sm:text-2xl">
                  {storeName}
                </Heading>
                <Badge tone={isOpen ? 'success' : 'danger'} appearance="solid">
                  {statusLabel}
                </Badge>
              </Inline>

              {storeDescription ? (
                <Text variant="body" className="text-sm text-am-muted">
                  {storeDescription}
                </Text>
              ) : null}

              <Inline align="center" space={3} className="flex-wrap pt-1 text-xs text-am-muted">
                {rating ? (
                  <Inline align="center" space={1}>
                    <Star aria-hidden="true" className="size-3.5 text-am-warning" />
                    <Span className="font-semibold text-am-foreground">{rating}</Span>
                    {ratingCount ? <Span>{ratingCount}</Span> : null}
                  </Inline>
                ) : null}
                {distance ? (
                  <Inline align="center" space={1}>
                    <MapPin aria-hidden="true" className="size-3.5" />
                    <Span>{distance}</Span>
                  </Inline>
                ) : null}
                {deliveryTime ? (
                  <Inline align="center" space={1}>
                    <Clock aria-hidden="true" className="size-3.5" />
                    <Span>{deliveryTime}</Span>
                  </Inline>
                ) : null}
                {minOrder ? (
                  <Inline align="center" space={1}>
                    <ShoppingBag aria-hidden="true" className="size-3.5" />
                    <Span>{minOrder}</Span>
                  </Inline>
                ) : null}
              </Inline>
            </Stack>
          </Inline>

          <Divider />

          {/* Fulfillment Mode & Schedule Controls */}
          <Region aria-label="Modalidade e agendamento do pedido">
            <Stack space={3}>
              <Inline align="center" space={3} className="flex-wrap justify-between">
                <Inline align="center" space={2} className="flex-wrap">
                  {availableModes.map((mode) => {
                    const { label, Icon } = MODE_META[mode]
                    const selected = activeMode === mode

                    return (
                      <Button
                        key={mode}
                        size="sm"
                        variant={selected ? 'primary' : 'secondary'}
                        aria-pressed={selected}
                        startIcon={<Icon aria-hidden="true" className="size-4" />}
                        onClick={() => setActiveMode(mode)}
                      >
                        {label}
                      </Button>
                    )
                  })}
                </Inline>

                <Inline align="center" space={2} className="flex-wrap">
                  <Button
                    size="sm"
                    variant={activeScheduleMode === 'now' ? 'primary' : 'tertiary'}
                    aria-pressed={activeScheduleMode === 'now'}
                    disabled={!isOpen}
                    onClick={() => setActiveScheduleMode('now')}
                  >
                    Agora
                  </Button>
                  <Button
                    size="sm"
                    variant={activeScheduleMode === 'later' ? 'primary' : 'tertiary'}
                    aria-pressed={activeScheduleMode === 'later'}
                    startIcon={<CalendarClock aria-hidden="true" className="size-4" />}
                    onClick={() => setActiveScheduleMode('later')}
                  >
                    Agendar pedido
                  </Button>
                </Inline>
              </Inline>

              {/* Contextual Mode Banner */}
              <Box
                padding={3}
                background="muted"
                radius="md"
                border
                className="text-xs text-am-muted"
              >
                <Stack space={2.5}>
                  {activeMode === 'delivery' ? (
                    <Inline align="center" space={2} className="flex-wrap justify-between">
                      <Inline align="center" space={2}>
                        <Truck aria-hidden="true" className="size-4 text-am-primary" />
                        <Span className="font-medium text-am-foreground">
                          {deliverySummary ?? `Entrega em ${deliveryTime ?? '30-45 min'}`}
                        </Span>
                      </Inline>
                      <Span>{address}</Span>
                    </Inline>
                  ) : null}

                  {activeMode === 'pickup' ? (
                    <Inline align="center" space={2} className="flex-wrap justify-between">
                      <Inline align="center" space={2}>
                        <Store aria-hidden="true" className="size-4 text-am-primary" />
                        <Span className="font-medium text-am-foreground">{pickupSummary}</Span>
                      </Inline>
                      <Span>{address}</Span>
                    </Inline>
                  ) : null}

                  {activeMode === 'table' ? (
                    <Inline align="center" space={3} className="flex-wrap justify-between">
                      <Inline align="center" space={2}>
                        <QrCode aria-hidden="true" className="size-4 text-am-primary" />
                        <Span className="font-medium text-am-foreground">
                          Pedido na mesa • Comanda digital
                        </Span>
                      </Inline>
                      <Box className="w-36">
                        <Input
                          label="Número da mesa"
                          value={activeTable}
                          onChange={(event) => setActiveTable(event.target.value)}
                          placeholder="Ex: 12"
                        />
                      </Box>
                    </Inline>
                  ) : null}

                  {activeScheduleMode === 'later' ? (
                    <Box className="max-w-xs">
                      <Select
                        label="Janela de agendamento"
                        options={slotOptions}
                        value={activeSlot}
                        onValueChange={setActiveSlot}
                        placeholder="Escolha data e horário"
                      />
                    </Box>
                  ) : null}

                  {!isOpen && activeScheduleMode === 'later' ? (
                    <Alert tone="info" title="Loja fechada no momento">
                      Você pode agendar seu pedido para o próximo horário disponível
                      {nextOpenTime ? ` (abertura ${nextOpenTime})` : ''}.
                    </Alert>
                  ) : null}
                </Stack>
              </Box>
            </Stack>
          </Region>
        </Stack>
      </Box>
    </LandmarkHeader>
  )
}
