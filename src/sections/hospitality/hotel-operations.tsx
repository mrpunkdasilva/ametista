import { useId, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { Divider } from '../../components/divider/divider'
import {
  AlertTriangleIcon,
  BedDoubleIcon,
  BuildingIcon,
  CarWrenchIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  CoffeeCupIcon,
  CreditCardIcon,
  KeyIcon,
  LockIcon,
  LogOutIcon,
  PackageIcon,
  PixIcon,
  PlusIcon,
  ReceiptIcon,
  SparklesIcon,
  UserIcon,
  UtensilsIcon,
  WineBottleIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Progress } from '../../components/progress/progress'
import { Select } from '../../components/select/select'
import { Switch } from '../../components/switch/switch'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { cn } from '../../lib/cn'
import {
  Article,
  Box,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Grid,
  Heading,
  Inline,
  List,
  ListItem,
  Region,
  Span,
  Stack,
  Text,
} from '../../primitives'

function defaultFormatBRL(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/* -------------------------------------------------------------------------- */
/* 1. HotelFrontDeskPanel                                                     */
/* -------------------------------------------------------------------------- */

export type HotelRoomStatus = 'available' | 'occupied' | 'dirty' | 'maintenance' | 'reserved'

export interface HotelRoom {
  id: string
  number: string
  floor: number
  wing: string
  category: string
  status: HotelRoomStatus
  guestName?: string
  checkInTime?: string
  checkOutTime?: string
  maintenanceReason?: string
  keyCardsIssued?: number
}

export interface FrontDeskMovement {
  id: string
  type: 'check-in' | 'check-out'
  roomId: string
  roomNumber: string
  guestName: string
  time: string
  reservationCode: string
  completed?: boolean
}

export interface HotelFrontDeskPanelProps {
  /** Hotel or property name. */
  hotelName?: string
  /** Rooms displayed in the floor-by-floor Room Rack. */
  rooms: readonly HotelRoom[]
  /** Today's scheduled arrivals and departures at reception. */
  movements?: readonly FrontDeskMovement[]
  /** Callback fired when reception checks a guest into a room. */
  onCheckIn?: (roomId: string) => void
  /** Callback fired when reception checks a guest out of a room. */
  onCheckOut?: (roomId: string) => void
  /** Callback fired when a room's maintenance block is toggled. */
  onToggleMaintenance?: (roomId: string, blocked: boolean) => void
  /** Callback fired when a movement queue item is completed. */
  onCompleteMovement?: (movementId: string) => void
  /** Callback fired when a room card is inspected/selected. */
  onSelectRoom?: (roomId: string) => void
  className?: string
}

const ROOM_STATUS_META: Record<
  HotelRoomStatus,
  { label: string; tone: 'success' | 'primary' | 'warning' | 'danger' | 'neutral' }
> = {
  available: { label: 'Available', tone: 'success' },
  occupied: { label: 'Occupied', tone: 'primary' },
  dirty: { label: 'Dirty', tone: 'warning' },
  maintenance: { label: 'Maintenance', tone: 'danger' },
  reserved: { label: 'Reserved', tone: 'neutral' },
}

/**
 * Hotel reception front desk panel featuring a floor-by-floor Room Rack,
 * check-in/check-out actions, maintenance blocking, and arrivals/departures queue.
 */
export function HotelFrontDeskPanel({
  hotelName = 'Grand Hotel Atlântico',
  rooms,
  movements = [],
  onCheckIn,
  onCheckOut,
  onToggleMaintenance,
  onCompleteMovement,
  onSelectRoom,
  className,
}: HotelFrontDeskPanelProps) {
  const [selectedFloor, setSelectedFloor] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [localStatusOverrides, setLocalStatusOverrides] = useState<
    Record<string, HotelRoomStatus>
  >({})
  const [completedMovements, setCompletedMovements] = useState<Record<string, boolean>>({})

  const effectiveRooms = rooms.map((room) => ({
    ...room,
    status: localStatusOverrides[room.id] ?? room.status,
  }))

  const floors = Array.from(new Set(effectiveRooms.map((r) => r.floor))).sort((a, b) => a - b)

  const filteredRooms = effectiveRooms.filter((room) => {
    const matchesFloor = selectedFloor === 'all' || String(room.floor) === selectedFloor
    const normalizedQuery = searchQuery.trim().toLowerCase()
    const matchesSearch =
      normalizedQuery.length === 0 ||
      room.number.toLowerCase().includes(normalizedQuery) ||
      room.wing.toLowerCase().includes(normalizedQuery) ||
      room.category.toLowerCase().includes(normalizedQuery) ||
      (room.guestName?.toLowerCase().includes(normalizedQuery) ?? false)
    return matchesFloor && matchesSearch
  })

  const groupedByFloor = floors
    .map((floor) => ({
      floor,
      rooms: filteredRooms.filter((r) => r.floor === floor),
    }))
    .filter((group) => group.rooms.length > 0)

  const handleCheckIn = (roomId: string) => {
    setLocalStatusOverrides((prev) => ({ ...prev, [roomId]: 'occupied' }))
    onCheckIn?.(roomId)
  }

  const handleCheckOut = (roomId: string) => {
    setLocalStatusOverrides((prev) => ({ ...prev, [roomId]: 'dirty' }))
    onCheckOut?.(roomId)
  }

  const handleToggleMaintenance = (room: HotelRoom, blocked: boolean) => {
    setLocalStatusOverrides((prev) => ({
      ...prev,
      [room.id]: blocked ? 'maintenance' : 'available',
    }))
    onToggleMaintenance?.(room.id, blocked)
  }

  const handleCompleteMovement = (movement: FrontDeskMovement) => {
    setCompletedMovements((prev) => ({ ...prev, [movement.id]: true }))
    if (movement.type === 'check-in') {
      setLocalStatusOverrides((prev) => ({ ...prev, [movement.roomId]: 'occupied' }))
    } else {
      setLocalStatusOverrides((prev) => ({ ...prev, [movement.roomId]: 'dirty' }))
    }
    onCompleteMovement?.(movement.id)
  }

  const arrivals = movements.filter((m) => m.type === 'check-in')
  const departures = movements.filter((m) => m.type === 'check-out')

  const renderMovementQueue = (items: readonly FrontDeskMovement[], emptyText: string) => {
    if (items.length === 0) {
      return (
        <Text variant="body-small" color="muted" className="pt-3">
          {emptyText}
        </Text>
      )
    }

    return (
      <List className="space-y-2 pt-3">
        {items.map((item) => {
          const isDone = Boolean(item.completed || completedMovements[item.id])
          return (
            <ListItem
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-am-md border border-am-border bg-am-surface-muted/30 p-3"
            >
              <Inline space={2.5} align="center">
                {item.type === 'check-in' ? (
                  <KeyIcon aria-hidden="true" className="size-4 text-am-success" />
                ) : (
                  <LogOutIcon aria-hidden="true" className="size-4 text-am-warning" />
                )}
                <Stack space={0}>
                  <Text variant="body-small" className="font-semibold text-am-foreground">
                    Room {item.roomNumber} • {item.guestName}
                  </Text>
                  <Text variant="caption" color="muted">
                    {item.reservationCode} • Scheduled {item.time}
                  </Text>
                </Stack>
              </Inline>

              <Button
                size="sm"
                variant={isDone ? 'tertiary' : 'primary'}
                disabled={isDone}
                onClick={() => handleCompleteMovement(item)}
                startIcon={
                  isDone ? <CheckCircleIcon aria-hidden="true" className="size-3.5" /> : undefined
                }
              >
                {isDone
                  ? 'Completed'
                  : item.type === 'check-in'
                    ? 'Complete check-in'
                    : 'Complete check-out'}
              </Button>
            </ListItem>
          )
        })}
      </List>
    )
  }

  const movementTabs: TabItem[] = [
    {
      value: 'arrivals',
      label: `Arrivals (${arrivals.length})`,
      content: renderMovementQueue(arrivals, 'No arrivals scheduled for today.'),
    },
    {
      value: 'departures',
      label: `Departures (${departures.length})`,
      content: renderMovementQueue(departures, 'No departures scheduled for today.'),
    },
  ]

  return (
    <Region aria-label="Hotel front desk and room rack" className={className}>
      <Stack space={5}>
        <Box className="flex flex-wrap items-start justify-between gap-3">
          <Stack space={0.5}>
            <Inline space={2} align="center">
              <BuildingIcon aria-hidden="true" className="size-5 text-am-primary" />
              <Heading level={3} className="text-lg font-semibold text-am-foreground">
                {hotelName} — Front Desk & Room Rack
              </Heading>
            </Inline>
            <Text variant="caption" color="muted">
              Reception check-in/out, room status by floor and wing, and maintenance blocks
            </Text>
          </Stack>

          <Inline space={2} wrap>
            <Badge tone="success">
              {effectiveRooms.filter((r) => r.status === 'available').length} Available
            </Badge>
            <Badge tone="primary">
              {effectiveRooms.filter((r) => r.status === 'occupied').length} Occupied
            </Badge>
            <Badge tone="neutral">
              {effectiveRooms.filter((r) => r.status === 'reserved').length} Reserved
            </Badge>
            <Badge tone="warning">
              {effectiveRooms.filter((r) => r.status === 'dirty').length} Dirty
            </Badge>
            <Badge tone="danger">
              {effectiveRooms.filter((r) => r.status === 'maintenance').length} Maintenance
            </Badge>
          </Inline>
        </Box>

        <Card variant="outlined" className="p-4">
          <Box className="flex flex-wrap items-end justify-between gap-3">
            <Inline space={2} wrap role="group" aria-label="Filter rooms by floor">
              <Button
                size="sm"
                variant={selectedFloor === 'all' ? 'primary' : 'secondary'}
                aria-pressed={selectedFloor === 'all'}
                onClick={() => setSelectedFloor('all')}
              >
                All floors
              </Button>
              {floors.map((floor) => {
                const floorKey = String(floor)
                const isSelected = selectedFloor === floorKey
                return (
                  <Button
                    key={floorKey}
                    size="sm"
                    variant={isSelected ? 'primary' : 'secondary'}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedFloor(floorKey)}
                  >
                    Floor {floor}
                  </Button>
                )
              })}
            </Inline>

            <Box className="w-full sm:w-64">
              <Input
                label="Search room or guest"
                placeholder="Room, wing, or guest..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </Box>
          </Box>
        </Card>

        {groupedByFloor.length === 0 ? (
          <Card variant="outlined" className="p-6 text-center">
            <Text variant="body-small" color="muted">
              No rooms match the selected floor or search filter.
            </Text>
          </Card>
        ) : (
          <Stack space={5}>
            {groupedByFloor.map((group) => (
              <Stack key={group.floor} space={3}>
                <Inline space={2} align="center">
                  <Heading level={4} className="text-base font-semibold text-am-foreground">
                    Floor {group.floor}
                  </Heading>
                  <Badge tone="neutral">{group.rooms.length} rooms</Badge>
                </Inline>

                <Grid columns={1} space={3} className="sm:grid-cols-2 lg:grid-cols-3">
                  {group.rooms.map((room) => {
                    const meta = ROOM_STATUS_META[room.status]
                    const isMaintenance = room.status === 'maintenance'
                    const canCheckIn = room.status === 'reserved' || room.status === 'available'
                    const canCheckOut = room.status === 'occupied'

                    return (
                      <Article
                        key={room.id}
                        aria-label={`Room ${room.number}`}
                        className="rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-sm"
                      >
                        <Stack space={3}>
                          <Box className="flex items-start justify-between gap-2">
                            <Stack space={0.5}>
                              <Inline space={2} align="center">
                                <BedDoubleIcon
                                  aria-hidden="true"
                                  className="size-4 text-am-primary"
                                />
                                <Span className="text-base font-semibold text-am-foreground">
                                  Room {room.number}
                                </Span>
                              </Inline>
                              <Text variant="caption" color="muted">
                                {room.wing} • {room.category}
                              </Text>
                            </Stack>

                            <Badge tone={meta.tone}>{meta.label}</Badge>
                          </Box>

                          {room.guestName ? (
                            <Inline space={1.5} align="center">
                              <UserIcon aria-hidden="true" className="size-3.5 text-am-muted" />
                              <Text variant="caption" className="font-medium text-am-foreground">
                                {room.guestName}
                              </Text>
                            </Inline>
                          ) : null}

                          {room.checkOutTime && room.status === 'occupied' ? (
                            <Inline space={1.5} align="center">
                              <ClockIcon aria-hidden="true" className="size-3.5 text-am-muted" />
                              <Text variant="caption" color="muted">
                                Check-out at {room.checkOutTime}
                              </Text>
                            </Inline>
                          ) : null}

                          {isMaintenance && room.maintenanceReason ? (
                            <Inline space={1.5} align="center">
                              <CarWrenchIcon
                                aria-hidden="true"
                                className="size-3.5 text-am-danger"
                              />
                              <Text variant="caption" color="danger">
                                {room.maintenanceReason}
                              </Text>
                            </Inline>
                          ) : null}

                          <Divider />

                          <Box className="flex flex-wrap items-center justify-between gap-2">
                            <Inline space={2}>
                              {canCheckIn ? (
                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={() => handleCheckIn(room.id)}
                                  startIcon={<KeyIcon aria-hidden="true" className="size-3.5" />}
                                >
                                  Check in
                                </Button>
                              ) : null}
                              {canCheckOut ? (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => handleCheckOut(room.id)}
                                  startIcon={
                                    <LogOutIcon aria-hidden="true" className="size-3.5" />
                                  }
                                >
                                  Check out
                                </Button>
                              ) : null}
                              {onSelectRoom ? (
                                <Button
                                  size="sm"
                                  variant="tertiary"
                                  onClick={() => onSelectRoom(room.id)}
                                >
                                  Details
                                </Button>
                              ) : null}
                            </Inline>

                            <Switch
                              label={`Block Room ${room.number} for maintenance`}
                              checked={isMaintenance}
                              onChange={(event) =>
                                handleToggleMaintenance(room, event.target.checked)
                              }
                            />
                          </Box>
                        </Stack>
                      </Article>
                    )
                  })}
                </Grid>
              </Stack>
            ))}
          </Stack>
        )}

        {movements.length > 0 ? (
          <Card variant="outlined" className="p-4 sm:p-5">
            <Tabs label="Reception arrivals and departures" items={movementTabs} />
          </Card>
        ) : null}
      </Stack>
    </Region>
  )
}

