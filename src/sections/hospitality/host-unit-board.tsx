import {
  BedDouble,
  CalendarOff,
  CheckCircle2,
  DoorClosed,
  DoorOpen,
  MapPin,
  RefreshCw,
  Wrench,
} from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Divider } from '../../components/divider/divider'
import { Select } from '../../components/select/select'
import { Switch } from '../../components/switch/switch'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { cn } from '../../lib/cn'
import {
  Box,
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
import { AccommodationCard, type AccommodationCardProps } from './accommodation-card'

export type UnitOperationalStatus = 'available' | 'occupied' | 'cleaning' | 'maintenance'

export interface HostUnit {
  id: string
  code: string
  label: string
  status: UnitOperationalStatus
  currentGuest?: string
  nextEvent?: string
  datesBlocked?: boolean
  icalSynced?: boolean
  icalSource?: string
}

export interface DailyMovement {
  id: string
  type: 'check-in' | 'check-out'
  unitCode: string
  guestName: string
  time: string
  completed?: boolean
}

export interface HostUnitBoardProps {
  /** Property or beach building name. */
  propertyName?: string
  /** Units in the property (e.g. Apto 101, 102, 201). */
  units: readonly HostUnit[]
  /** Daily check-ins and check-outs. */
  movements: readonly DailyMovement[]
  /** Callback fired when a unit's operational status changes. */
  onStatusChange?: (unitId: string, status: UnitOperationalStatus) => void
  /** Callback fired when a unit's date-blocking toggle changes. */
  onToggleBlockDates?: (unitId: string, blocked: boolean) => void
  /** Callback fired when iCal sync is triggered for a unit. */
  onSyncIcal?: (unitId: string) => void
  /** Callback fired when a check-in or check-out action is completed. */
  onCompleteMovement?: (movementId: string) => void
  className?: string
}

const STATUS_META: Record<
  UnitOperationalStatus,
  { label: string; tone: 'success' | 'primary' | 'warning' | 'danger' }
> = {
  available: { label: 'Available', tone: 'success' },
  occupied: { label: 'Occupied', tone: 'primary' },
  cleaning: { label: 'Awaiting cleaning', tone: 'warning' },
  maintenance: { label: 'Maintenance', tone: 'danger' },
}

const STATUS_OPTIONS = [
  { label: 'Available', value: 'available' },
  { label: 'Occupied', value: 'occupied' },
  { label: 'Awaiting cleaning', value: 'cleaning' },
  { label: 'Maintenance', value: 'maintenance' },
] as const

/**
 * Host and beach-building manager board displaying unit occupancy & cleaning
 * statuses (`Apto 101`, `102`, `201`), daily check-ins/check-outs, date blocking,
 * and iCal synchronization badges (Airbnb / Booking).
 */
export function HostUnitBoard({
  propertyName = 'Edifício Costa Esmeralda',
  units,
  movements,
  onStatusChange,
  onToggleBlockDates,
  onSyncIcal,
  onCompleteMovement,
  className,
}: HostUnitBoardProps) {
  const checkIns = movements.filter((m) => m.type === 'check-in')
  const checkOuts = movements.filter((m) => m.type === 'check-out')

  const renderMovementList = (items: readonly DailyMovement[], emptyLabel: string) => {
    if (items.length === 0) {
      return (
        <Text variant="body-small" color="muted" className="pt-3">
          {emptyLabel}
        </Text>
      )
    }

    return (
      <List className="space-y-2 pt-3">
        {items.map((item) => (
          <ListItem
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-am-md border border-am-border bg-am-surface-muted/30 p-3"
          >
            <Inline space={2.5} align="center">
              {item.type === 'check-in' ? (
                <DoorOpen aria-hidden="true" className="size-4 text-am-success" />
              ) : (
                <DoorClosed aria-hidden="true" className="size-4 text-am-warning" />
              )}
              <Stack space={0}>
                <Text variant="body-small" className="font-semibold text-am-foreground">
                  {item.unitCode} • {item.guestName}
                </Text>
                <Text variant="caption" color="muted">
                  Scheduled at {item.time}
                </Text>
              </Stack>
            </Inline>

            <Button
              size="sm"
              variant={item.completed ? 'tertiary' : 'primary'}
              disabled={item.completed}
              onClick={() => onCompleteMovement?.(item.id)}
              startIcon={
                item.completed ? (
                  <CheckCircle2 aria-hidden="true" className="size-3.5" />
                ) : undefined
              }
            >
              {item.completed
                ? 'Done'
                : item.type === 'check-in'
                  ? 'Confirm check-in'
                  : 'Confirm check-out'}
            </Button>
          </ListItem>
        ))}
      </List>
    )
  }

  const movementTabs: TabItem[] = [
    {
      value: 'check-ins',
      label: `Today's check-ins (${checkIns.length})`,
      content: renderMovementList(checkIns, 'No check-ins scheduled for today.'),
    },
    {
      value: 'check-outs',
      label: `Today's check-outs (${checkOuts.length})`,
      content: renderMovementList(checkOuts, 'No check-outs scheduled for today.'),
    },
  ]

  return (
    <Region aria-label="Host unit management board" className={className}>
      <Stack space={5}>
        <Box className="flex flex-wrap items-center justify-between gap-3">
          <Stack space={0.5}>
            <Heading level={3} className="text-lg font-semibold text-am-foreground">
              {propertyName} — Unit Board
            </Heading>
            <Text variant="caption" color="muted">
              Real-time occupancy, housekeeping queue, and iCal channel sync
            </Text>
          </Stack>

          <Inline space={2} wrap>
            <Badge tone="success">
              {units.filter((u) => u.status === 'available').length} Available
            </Badge>
            <Badge tone="primary">
              {units.filter((u) => u.status === 'occupied').length} Occupied
            </Badge>
            <Badge tone="warning">
              {units.filter((u) => u.status === 'cleaning').length} Cleaning
            </Badge>
          </Inline>
        </Box>

        <Grid columns={1} space={4} className="md:grid-cols-2 xl:grid-cols-3">
          {units.map((unit) => {
            const meta = STATUS_META[unit.status]
            return (
              <Card key={unit.id} variant="outlined" className="p-4">
                <Stack space={3.5}>
                  <Box className="flex items-start justify-between gap-2">
                    <Stack space={0.5}>
                      <Inline space={2} align="center">
                        <BedDouble aria-hidden="true" className="size-4 text-am-primary" />
                        <Heading level={4} className="text-base font-semibold text-am-foreground">
                          {unit.code}
                        </Heading>
                      </Inline>
                      <Text variant="caption" color="muted">
                        {unit.label}
                      </Text>
                    </Stack>

                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </Box>

                  {unit.currentGuest ? (
                    <Text variant="caption" className="font-medium text-am-foreground">
                      Guest: {unit.currentGuest}
                    </Text>
                  ) : null}
                  {unit.nextEvent ? (
                    <Text variant="caption" color="muted">
                      Next: {unit.nextEvent}
                    </Text>
                  ) : null}

                  <Select
                    label={`Status for ${unit.code}`}
                    options={[...STATUS_OPTIONS]}
                    value={unit.status}
                    onValueChange={(val) => {
                      if (val) onStatusChange?.(unit.id, val as UnitOperationalStatus)
                    }}
                  />

                  <Divider />

                  <Box className="flex flex-wrap items-center justify-between gap-2">
                    <Switch
                      label="Block dates"
                      checked={Boolean(unit.datesBlocked)}
                      onChange={(event) => onToggleBlockDates?.(unit.id, event.target.checked)}
                    />
                  </Box>

                  <Box className="flex items-center justify-between gap-2 rounded-am-sm bg-am-surface-muted/50 px-2.5 py-1.5">
                    <Inline space={1.5} align="center">
                      {unit.datesBlocked ? (
                        <CalendarOff aria-hidden="true" className="size-3.5 text-am-warning" />
                      ) : unit.status === 'maintenance' ? (
                        <Wrench aria-hidden="true" className="size-3.5 text-am-danger" />
                      ) : (
                        <RefreshCw aria-hidden="true" className="size-3.5 text-am-success" />
                      )}
                      <Span className="text-xs font-medium text-am-foreground">
                        {unit.icalSynced
                          ? `iCal synced (${unit.icalSource ?? 'Airbnb / Booking'})`
                          : 'iCal pending'}
                      </Span>
                    </Inline>
                    <Button
                      size="sm"
                      variant="tertiary"
                      aria-label={`Sync iCal for ${unit.code}`}
                      onClick={() => onSyncIcal?.(unit.id)}
                    >
                      Sync
                    </Button>
                  </Box>
                </Stack>
              </Card>
            )
          })}
        </Grid>

        <Card variant="outlined" className="p-4 sm:p-5">
          <Tabs label="Daily check-ins and check-outs" items={movementTabs} />
        </Card>
      </Stack>
    </Region>
  )
}

export interface MapListingItem {
  id: string
  /** Pin coordinates as percentages (0–100) within the interactive map viewport. */
  mapPosition: { x: number; y: number }
  /** Optional cluster count if multiple units share this pin. */
  clusterCount?: number
  card: AccommodationCardProps
}

export interface MapListingViewProps {
  /** Listings displayed in the synchronized split map + list view. */
  listings: readonly MapListingItem[]
  /** Controlled search-as-map-moves toggle. */
  searchAsMapMoves?: boolean
  /** Callback fired when search-as-map-moves switch changes. */
  onSearchAsMapMovesChange?: (enabled: boolean) => void
  /** Callback fired when a listing is selected. */
  onSelectListing?: (listingId: string) => void
  /** Currency formatter (defaults to BRL). */
  formatCurrency?: (amount: number) => string
  className?: string
}

function defaultFormatBRL(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Synchronized Split Map + List view with interactive price pins,
 * cluster indicators, bidirectional card-pin highlighting, and
 * "Search as I move the map" toggle.
 */
export function MapListingView({
  listings,
  searchAsMapMoves = true,
  onSearchAsMapMovesChange,
  onSelectListing,
  formatCurrency = defaultFormatBRL,
  className,
}: MapListingViewProps) {
  const [activeId, setActiveId] = useState<string | null>(listings[0]?.id ?? null)
  const [autoSearch, setAutoSearch] = useState(searchAsMapMoves)

  return (
    <Grid columns={1} space={5} className={cn('lg:grid-cols-[1.15fr_0.85fr]', className)}>
      <Stack space={4}>
        {listings.map((item) => {
          const isHighlighted = activeId === item.id
          return (
            <AccommodationCard
              key={item.id}
              {...item.card}
              highlighted={isHighlighted}
              onMouseEnter={() => setActiveId(item.id)}
              onSelectAccommodation={(unitId, rateId) => {
                setActiveId(item.id)
                item.card.onSelectAccommodation?.(unitId, rateId)
                onSelectListing?.(item.id)
              }}
            />
          )
        })}
      </Stack>

      <Region
        aria-label="Interactive coastal map with price pins"
        className="h-fit rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-sm lg:sticky lg:top-4"
      >
        <Stack space={3}>
          <Box className="flex flex-wrap items-center justify-between gap-2">
            <Inline space={1.5} align="center">
              <MapPin aria-hidden="true" className="size-4 text-am-primary" />
              <Heading level={4} className="text-sm font-semibold text-am-foreground">
                Map Explorer ({listings.length} stays)
              </Heading>
            </Inline>

            <Switch
              label="Search as I move the map"
              checked={autoSearch}
              onChange={(event) => {
                setAutoSearch(event.target.checked)
                onSearchAsMapMovesChange?.(event.target.checked)
              }}
            />
          </Box>

          <Box className="relative h-80 w-full overflow-hidden rounded-am-md border border-am-border bg-am-surface-muted/60">
            <Box className="absolute inset-x-0 bottom-0 h-20 bg-am-primary/10" />
            <Text variant="caption" color="muted" className="absolute bottom-2 left-3 font-medium">
              Atlantic Coastline • Interactive Pin View
            </Text>

            {listings.map((item) => {
              const isSelected = activeId === item.id
              return (
                <Box
                  key={item.id}
                  style={{
                    left: `${item.mapPosition.x}%`,
                    top: `${item.mapPosition.y}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <Button
                    size="sm"
                    variant={isSelected ? 'primary' : 'secondary'}
                    aria-pressed={isSelected}
                    aria-label={`${item.card.title} — ${formatCurrency(item.card.nightlyRate)} per night`}
                    onClick={() => {
                      setActiveId(item.id)
                      onSelectListing?.(item.id)
                    }}
                    className={cn(
                      'rounded-full font-bold shadow-am-sm transition-transform',
                      isSelected && 'scale-110 z-10',
                    )}
                  >
                    {formatCurrency(item.card.nightlyRate)}
                    {item.clusterCount && item.clusterCount > 1 ? ` (${item.clusterCount})` : ''}
                  </Button>
                </Box>
              )
            })}
          </Box>

          {activeId
            ? (() => {
                const active = listings.find((l) => l.id === activeId)
                if (!active) return null
                return (
                  <Box className="flex items-center justify-between gap-2 rounded-am-md border border-am-border bg-am-surface-muted/30 p-3">
                    <Stack space={0}>
                      <Text variant="body-small" className="font-semibold text-am-foreground">
                        {active.card.title}
                      </Text>
                      <Text variant="caption" color="muted">
                        {active.card.location} • {formatCurrency(active.card.nightlyRate)} / night
                      </Text>
                    </Stack>
                    <Button size="sm" onClick={() => onSelectListing?.(active.id)}>
                      View stay
                    </Button>
                  </Box>
                )
              })()
            : null}
        </Stack>
      </Region>
    </Grid>
  )
}