/* -------------------------------------------------------------------------- */
/* 2. GuestFolioCard                                                          */
/* -------------------------------------------------------------------------- */

export type FolioChargeCategory = 'room' | 'minibar' | 'restaurant' | 'laundry' | 'other'
export type FolioPaymentMethod = 'credit-card' | 'pix' | 'debit-card' | 'corporate-invoice'

export interface FolioChargeItem {
  id: string
  category: FolioChargeCategory
  description: string
  date: string
  amount: number
  quantity?: number
}

export interface GuestFolioCardProps {
  /** Unique folio identifier (e.g. FOL-2026-0841). */
  folioNumber: string
  /** Primary guest name. */
  guestName: string
  /** Room number associated with the folio. */
  roomNumber: string
  /** Stay check-in date string. */
  checkInDate: string
  /** Stay check-out date string. */
  checkOutDate: string
  /** Number of nights billed. */
  nights: number
  /** Nightly room rate in BRL (or configured currency). */
  nightlyRate: number
  /** Itemized extra charges (minibar, restaurant, laundry, etc.). */
  charges: readonly FolioChargeItem[]
  /** Municipal ISS service tax rate in percentage (defaults to 5%). */
  issRatePercent?: number
  /** Advance payments or deposits already credited. */
  paymentsReceived?: number
  /** Whether the folio has already been settled. */
  settled?: boolean
  /** Callback fired when a new charge is posted to the folio. */
  onAddCharge?: (charge: Omit<FolioChargeItem, 'id'>) => void
  /** Callback fired when the folio is settled at check-out. */
  onSettleFolio?: (payload: {
    folioNumber: string
    paymentMethod: FolioPaymentMethod
    issAmount: number
    totalDue: number
  }) => void
  /** Currency formatter (defaults to BRL). */
  formatCurrency?: (amount: number) => string
  className?: string
}

const CHARGE_CATEGORY_META: Record<FolioChargeCategory, { label: string }> = {
  room: { label: 'Nightly rate' },
  minibar: { label: 'Minibar' },
  restaurant: { label: 'Restaurant' },
  laundry: { label: 'Laundry' },
  other: { label: 'Other' },
}

const PAYMENT_METHOD_OPTIONS = [
  { label: 'Credit Card', value: 'credit-card' },
  { label: 'Pix', value: 'pix' },
  { label: 'Debit Card', value: 'debit-card' },
  { label: 'Corporate Invoice', value: 'corporate-invoice' },
] as const

function renderCategoryIcon(category: FolioChargeCategory) {
  switch (category) {
    case 'room':
      return <BedDoubleIcon aria-hidden="true" className="size-4 text-am-primary" />
    case 'minibar':
      return <WineBottleIcon aria-hidden="true" className="size-4 text-am-warning" />
    case 'restaurant':
      return <UtensilsIcon aria-hidden="true" className="size-4 text-am-success" />
    case 'laundry':
      return <SparklesIcon aria-hidden="true" className="size-4 text-am-info" />
    default:
      return <CoffeeCupIcon aria-hidden="true" className="size-4 text-am-muted" />
  }
}

/**
 * Guest stay folio card displaying itemized charges (nightly rate, minibar,
 * restaurant, laundry), municipal ISS tax calculation, and checkout settlement.
 */
export function GuestFolioCard({
  folioNumber,
  guestName,
  roomNumber,
  checkInDate,
  checkOutDate,
  nights,
  nightlyRate,
  charges,
  issRatePercent = 5,
  paymentsReceived = 0,
  settled = false,
  onAddCharge,
  onSettleFolio,
  formatCurrency = defaultFormatBRL,
  className,
}: GuestFolioCardProps) {
  const headingId = useId()
  const [localCharges, setLocalCharges] = useState<readonly FolioChargeItem[]>([])
  const [newCategory, setNewCategory] = useState<FolioChargeCategory>('minibar')
  const [newDescription, setNewDescription] = useState('')
  const [newAmount, setNewAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<FolioPaymentMethod>('credit-card')
  const [isSettled, setIsSettled] = useState(settled)

  const allCharges = [...charges, ...localCharges]
  const roomSubtotal = nights * nightlyRate
  const extrasSubtotal = allCharges.reduce((sum, item) => sum + item.amount, 0)
  const subtotal = roomSubtotal + extrasSubtotal
  const issAmount = (subtotal * issRatePercent) / 100
  const grossTotal = subtotal + issAmount
  const balanceDue = Math.max(0, grossTotal - paymentsReceived)

  const handleAddCharge = () => {
    const parsedAmount = Number.parseFloat(newAmount)
    const trimmedDesc = newDescription.trim()
    if (!trimmedDesc || Number.isNaN(parsedAmount) || parsedAmount <= 0) return

    const newItem: FolioChargeItem = {
      id: `local-${Date.now()}`,
      category: newCategory,
      description: trimmedDesc,
      date: checkOutDate,
      amount: parsedAmount,
      quantity: 1,
    }
    setLocalCharges((prev) => [...prev, newItem])
    onAddCharge?.({
      category: newItem.category,
      description: newItem.description,
      date: newItem.date,
      amount: newItem.amount,
      quantity: newItem.quantity,
    })
    setNewDescription('')
    setNewAmount('')
  }

  const handleSettle = () => {
    setIsSettled(true)
    onSettleFolio?.({
      folioNumber,
      paymentMethod,
      issAmount,
      totalDue: balanceDue,
    })
  }

  return (
    <Region aria-labelledby={headingId} className={className}>
      <Card variant="outlined" className="p-5">
        <Stack space={4}>
          <Box className="flex flex-wrap items-start justify-between gap-3">
            <Stack space={0.5}>
              <Inline space={2} align="center">
                <ReceiptIcon aria-hidden="true" className="size-5 text-am-primary" />
                <Heading id={headingId} level={3} className="text-lg font-semibold text-am-foreground">
                  Guest Folio — {folioNumber}
                </Heading>
              </Inline>
              <Text variant="body-small" className="font-medium text-am-foreground">
                {guestName} • Room {roomNumber}
              </Text>
              <Text variant="caption" color="muted">
                Stay: {checkInDate} to {checkOutDate} ({nights} {nights === 1 ? 'night' : 'nights'})
              </Text>
            </Stack>

            <Badge tone={isSettled ? 'success' : 'warning'}>
              {isSettled ? 'Settled' : 'Open balance'}
            </Badge>
          </Box>

          <Divider />

          <Stack space={2}>
            <Heading level={4} className="text-sm font-semibold text-am-foreground">
              Itemized Charges
            </Heading>

            <List className="space-y-2">
              <ListItem className="flex flex-wrap items-center justify-between gap-2 rounded-am-md border border-am-border bg-am-surface-muted/30 px-3 py-2.5">
                <Inline space={2.5} align="center">
                  {renderCategoryIcon('room')}
                  <Stack space={0}>
                    <Text variant="body-small" className="font-medium text-am-foreground">
                      Accommodation ({nights} {nights === 1 ? 'night' : 'nights'} x{' '}
                      {formatCurrency(nightlyRate)})
                    </Text>
                    <Text variant="caption" color="muted">
                      Nightly rate • {checkInDate} – {checkOutDate}
                    </Text>
                  </Stack>
                </Inline>
                <Span className="text-sm font-semibold text-am-foreground">
                  {formatCurrency(roomSubtotal)}
                </Span>
              </ListItem>

              {allCharges.map((item) => (
                <ListItem
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-am-md border border-am-border px-3 py-2.5"
                >
                  <Inline space={2.5} align="center">
                    {renderCategoryIcon(item.category)}
                    <Stack space={0}>
                      <Text variant="body-small" className="font-medium text-am-foreground">
                        {item.description}
                        {item.quantity && item.quantity > 1 ? ` (x${item.quantity})` : ''}
                      </Text>
                      <Text variant="caption" color="muted">
                        {CHARGE_CATEGORY_META[item.category].label} • {item.date}
                      </Text>
                    </Stack>
                  </Inline>
                  <Span className="text-sm font-semibold text-am-foreground">
                    {formatCurrency(item.amount)}
                  </Span>
                </ListItem>
              ))}
            </List>
          </Stack>

          {!isSettled ? (
            <Box className="rounded-am-md border border-dashed border-am-border bg-am-surface-muted/20 p-3">
              <Stack space={2.5}>
                <Text variant="caption" className="font-semibold text-am-foreground">
                  Post extra charge
                </Text>
                <Grid columns={1} space={2.5} className="sm:grid-cols-3">
                  <Select
                    label="Charge category"
                    options={[
                      { label: 'Minibar', value: 'minibar' },
                      { label: 'Restaurant', value: 'restaurant' },
                      { label: 'Laundry', value: 'laundry' },
                      { label: 'Other', value: 'other' },
                    ]}
                    value={newCategory}
                    onValueChange={(val) => {
                      if (val) setNewCategory(val as FolioChargeCategory)
                    }}
                  />
                  <Input
                    label="Charge description"
                    placeholder="e.g. Sparkling water"
                    value={newDescription}
                    onChange={(event) => setNewDescription(event.target.value)}
                  />
                  <Input
                    label="Amount (BRL)"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={newAmount}
                    onChange={(event) => setNewAmount(event.target.value)}
                  />
                </Grid>
                <Box className="flex justify-end">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={handleAddCharge}
                    startIcon={<PlusIcon aria-hidden="true" className="size-3.5" />}
                  >
                    Add charge
                  </Button>
                </Box>
              </Stack>
            </Box>
          ) : null}

          <Divider />

          <DescriptionList className="space-y-1.5 text-sm">
            <Box className="flex items-center justify-between gap-2">
              <DescriptionTerm className="text-am-muted">Subtotal (stay & extras)</DescriptionTerm>
              <DescriptionDetails className="font-medium text-am-foreground">
                {formatCurrency(subtotal)}
              </DescriptionDetails>
            </Box>
            <Box className="flex items-center justify-between gap-2">
              <DescriptionTerm className="text-am-muted">
                ISS Municipal Tax ({issRatePercent}%)
              </DescriptionTerm>
              <DescriptionDetails className="font-medium text-am-foreground">
                {formatCurrency(issAmount)}
              </DescriptionDetails>
            </Box>
            {paymentsReceived > 0 ? (
              <Box className="flex items-center justify-between gap-2">
                <DescriptionTerm className="text-am-muted">Advance payments</DescriptionTerm>
                <DescriptionDetails className="font-medium text-am-success">
                  - {formatCurrency(paymentsReceived)}
                </DescriptionDetails>
              </Box>
            ) : null}
            <Box className="flex items-center justify-between gap-2 pt-1 text-base font-bold">
              <DescriptionTerm className="text-am-foreground">Balance due</DescriptionTerm>
              <DescriptionDetails className="text-am-primary">
                {formatCurrency(balanceDue)}
              </DescriptionDetails>
            </Box>
          </DescriptionList>

          <Divider />

          <Box className="flex flex-wrap items-end justify-between gap-3">
            <Box className="w-full sm:w-64">
              <Select
                label="Settlement method"
                options={[...PAYMENT_METHOD_OPTIONS]}
                value={paymentMethod}
                disabled={isSettled}
                onValueChange={(val) => {
                  if (val) setPaymentMethod(val as FolioPaymentMethod)
                }}
              />
            </Box>

            <Button
              variant={isSettled ? 'tertiary' : 'primary'}
              disabled={isSettled}
              onClick={handleSettle}
              startIcon={
                isSettled ? (
                  <CheckCircleIcon aria-hidden="true" className="size-4" />
                ) : paymentMethod === 'pix' ? (
                  <PixIcon aria-hidden="true" className="size-4" />
                ) : (
                  <CreditCardIcon aria-hidden="true" className="size-4" />
                )
              }
            >
              {isSettled ? 'Folio settled' : 'Settle folio & issue receipt'}
            </Button>
          </Box>
        </Stack>
      </Card>
    </Region>
  )
}

/* -------------------------------------------------------------------------- */
/* 3. HousekeepingBoard                                                       */
/* -------------------------------------------------------------------------- */

export type HousekeepingStatus = 'dirty' | 'in-progress' | 'inspected' | 'clean'
export type HousekeepingPriority = 'urgent' | 'high' | 'normal'

export interface HousekeepingTask {
  id: string
  label: string
  completed: boolean
}

export interface LinenRestockItem {
  id: string
  item: string
  quantity: number
  restocked: boolean
}

export interface HousekeepingRoom {
  id: string
  roomNumber: string
  floor: number
  status: HousekeepingStatus
  priority: HousekeepingPriority
  nextCheckInTime?: string
  assignedTo?: string
  checklist: readonly HousekeepingTask[]
  linenRestock: readonly LinenRestockItem[]
}

export interface HousekeepingBoardProps {
  /** Rooms in the housekeeping queue. */
  rooms: readonly HousekeepingRoom[]
  /** Callback fired when a cleaning checklist item is toggled. */
  onToggleTask?: (roomId: string, taskId: string, completed: boolean) => void
  /** Callback fired when a linen restock item is marked restocked/pending. */
  onRestockLinen?: (roomId: string, itemId: string, restocked: boolean) => void
  /** Callback fired when a room's housekeeping status changes. */
  onStatusChange?: (roomId: string, status: HousekeepingStatus) => void
  className?: string
}

const HOUSEKEEPING_STATUS_META: Record<
  HousekeepingStatus,
  { label: string; tone: 'danger' | 'warning' | 'primary' | 'success' }
> = {
  dirty: { label: 'Dirty', tone: 'danger' },
  'in-progress': { label: 'In progress', tone: 'warning' },
  inspected: { label: 'Inspected', tone: 'primary' },
  clean: { label: 'Clean & ready', tone: 'success' },
}

const PRIORITY_META: Record<
  HousekeepingPriority,
  { label: string; tone: 'danger' | 'warning' | 'neutral'; order: number }
> = {
  urgent: { label: 'Urgent check-in', tone: 'danger', order: 0 },
  high: { label: 'High priority', tone: 'warning', order: 1 },
  normal: { label: 'Normal', tone: 'neutral', order: 2 },
}

const HOUSEKEEPING_STATUS_OPTIONS = [
  { label: 'Dirty', value: 'dirty' },
  { label: 'In progress', value: 'in-progress' },
  { label: 'Inspected', value: 'inspected' },
  { label: 'Clean & ready', value: 'clean' },
] as const

/**
 * Housekeeping operations board displaying room cleaning checklists,
 * linen restock tracking, and automatic prioritization by next check-in.
 */
export function HousekeepingBoard({
  rooms,
  onToggleTask,
  onRestockLinen,
  onStatusChange,
  className,
}: HousekeepingBoardProps) {
  const [priorityFilter, setPriorityFilter] = useState<'all' | HousekeepingPriority>('all')
  const [statusOverrides, setStatusOverrides] = useState<Record<string, HousekeepingStatus>>({})
  const [taskOverrides, setTaskOverrides] = useState<Record<string, boolean>>({})
  const [linenOverrides, setLinenOverrides] = useState<Record<string, boolean>>({})

  const effectiveRooms = rooms
    .map((room) => ({
      ...room,
      status: statusOverrides[room.id] ?? room.status,
      checklist: room.checklist.map((task) => ({
        ...task,
        completed: taskOverrides[`${room.id}:${task.id}`] ?? task.completed,
      })),
      linenRestock: room.linenRestock.map((linen) => ({
        ...linen,
        restocked: linenOverrides[`${room.id}:${linen.id}`] ?? linen.restocked,
      })),
    }))
    .sort((a, b) => PRIORITY_META[a.priority].order - PRIORITY_META[b.priority].order)

  const filteredRooms = effectiveRooms.filter(
    (room) => priorityFilter === 'all' || room.priority === priorityFilter,
  )

  const handleToggleTask = (roomId: string, taskId: string, completed: boolean) => {
    setTaskOverrides((prev) => ({ ...prev, [`${roomId}:${taskId}`]: completed }))
    onToggleTask?.(roomId, taskId, completed)
  }

  const handleToggleLinen = (roomId: string, itemId: string, restocked: boolean) => {
    setLinenOverrides((prev) => ({ ...prev, [`${roomId}:${itemId}`]: restocked }))
    onRestockLinen?.(roomId, itemId, restocked)
  }

  const handleStatusChange = (roomId: string, status: HousekeepingStatus) => {
    setStatusOverrides((prev) => ({ ...prev, [roomId]: status }))
    onStatusChange?.(roomId, status)
  }

  return (
    <Region aria-label="Housekeeping operations board" className={className}>
      <Stack space={5}>
        <Box className="flex flex-wrap items-start justify-between gap-3">
          <Stack space={0.5}>
            <Inline space={2} align="center">
              <SparklesIcon aria-hidden="true" className="size-5 text-am-primary" />
              <Heading level={3} className="text-lg font-semibold text-am-foreground">
                Housekeeping & Linen Board
              </Heading>
            </Inline>
            <Text variant="caption" color="muted">
              Prioritized by next check-in time, room cleaning checklist, and linen restock
            </Text>
          </Stack>

          <Inline space={2} wrap>
            <Badge tone="danger">
              {effectiveRooms.filter((r) => r.status === 'dirty').length} Dirty
            </Badge>
            <Badge tone="warning">
              {effectiveRooms.filter((r) => r.status === 'in-progress').length} In progress
            </Badge>
            <Badge tone="primary">
              {effectiveRooms.filter((r) => r.status === 'inspected').length} Inspected
            </Badge>
            <Badge tone="success">
              {effectiveRooms.filter((r) => r.status === 'clean').length} Clean
            </Badge>
          </Inline>
        </Box>

        <Inline space={2} wrap role="group" aria-label="Filter housekeeping by priority">
          {(
            [
              { id: 'all', label: 'All priorities' },
              { id: 'urgent', label: 'Urgent check-in' },
              { id: 'high', label: 'High priority' },
              { id: 'normal', label: 'Normal' },
            ] as const
          ).map((filter) => {
            const isPressed = priorityFilter === filter.id
            return (
              <Button
                key={filter.id}
                size="sm"
                variant={isPressed ? 'primary' : 'secondary'}
                aria-pressed={isPressed}
                onClick={() => setPriorityFilter(filter.id)}
              >
                {filter.label}
              </Button>
            )
          })}
        </Inline>

        <Grid columns={1} space={4} className="lg:grid-cols-2">
          {filteredRooms.map((room) => {
            const statusMeta = HOUSEKEEPING_STATUS_META[room.status]
            const priorityMeta = PRIORITY_META[room.priority]
            const completedCount = room.checklist.filter((t) => t.completed).length
            const totalCount = room.checklist.length

            return (
              <Article
                key={room.id}
                aria-label={`Housekeeping Room ${room.roomNumber}`}
                className="rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-sm"
              >
                <Stack space={3.5}>
                  <Box className="flex flex-wrap items-start justify-between gap-2">
                    <Stack space={0.5}>
                      <Inline space={2} align="center">
                        <Heading level={4} className="text-base font-semibold text-am-foreground">
                          Room {room.roomNumber}
                        </Heading>
                        <Badge tone={priorityMeta.tone}>{priorityMeta.label}</Badge>
                      </Inline>
                      <Text variant="caption" color="muted">
                        Floor {room.floor}
                        {room.assignedTo ? ` • Attendant: ${room.assignedTo}` : ''}
                      </Text>
                    </Stack>

                    <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                  </Box>

                  {room.nextCheckInTime ? (
                    <Inline
                      space={1.5}
                      align="center"
                      className={cn(
                        'rounded-am-sm px-2.5 py-1.5',
                        room.priority === 'urgent'
                          ? 'bg-am-danger/10 text-am-danger'
                          : 'bg-am-surface-muted/50 text-am-foreground',
                      )}
                    >
                      {room.priority === 'urgent' ? (
                        <AlertTriangleIcon aria-hidden="true" className="size-3.5" />
                      ) : (
                        <ClockIcon aria-hidden="true" className="size-3.5" />
                      )}
                      <Span className="text-xs font-medium">
                        Next check-in at {room.nextCheckInTime}
                      </Span>
                    </Inline>
                  ) : null}

                  <Progress
                    value={completedCount}
                    max={Math.max(1, totalCount)}
                    label={`Cleaning progress (${completedCount}/${totalCount})`}
                    showValue
                  />

                  <Stack space={1}>
                    <Text variant="caption" className="font-semibold text-am-foreground">
                      Cleaning Checklist
                    </Text>
                    {room.checklist.map((task) => (
                      <Checkbox
                        key={task.id}
                        label={task.label}
                        checked={task.completed}
                        onChange={(event) =>
                          handleToggleTask(room.id, task.id, event.target.checked)
                        }
                      />
                    ))}
                  </Stack>

                  {room.linenRestock.length > 0 ? (
                    <>
                      <Divider />
                      <Stack space={2}>
                        <Inline space={1.5} align="center">
                          <PackageIcon aria-hidden="true" className="size-3.5 text-am-muted" />
                          <Text variant="caption" className="font-semibold text-am-foreground">
                            Linen Restock
                          </Text>
                        </Inline>
                        <Inline space={2} wrap>
                          {room.linenRestock.map((linen) => (
                            <Button
                              key={linen.id}
                              size="sm"
                              variant={linen.restocked ? 'primary' : 'secondary'}
                              aria-pressed={linen.restocked}
                              onClick={() =>
                                handleToggleLinen(room.id, linen.id, !linen.restocked)
                              }
                              startIcon={
                                linen.restocked ? (
                                  <CheckIcon aria-hidden="true" className="size-3.5" />
                                ) : (
                                  <LockIcon aria-hidden="true" className="size-3.5" />
                                )
                              }
                            >
                              {linen.quantity}x {linen.item}
                            </Button>
                          ))}
                        </Inline>
                      </Stack>
                    </>
                  ) : null}

                  <Divider />

                  <Select
                    label={`Housekeeping status for Room ${room.roomNumber}`}
                    options={[...HOUSEKEEPING_STATUS_OPTIONS]}
                    value={room.status}
                    onValueChange={(val) => {
                      if (val) handleStatusChange(room.id, val as HousekeepingStatus)
                    }}
                  />
                </Stack>
              </Article>
            )
          })}
        </Grid>
      </Stack>
    </Region>
  )
}
