import { useId, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { DataCard } from '../../components/data-card/data-card'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  BedDoubleIcon,
  BriefcaseIcon,
  CalendarIcon,
  CarIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  CompassIcon,
  CopyIcon,
  DollarSignIcon,
  GlobeIcon,
  MapPinIcon,
  PaperPlaneIcon,
  PlusIcon,
  QrCodeIcon,
  SearchIcon,
  TicketIcon,
  TrashIcon,
  UserIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { KeyValueList, KeyValuePair } from '../../components/key-value-pair/key-value-pair'
import { QrDisplay } from '../../components/qr-display/qr-display'
import { Select, type SelectOption } from '../../components/select/select'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import {
  baggageAllowanceMeta,
  buildBoardingPassPayload,
  buildRouteSummary,
  buildTravelItinerarySummary,
  flightCabinClassMeta,
  flightStatusMeta,
  formatFlightDuration,
  formatFlightNumber,
  formatIataCode,
  formatTravelCurrency,
  itineraryStopCategoryMeta,
  travelBookingStatusMeta,
  type BaggageAllowanceTier,
  type BoardingPassPayload,
  type FlightCabinClass,
  type FlightSegment,
  type FlightStatus,
  type ItineraryStop,
  type ItineraryStopCategory,
  type TravelBookingStatus,
  type TravelItinerarySummary,
  type TravelReservation,
} from '../../domains/travel'
import { useClipboard } from '../../hooks'
import { cn } from '../../lib/cn'
import {
  Grid,
  Heading,
  Inline,
  Region,
  Span,
  Stack,
  Text,
  Time,
  VisuallyHidden,
} from '../../primitives'

export interface FlightTrackerBoardProps {
  /** Ordered list of flight segments to monitor and filter. */
  segments: readonly FlightSegment[]
  /** Section heading label. */
  title?: string
  /** Supporting description rendered under the section heading. */
  subtitle?: string
  /** Currently selected flight number for cross-section synchronization. */
  selectedFlightNumber?: string
  /** Baggage tier displayed in the route KPI summary. */
  baggageTier?: BaggageAllowanceTier
  /** Callback fired when a user selects a flight leg for boarding pass or details. */
  onSelectSegment?: (segment: FlightSegment) => void
  /** Callback fired when a user triggers an actionable alert CTA (e.g. rebook or gate check). */
  onSegmentAction?: (segment: FlightSegment) => void
  className?: string
}

export interface TravelItineraryPlannerProps {
  /** Reservation containing route segments, itinerary stops, and pricing metadata. */
  reservation: TravelReservation
  /** Optional heading override; defaults to `reservation.tripTitle`. */
  title?: string
  /** Supporting subtitle rendered below the trip heading. */
  subtitle?: string
  /** Enables the inline progressive-disclosure form to append custom itinerary stops. */
  allowAddStop?: boolean
  /** Callback fired when a new itinerary stop is appended. */
  onAddStop?: (stop: ItineraryStop) => void
  /** Callback fired when a stop is removed. */
  onRemoveStop?: (stopId: string) => void
  /** Callback fired when the structured itinerary summary text is copied. */
  onCopySummary?: (summaryText: string, summary: TravelItinerarySummary) => void
  className?: string
}

export interface BoardingPassCheckInProps {
  /** Reservation used to derive passenger details, PNR, segments, and baggage tier. */
  reservation: TravelReservation
  /** Initial zero-based segment index selected for check-in. */
  initialSegmentIndex?: number
  /** Initial seat assignment displayed in the boarding pass. */
  initialSeat?: string
  /** Initial boarding group label. */
  initialBoardingGroup?: string
  /** Quick-pick seat chips rendered above the manual seat input. */
  quickSeats?: readonly string[]
  /** Callback fired when the user confirms check-in or updates their boarding pass. */
  onCheckIn?: (payload: BoardingPassPayload, rawJson: string) => void
  /** Callback fired when seat or boarding group preferences change. */
  onUpdateSeat?: (seat: string, boardingGroup: string) => void
  /** Callback fired when the baggage allowance tier is changed. */
  onBaggageChange?: (tier: BaggageAllowanceTier) => void
  className?: string
}

const FLIGHT_STATUS_ORDER: readonly FlightStatus[] = [
  'scheduled',
  'boarding',
  'departed',
  'delayed',
  'cancelled',
  'landed',
]

const CABIN_OPTIONS: readonly SelectOption[] = [
  { label: 'All cabins', value: 'all' },
  ...(Object.keys(flightCabinClassMeta) as FlightCabinClass[]).map((key) => ({
    label: `${flightCabinClassMeta[key].label} (${flightCabinClassMeta[key].shortCode})`,
    value: key,
  })),
]

const STOP_CATEGORY_ORDER: readonly ItineraryStopCategory[] = [
  'flight',
  'lodging',
  'transfer',
  'activity',
]

const BOARDING_GROUP_OPTIONS: readonly SelectOption[] = [
  { label: 'Priority', value: 'Priority' },
  { label: 'Group 1', value: 'Group 1' },
  { label: 'Group 2', value: 'Group 2' },
  { label: 'Group 3', value: 'Group 3' },
]

const BAGGAGE_OPTIONS: readonly SelectOption[] = (
  Object.keys(baggageAllowanceMeta) as BaggageAllowanceTier[]
).map((tier) => ({
  label: `${baggageAllowanceMeta[tier].label} (up to ${baggageAllowanceMeta[tier].maxWeightKg} kg)`,
  value: tier,
}))

const DEFAULT_QUICK_SEATS = ['12A', '12C', '14A', '14F', '18D', '21B'] as const

function formatSegmentFlightCode(segment: FlightSegment): string {
  return formatFlightNumber(segment.airlineCode, segment.flightNumber) || segment.flightNumber
}

function formatClockFromIso(iso: string): string {
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) {
    return iso
  }
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  }).format(parsed)
}

function formatDateBadgeFromIso(iso: string): string {
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) {
    return iso
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parsed)
}

function getStopCategoryIcon(category: ItineraryStopCategory): ReactNode {
  switch (category) {
    case 'flight':
      return <PaperPlaneIcon aria-hidden="true" className="size-4" />
    case 'lodging':
      return <BedDoubleIcon aria-hidden="true" className="size-4" />
    case 'transfer':
      return <CarIcon aria-hidden="true" className="size-4" />
    case 'activity':
      return <CompassIcon aria-hidden="true" className="size-4" />
  }
}

function getActionLabelForStatus(status: FlightStatus): string {
  switch (status) {
    case 'boarding':
      return 'View Boarding Gate'
    case 'delayed':
      return 'Check Delay Update'
    case 'cancelled':
      return 'Request Rebooking'
    default:
      return 'Inspect Leg'
  }
}

/**
 * Interactive flight route monitor with status filters, cabin selector,
 * disruption alerts, and zero-CLS segment cards.
 */
export function FlightTrackerBoard({
  segments,
  title = 'Flight Status & Route Monitor',
  subtitle = 'Live gate updates, cabin assignments, and connection windows across your legs.',
  selectedFlightNumber: controlledFlightNumber,
  baggageTier = 'carry-on',
  onSelectSegment,
  onSegmentAction,
  className,
}: FlightTrackerBoardProps) {
  const headingId = useId()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | FlightStatus>('all')
  const [cabinFilter, setCabinFilter] = useState<'all' | FlightCabinClass>('all')
  const [internalSelectedFlight, setInternalSelectedFlight] = useState<string | undefined>(
    segments[0]?.flightNumber,
  )
  const [statusAnnouncement, setStatusAnnouncement] = useState('')

  const activeFlightNumber = controlledFlightNumber ?? internalSelectedFlight

  const routeSummary = useMemo(() => buildRouteSummary(segments), [segments])

  const totalFlightMinutes = useMemo(
    () => segments.reduce((sum, segment) => sum + Math.max(0, segment.durationMinutes), 0),
    [segments],
  )

  const actionableSegments = useMemo(
    () => segments.filter((segment) => flightStatusMeta[segment.status].isActionable),
    [segments],
  )

  const statusCounts = useMemo(() => {
    const counts: Record<FlightStatus, number> = {
      scheduled: 0,
      boarding: 0,
      departed: 0,
      delayed: 0,
      cancelled: 0,
      landed: 0,
    }
    for (const segment of segments) {
      counts[segment.status] += 1
    }
    return counts
  }, [segments])

  const filteredSegments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return segments.filter((segment) => {
      if (statusFilter !== 'all' && segment.status !== statusFilter) {
        return false
      }
      if (cabinFilter !== 'all' && segment.cabinClass !== cabinFilter) {
        return false
      }
      if (!query) {
        return true
      }
      const formattedCode = formatSegmentFlightCode(segment).toLowerCase()
      const origin = formatIataCode(segment.originIata).toLowerCase()
      const destination = formatIataCode(segment.destinationIata).toLowerCase()
      return (
        formattedCode.includes(query) ||
        segment.flightNumber.toLowerCase().includes(query) ||
        origin.includes(query) ||
        destination.includes(query)
      )
    })
  }, [segments, statusFilter, cabinFilter, searchQuery])

  const urgentDisruption = useMemo(
    () =>
      filteredSegments.find(
        (segment) => segment.status === 'cancelled' || segment.status === 'delayed',
      ) ?? null,
    [filteredSegments],
  )

  const baggageMeta = baggageAllowanceMeta[baggageTier]

  function handleSelectLeg(segment: FlightSegment) {
    setInternalSelectedFlight(segment.flightNumber)
    onSelectSegment?.(segment)
    setStatusAnnouncement(
      `Selected ${formatSegmentFlightCode(segment)} (${formatIataCode(segment.originIata)} to ${formatIataCode(segment.destinationIata)}).`,
    )
  }

  function handleActionClick(segment: FlightSegment) {
    onSegmentAction?.(segment)
    setStatusAnnouncement(
      `${getActionLabelForStatus(segment.status)} triggered for ${formatSegmentFlightCode(segment)}.`,
    )
  }

  function handleResetFilters() {
    setSearchQuery('')
    setStatusFilter('all')
    setCabinFilter('all')
    setStatusAnnouncement('All flight filters cleared.')
  }

  return (
    <Region
      aria-labelledby={headingId}
      className={cn(
        'rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={6}>
        <header className="flex flex-col gap-3 border-b border-am-border pb-4 sm:flex-row sm:items-start sm:justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <GlobeIcon aria-hidden="true" className="size-5 text-am-primary" />
              <Heading level={2} id={headingId} variant="title-3">
                {title}
              </Heading>
            </Inline>
            <Text variant="body-small" color="muted">
              {subtitle}
            </Text>
          </Stack>
          <Inline space={2}>
            <Badge tone="primary">{routeSummary}</Badge>
            <Badge tone={actionableSegments.length > 0 ? 'warning' : 'success'}>
              {actionableSegments.length > 0
                ? `${actionableSegments.length} action needed`
                : 'All legs on track'}
            </Badge>
          </Inline>
        </header>

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
          <DataCard
            title="Connected Route"
            value={routeSummary}
            description={`${segments.length} flight ${segments.length === 1 ? 'leg' : 'legs'}`}
            icon={<PaperPlaneIcon className="size-4" />}
            headingLevel="h3"
            size="sm"
            optimizeOffscreen
          />
          <DataCard
            title="Total Air Time"
            value={formatFlightDuration(totalFlightMinutes)}
            description="Scheduled airborne duration"
            icon={<ClockIcon className="size-4" />}
            headingLevel="h3"
            size="sm"
            optimizeOffscreen
          />
          <DataCard
            title="Actionable Alerts"
            value={actionableSegments.length}
            badge={
              <Badge tone={actionableSegments.length > 0 ? 'warning' : 'success'}>
                {actionableSegments.length > 0 ? 'Attention' : 'Clear'}
              </Badge>
            }
            description="Boarding, delayed, or cancelled legs"
            icon={<AlertTriangleIcon className="size-4" />}
            headingLevel="h3"
            size="sm"
            optimizeOffscreen
          />
          <DataCard
            title="Baggage Allowance"
            value={`${baggageMeta.maxWeightKg} kg`}
            badge={<Badge tone={baggageMeta.tone}>{baggageMeta.label}</Badge>}
            description="Included per passenger"
            icon={<BriefcaseIcon className="size-4" />}
            headingLevel="h3"
            size="sm"
            optimizeOffscreen
          />
        </Grid>

        <Stack space={3}>
          <Grid columns={{ mobile: 1, tablet: 2, desktop: 2 }} space={4}>
            <Input
              label="Search flights or airports"
              placeholder="e.g. LA 8084, GRU, JFK"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              prefix={<SearchIcon aria-hidden="true" className="size-4" />}
            />
            <Select
              label="Cabin class"
              options={CABIN_OPTIONS}
              value={cabinFilter}
              onValueChange={(next) => setCabinFilter((next as 'all' | FlightCabinClass) ?? 'all')}
            />
          </Grid>

          <div
            role="group"
            aria-label="Filter by flight status"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              aria-pressed={statusFilter === 'all'}
              onClick={() => setStatusFilter('all')}
              className={cn(
                'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-am-full border px-3.5 py-1.5 text-xs font-semibold motion-safe:transition-colors',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                statusFilter === 'all'
                  ? 'border-am-primary bg-am-primary text-am-primary-fg'
                  : 'border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted',
              )}
            >
              <span>All</span>
              <span className="tabular-nums opacity-80">({segments.length})</span>
            </button>
            {FLIGHT_STATUS_ORDER.map((statusKey) => {
              const meta = flightStatusMeta[statusKey]
              const count = statusCounts[statusKey]
              const active = statusFilter === statusKey
              return (
                <button
                  key={statusKey}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(statusKey)}
                  className={cn(
                    'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-am-full border px-3.5 py-1.5 text-xs font-semibold motion-safe:transition-colors',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                    active
                      ? 'border-am-primary bg-am-primary text-am-primary-fg'
                      : 'border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted',
                  )}
                >
                  <span>{meta.label}</span>
                  <span className="tabular-nums opacity-80">({count})</span>
                </button>
              )
            })}
          </div>
        </Stack>

        {urgentDisruption ? (
          <Alert
            tone={urgentDisruption.status === 'cancelled' ? 'danger' : 'warning'}
            title={`${formatSegmentFlightCode(urgentDisruption)} (${formatIataCode(urgentDisruption.originIata)} -> ${formatIataCode(urgentDisruption.destinationIata)}) — ${flightStatusMeta[urgentDisruption.status].label}`}
          >
            <Stack space={2}>
              <Text variant="body-small" color="foreground">
                {flightStatusMeta[urgentDisruption.status].description}
              </Text>
              <div>
                <Button
                  size="sm"
                  variant="secondary"
                  className="min-h-9"
                  onClick={() => handleActionClick(urgentDisruption)}
                >
                  {getActionLabelForStatus(urgentDisruption.status)}
                </Button>
              </div>
            </Stack>
          </Alert>
        ) : null}

        <div role="status" aria-live="polite" className="flex items-center justify-between gap-2">
          <Text variant="caption" color="muted" className="tabular-nums">
            Showing {filteredSegments.length} of {segments.length} flight{' '}
            {segments.length === 1 ? 'segment' : 'segments'}
          </Text>
          {statusAnnouncement ? <VisuallyHidden>{statusAnnouncement}</VisuallyHidden> : null}
        </div>

        {filteredSegments.length === 0 ? (
          <EmptyState
            icon={<PaperPlaneIcon aria-hidden="true" className="size-6" />}
            title="No flight segments match your filters"
            description="Try clearing the search query or choosing another status or cabin class."
            action={
              <Button variant="secondary" className="min-h-9" onClick={handleResetFilters}>
                Reset filters
              </Button>
            }
          />
        ) : (
          <Stack space={3}>
            {filteredSegments.map((segment) => {
              const formattedFlight = formatSegmentFlightCode(segment)
              const origin = formatIataCode(segment.originIata)
              const destination = formatIataCode(segment.destinationIata)
              const statusMeta = flightStatusMeta[segment.status]
              const cabinMeta = flightCabinClassMeta[segment.cabinClass]
              const isSelected = activeFlightNumber === segment.flightNumber

              return (
                <Card
                  key={`${segment.flightNumber}-${segment.departureIso}`}
                  as="article"
                  variant={isSelected ? 'outlined' : 'elevated'}
                  className={cn(
                    'motion-safe:transition-colors',
                    isSelected && 'border-am-primary ring-1 ring-am-primary/25',
                  )}
                >
                  <Card.Header className="gap-3 pb-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <Stack space={1}>
                        <Inline space={2} align="center">
                          <Card.Title as="h3" className="font-mono text-base tabular-nums">
                            {formattedFlight}
                          </Card.Title>
                          <Badge tone={statusMeta.tone}>
                            {segment.status === 'boarding' ? (
                              <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-current motion-safe:animate-pulse"
                              />
                            ) : null}
                            <span>{statusMeta.label}</span>
                          </Badge>
                          <Badge tone={cabinMeta.tone}>
                            {cabinMeta.label} ({cabinMeta.shortCode})
                          </Badge>
                        </Inline>
                        <Card.Description>{statusMeta.description}</Card.Description>
                      </Stack>

                      <Inline space={2}>
                        <Badge tone="neutral">{formatDateBadgeFromIso(segment.departureIso)}</Badge>
                        <Badge tone="neutral" className="tabular-nums">
                          {formatFlightDuration(segment.durationMinutes)}
                        </Badge>
                      </Inline>
                    </div>
                  </Card.Header>

                  <Card.Content className="pb-4">
                    <Grid columns={{ mobile: 1, tablet: 3, desktop: 3 }} space={4}>
                      <div className="flex items-center gap-3 rounded-am-md border border-am-border bg-am-surface-muted/50 px-3.5 py-2.5">
                        <Stack space={0}>
                          <Text variant="caption" color="muted">
                            Origin
                          </Text>
                          <Span className="text-lg font-bold tracking-tight text-am-foreground">
                            {origin}
                          </Span>
                          <Time
                            dateTime={segment.departureIso}
                            className="text-xs font-medium text-am-muted tabular-nums"
                          >
                            {formatClockFromIso(segment.departureIso)} UTC
                          </Time>
                        </Stack>

                        <ArrowRightIcon
                          aria-hidden="true"
                          className="mx-auto size-4 shrink-0 text-am-primary"
                        />

                        <Stack space={0} className="text-right">
                          <Text variant="caption" color="muted">
                            Destination
                          </Text>
                          <Span className="text-lg font-bold tracking-tight text-am-foreground">
                            {destination}
                          </Span>
                          <Time
                            dateTime={segment.arrivalIso}
                            className="text-xs font-medium text-am-muted tabular-nums"
                          >
                            {formatClockFromIso(segment.arrivalIso)} UTC
                          </Time>
                        </Stack>
                      </div>

                      <KeyValueList
                        divided
                        className="rounded-am-md border border-am-border px-3.5 py-1"
                      >
                        <KeyValuePair
                          label="Terminal"
                          value={segment.terminal ?? 'TBD'}
                          size="sm"
                          monospace
                        />
                        <KeyValuePair
                          label="Gate"
                          value={segment.gate ?? 'TBD'}
                          size="sm"
                          monospace
                        />
                      </KeyValueList>

                      <div className="flex flex-col justify-between gap-2 rounded-am-md border border-am-border px-3.5 py-2.5">
                        <Text variant="caption" color="muted">
                          {cabinMeta.description}
                        </Text>
                        <Inline space={2}>
                          <Button
                            size="sm"
                            variant={isSelected ? 'primary' : 'secondary'}
                            aria-pressed={isSelected}
                            aria-label={`${isSelected ? 'Selected leg' : 'Select for pass'} — ${formattedFlight}`}
                            className="min-h-9"
                            onClick={() => handleSelectLeg(segment)}
                          >
                            {isSelected ? 'Selected leg' : 'Select for pass'}
                          </Button>
                          {statusMeta.isActionable || onSegmentAction ? (
                            <Button
                              size="sm"
                              variant="tertiary"
                              aria-label={`${getActionLabelForStatus(segment.status)} — ${formattedFlight}`}
                              className="min-h-9"
                              onClick={() => handleActionClick(segment)}
                            >
                              {getActionLabelForStatus(segment.status)}
                            </Button>
                          ) : null}
                        </Inline>
                      </div>
                    </Grid>
                  </Card.Content>
                </Card>
              )
            })}
          </Stack>
        )}
      </Stack>
    </Region>
  )
}

/**
 * Interactive multi-day itinerary planner with day tabs, category filters,
 * live cost/duration summaries, and inline stop creation.
 */
export function TravelItineraryPlanner({
  reservation,
  title,
  subtitle = 'Day-by-day schedule across flights, lodging, transfers, and booked experiences.',
  allowAddStop = true,
  onAddStop,
  onRemoveStop,
  onCopySummary,
  className,
}: TravelItineraryPlannerProps) {
  const headingId = useId()
  const [stops, setStops] = useState<readonly ItineraryStop[]>(reservation.itineraryStops)
  const [categoryFilter, setCategoryFilter] = useState<'all' | ItineraryStopCategory>('all')
  const [selectedDayTab, setSelectedDayTab] = useState<string>('all')
  const [isAddingStop, setIsAddingStop] = useState(false)
  const [liveStatus, setLiveStatus] = useState('')

  const [newTitle, setNewTitle] = useState('')
  const [newLocation, setNewLocation] = useState('')
  const [newDay, setNewDay] = useState('1')
  const [newCategory, setNewCategory] = useState<ItineraryStopCategory>('activity')
  const [newStartTime, setNewStartTime] = useState('14:00')
  const [newConfirmationCode, setNewConfirmationCode] = useState('')
  const [newEstimatedCost, setNewEstimatedCost] = useState('0')
  const [formError, setFormError] = useState('')

  const { copied, copy } = useClipboard({ resetAfterMs: 2000 })

  const summary = useMemo(
    () =>
      buildTravelItinerarySummary({
        ...reservation,
        itineraryStops: stops,
      }),
    [reservation, stops],
  )

  const bookingMeta = travelBookingStatusMeta[reservation.bookingStatus]
  const baggageMeta = baggageAllowanceMeta[reservation.baggageTier]

  const dayNumbers = useMemo(() => {
    const uniqueDays = new Set<number>()
    for (const stop of stops) {
      uniqueDays.add(stop.dayNumber)
    }
    return Array.from(uniqueDays).sort((a, b) => a - b)
  }, [stops])

  const daySelectOptions = useMemo<SelectOption[]>(() => {
    const maxDay = Math.max(1, ...dayNumbers) + 1
    const options: SelectOption[] = []
    for (let day = 1; day <= maxDay; day += 1) {
      options.push({ label: `Day ${day}`, value: String(day) })
    }
    return options
  }, [dayNumbers])

  const categorySelectOptions = useMemo<SelectOption[]>(
    () =>
      STOP_CATEGORY_ORDER.map((cat) => ({
        label: itineraryStopCategoryMeta[cat].label,
        value: cat,
      })),
    [],
  )

  function buildTimelineItems(dayFilter: number | 'all'): TimelineItem[] {
    const matching = stops
      .filter((stop) => {
        if (dayFilter !== 'all' && stop.dayNumber !== dayFilter) return false
        if (categoryFilter !== 'all' && stop.category !== categoryFilter) return false
        return true
      })
      .slice()
      .sort((a, b) => a.dayNumber - b.dayNumber || a.startTime.localeCompare(b.startTime))

    return matching.map((stop) => {
      const catMeta = itineraryStopCategoryMeta[stop.category]
      return {
        id: stop.id,
        title: stop.title,
        description: stop.location,
        timestamp: `Day ${stop.dayNumber} • ${stop.startTime}`,
        status: stop.category === 'flight' ? 'current' : 'completed',
        icon: getStopCategoryIcon(stop.category),
        meta: (
          <Inline space={2} align="center">
            <Badge tone={catMeta.tone}>{catMeta.label}</Badge>
            {stop.confirmationCode ? (
              <Badge tone="neutral" className="font-mono">
                Ref {stop.confirmationCode}
              </Badge>
            ) : null}
            <Badge tone="neutral" className="tabular-nums">
              {formatTravelCurrency(stop.estimatedCost, reservation.currency)}
            </Badge>
            <Button
              size="sm"
              variant="tertiary"
              className="min-h-9"
              startIcon={<TrashIcon aria-hidden="true" className="size-3.5" />}
              aria-label={`Remove ${stop.title}`}
              onClick={() => handleRemoveStop(stop)}
            >
              Remove
            </Button>
          </Inline>
        ),
      }
    })
  }

  function handleCopySummaryClick() {
    void copy(summary.summaryText)
    onCopySummary?.(summary.summaryText, summary)
    setLiveStatus('Travel itinerary summary copied to clipboard.')
  }

  function handleRemoveStop(stop: ItineraryStop) {
    setStops((prev) => prev.filter((item) => item.id !== stop.id))
    onRemoveStop?.(stop.id)
    setLiveStatus(`Removed ${stop.title} from Day ${stop.dayNumber}.`)
  }

  function handleAddStopSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedTitle = newTitle.trim()
    const trimmedLocation = newLocation.trim()

    if (!trimmedTitle || !trimmedLocation) {
      setFormError('Please provide both a stop title and a location.')
      return
    }

    const parsedCost = Number(newEstimatedCost)
    const created: ItineraryStop = {
      id: `stop-${Date.now()}-${stops.length + 1}`,
      dayNumber: Math.max(1, Number.parseInt(newDay, 10) || 1),
      category: newCategory,
      title: trimmedTitle,
      location: trimmedLocation,
      startTime: newStartTime.trim() || '12:00',
      confirmationCode: newConfirmationCode.trim()
        ? newConfirmationCode.trim().toUpperCase()
        : null,
      estimatedCost: Number.isFinite(parsedCost) && parsedCost >= 0 ? parsedCost : 0,
    }

    setStops((prev) => [...prev, created])
    onAddStop?.(created)
    setNewTitle('')
    setNewLocation('')
    setNewConfirmationCode('')
    setNewEstimatedCost('0')
    setFormError('')
    setIsAddingStop(false)
    setLiveStatus(`Added ${created.title} to Day ${created.dayNumber}.`)
  }

  const tabItems: TabItem[] = [
    {
      value: 'all',
      label: `All Days (${stops.length})`,
      content: (() => {
        const items = buildTimelineItems('all')
        if (items.length === 0) {
          return (
            <EmptyState
              compact
              icon={<CalendarIcon aria-hidden="true" className="size-5" />}
              title="No itinerary stops match this category"
              description="Switch the category filter above or add a new stop to your trip."
            />
          )
        }
        return (
          <Timeline items={items} variant="cards" ariaLabel="Complete travel itinerary timeline" />
        )
      })(),
    },
    ...dayNumbers.map((dayNumber) => {
      const items = buildTimelineItems(dayNumber)
      return {
        value: `day-${dayNumber}`,
        label: `Day ${dayNumber}`,
        content:
          items.length === 0 ? (
            <EmptyState
              compact
              icon={<CalendarIcon aria-hidden="true" className="size-5" />}
              title={`No stops for Day ${dayNumber} in this category`}
              description="Select All Categories or switch to another day tab."
            />
          ) : (
            <Timeline
              items={items}
              variant="cards"
              ariaLabel={`Day ${dayNumber} itinerary timeline`}
            />
          ),
      }
    }),
  ]

  return (
    <Region
      aria-labelledby={headingId}
      className={cn(
        'rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={6}>
        <header className="flex flex-col gap-4 border-b border-am-border pb-4 sm:flex-row sm:items-start sm:justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Badge tone="neutral" className="font-mono">
                PNR {summary.pnrCode || 'PENDING'}
              </Badge>
              <Badge tone={bookingMeta.tone}>{summary.statusLabel}</Badge>
            </Inline>
            <Heading level={2} id={headingId} variant="title-3">
              {title ?? summary.tripTitle}
            </Heading>
            <Text variant="body-small" color="muted">
              <Span className="font-medium text-am-foreground">{summary.passengerName}</Span>
              {' • '}
              {subtitle}
            </Text>
          </Stack>

          <Inline space={2}>
            <Button
              variant="secondary"
              size="sm"
              className="min-h-9"
              startIcon={
                copied ? (
                  <CheckIcon aria-hidden="true" className="size-4" />
                ) : (
                  <CopyIcon aria-hidden="true" className="size-4" />
                )
              }
              onClick={handleCopySummaryClick}
            >
              {copied ? 'Summary copied' : 'Copy itinerary summary'}
            </Button>
            {allowAddStop ? (
              <Button
                variant="primary"
                size="sm"
                className="min-h-9"
                aria-expanded={isAddingStop}
                startIcon={<PlusIcon aria-hidden="true" className="size-4" />}
                onClick={() => setIsAddingStop((prev) => !prev)}
              >
                {isAddingStop ? 'Close stop form' : 'Add stop'}
              </Button>
            ) : null}
          </Inline>
        </header>

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
          <DataCard
            title="Estimated Total"
            value={summary.formattedTotalCost}
            description={`${summary.stopCount} planned ${summary.stopCount === 1 ? 'stop' : 'stops'}`}
            icon={<DollarSignIcon className="size-4" />}
            headingLevel="h3"
            size="sm"
            optimizeOffscreen
          />
          <DataCard
            title="Flight Duration"
            value={summary.formattedFlightDuration}
            description={summary.routeSummary}
            icon={<PaperPlaneIcon className="size-4" />}
            headingLevel="h3"
            size="sm"
            optimizeOffscreen
          />
          <DataCard
            title="Traveler"
            value={summary.passengerName}
            badge={<Badge tone={bookingMeta.tone}>{summary.statusLabel}</Badge>}
            description={bookingMeta.description}
            icon={<UserIcon className="size-4" />}
            headingLevel="h3"
            size="sm"
            optimizeOffscreen
          />
          <DataCard
            title="Baggage Tier"
            value={baggageMeta.label}
            description={`Max ${baggageMeta.maxWeightKg} kg per bag`}
            icon={<BriefcaseIcon className="size-4" />}
            headingLevel="h3"
            size="sm"
            optimizeOffscreen
          />
        </Grid>

        {isAddingStop ? (
          <Card as="article" variant="filled" className="border border-am-border p-4 sm:p-5">
            <form onSubmit={handleAddStopSubmit} noValidate>
              <Stack space={4}>
                <Inline space={2} align="center">
                  <MapPinIcon aria-hidden="true" className="size-4 text-am-primary" />
                  <Heading level={3} variant="body" className="font-semibold">
                    Add Itinerary Stop
                  </Heading>
                </Inline>

                {formError ? (
                  <Alert tone="danger" title="Missing stop details">
                    {formError}
                  </Alert>
                ) : null}

                <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={3}>
                  <Input
                    label="Stop title"
                    placeholder="e.g. Midtown Hotel Check-in"
                    required
                    value={newTitle}
                    onChange={(event) => setNewTitle(event.target.value)}
                  />
                  <Input
                    label="Location"
                    placeholder="e.g. 5th Avenue, New York"
                    required
                    value={newLocation}
                    onChange={(event) => setNewLocation(event.target.value)}
                  />
                  <Select
                    label="Category"
                    options={categorySelectOptions}
                    value={newCategory}
                    onValueChange={(next) =>
                      setNewCategory((next as ItineraryStopCategory) ?? 'activity')
                    }
                  />
                  <Select
                    label="Trip day"
                    options={daySelectOptions}
                    value={newDay}
                    onValueChange={(next) => setNewDay(next ?? '1')}
                  />
                  <Input
                    label="Start time"
                    placeholder="14:00"
                    value={newStartTime}
                    onChange={(event) => setNewStartTime(event.target.value)}
                  />
                  <Input
                    label={`Estimated cost (${reservation.currency})`}
                    type="number"
                    min="0"
                    step="0.01"
                    value={newEstimatedCost}
                    onChange={(event) => setNewEstimatedCost(event.target.value)}
                  />
                </Grid>

                <Grid columns={{ mobile: 1, tablet: 2, desktop: 2 }} space={3}>
                  <Input
                    label="Confirmation code (optional)"
                    placeholder="e.g. HTL-9021"
                    value={newConfirmationCode}
                    onChange={(event) => setNewConfirmationCode(event.target.value)}
                  />
                </Grid>

                <Inline space={2}>
                  <Button type="submit" variant="primary" size="sm" className="min-h-9">
                    Save stop
                  </Button>
                  <Button
                    type="button"
                    variant="tertiary"
                    size="sm"
                    className="min-h-9"
                    onClick={() => {
                      setIsAddingStop(false)
                      setFormError('')
                    }}
                  >
                    Cancel
                  </Button>
                </Inline>
              </Stack>
            </form>
          </Card>
        ) : null}

        <div
          role="group"
          aria-label="Filter itinerary stops by category"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={categoryFilter === 'all'}
            onClick={() => setCategoryFilter('all')}
            className={cn(
              'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-am-full border px-3.5 py-1.5 text-xs font-semibold motion-safe:transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
              categoryFilter === 'all'
                ? 'border-am-primary bg-am-primary text-am-primary-fg'
                : 'border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted',
            )}
          >
            All categories
          </button>
          {STOP_CATEGORY_ORDER.map((categoryKey) => {
            const meta = itineraryStopCategoryMeta[categoryKey]
            const active = categoryFilter === categoryKey
            return (
              <button
                key={categoryKey}
                type="button"
                aria-pressed={active}
                onClick={() => setCategoryFilter(categoryKey)}
                className={cn(
                  'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-am-full border px-3.5 py-1.5 text-xs font-semibold motion-safe:transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                  active
                    ? 'border-am-primary bg-am-primary text-am-primary-fg'
                    : 'border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted',
                )}
              >
                {getStopCategoryIcon(categoryKey)}
                <span>{meta.label}</span>
              </button>
            )
          })}
        </div>

        <Tabs
          items={tabItems}
          label="Itinerary day schedule"
          value={selectedDayTab}
          onValueChange={setSelectedDayTab}
        />

        <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
          {liveStatus}
        </VisuallyHidden>
      </Stack>
    </Region>
  )
}

/**
 * Digital boarding pass check-in flow with interactive seat selection,
 * boarding group & baggage tier customization, and zero-CLS QR pass generation.
 */
export function BoardingPassCheckIn({
  reservation,
  initialSegmentIndex = 0,
  initialSeat = '14A',
  initialBoardingGroup = 'Group 2',
  quickSeats = DEFAULT_QUICK_SEATS,
  onCheckIn,
  onUpdateSeat,
  onBaggageChange,
  className,
}: BoardingPassCheckInProps) {
  const headingId = useId()
  const safeInitialIndex =
    initialSegmentIndex >= 0 && initialSegmentIndex < reservation.segments.length
      ? initialSegmentIndex
      : 0

  const [segmentIndex, setSegmentIndex] = useState(safeInitialIndex)
  const [seat, setSeat] = useState(initialSeat.toUpperCase())
  const [boardingGroup, setBoardingGroup] = useState(initialBoardingGroup)
  const [baggageTier, setBaggageTier] = useState<BaggageAllowanceTier>(reservation.baggageTier)
  const [bookingStatus, setBookingStatus] = useState<TravelBookingStatus>(reservation.bookingStatus)
  const [statusMessage, setStatusMessage] = useState('')

  const activeSegment = reservation.segments[segmentIndex] ?? reservation.segments[0]

  const segmentOptions = useMemo<SelectOption[]>(
    () =>
      reservation.segments.map((segment, index) => ({
        label: `${formatSegmentFlightCode(segment)} (${formatIataCode(segment.originIata)} -> ${formatIataCode(segment.destinationIata)})`,
        value: String(index),
      })),
    [reservation.segments],
  )

  const rawPayload = useMemo(() => {
    if (!activeSegment) return ''
    return buildBoardingPassPayload({
      pnrCode: reservation.pnrCode,
      passengerName: reservation.passengerName,
      segment: activeSegment,
      seat: seat || 'TBD',
      boardingGroup,
    })
  }, [reservation.pnrCode, reservation.passengerName, activeSegment, seat, boardingGroup])

  const parsedPayload = useMemo<BoardingPassPayload | null>(() => {
    if (!rawPayload) return null
    return JSON.parse(rawPayload) as BoardingPassPayload
  }, [rawPayload])

  const bookingMeta = travelBookingStatusMeta[bookingStatus]
  const baggageMeta = baggageAllowanceMeta[baggageTier]
  const cabinMeta = activeSegment ? flightCabinClassMeta[activeSegment.cabinClass] : null
  const isCancelled = bookingStatus === 'cancelled' || activeSegment?.status === 'cancelled'

  function handleSeatUpdate(nextSeat: string) {
    const normalized = nextSeat
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 4)
    setSeat(normalized)
    onUpdateSeat?.(normalized, boardingGroup)
  }

  function handleGroupUpdate(nextGroup: string | null) {
    const resolved = nextGroup ?? 'Group 2'
    setBoardingGroup(resolved)
    onUpdateSeat?.(seat, resolved)
  }

  function handleBaggageUpdate(nextTier: string | null) {
    const resolved = (nextTier as BaggageAllowanceTier) ?? reservation.baggageTier
    setBaggageTier(resolved)
    onBaggageChange?.(resolved)
  }

  function handleCompleteCheckIn() {
    if (!parsedPayload || isCancelled) return
    setBookingStatus('checked-in')
    onCheckIn?.(parsedPayload, rawPayload)
    setStatusMessage(
      `Check-in confirmed for ${parsedPayload.flightNumber}, seat ${parsedPayload.seat}, ${parsedPayload.boardingGroup}.`,
    )
  }

  if (!activeSegment || !parsedPayload || !cabinMeta) {
    return (
      <Region aria-labelledby={headingId} className={className}>
        <Heading level={2} id={headingId} variant="title-3" className="mb-3">
          Digital Boarding Pass & Check-In
        </Heading>
        <EmptyState
          icon={<TicketIcon aria-hidden="true" className="size-6" />}
          title="No flight segments available for check-in"
          description="Add a flight segment to this reservation before issuing a mobile boarding pass."
        />
      </Region>
    )
  }

  return (
    <Region
      aria-labelledby={headingId}
      className={cn(
        'rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={6}>
        <header className="flex flex-col gap-3 border-b border-am-border pb-4 sm:flex-row sm:items-start sm:justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <QrCodeIcon aria-hidden="true" className="size-5 text-am-primary" />
              <Heading level={2} id={headingId} variant="title-3">
                Digital Boarding Pass & Check-In
              </Heading>
            </Inline>
            <Text variant="body-small" color="muted">
              Select your seat, confirm baggage allowance, and generate your airport QR pass.
            </Text>
          </Stack>
          <Inline space={2}>
            <Badge tone="neutral" className="font-mono">
              PNR {parsedPayload.pnrCode || 'PENDING'}
            </Badge>
            <Badge tone={bookingMeta.tone}>{bookingMeta.label}</Badge>
          </Inline>
        </header>

        {isCancelled ? (
          <Alert tone="danger" title="Check-in unavailable">
            This reservation or selected flight segment is cancelled. Please contact support for
            rebooking.
          </Alert>
        ) : null}

        <Grid columns={{ mobile: 1, tablet: 1, desktop: 12 }} space={6}>
          <Card as="article" variant="outlined" className="lg:col-span-7">
            <Card.Header>
              <Card.Title as="h3">Check-In & Seat Preferences</Card.Title>
              <Card.Description>
                Changes update the encrypted boarding pass payload in real time.
              </Card.Description>
            </Card.Header>

            <Card.Content>
              <Stack space={5}>
                {segmentOptions.length > 1 ? (
                  <Select
                    label="Flight leg"
                    options={segmentOptions}
                    value={String(segmentIndex)}
                    onValueChange={(next) => setSegmentIndex(Number(next ?? 0))}
                  />
                ) : null}

                <Stack space={2}>
                  <Text variant="body-small" className="font-medium text-am-foreground">
                    Quick seat selection
                  </Text>
                  <div
                    role="group"
                    aria-label="Quick seat selection"
                    className="flex flex-wrap gap-2"
                  >
                    {quickSeats.map((seatOption) => {
                      const active = seat === seatOption
                      return (
                        <button
                          key={seatOption}
                          type="button"
                          aria-pressed={active}
                          disabled={isCancelled}
                          onClick={() => handleSeatUpdate(seatOption)}
                          className={cn(
                            'inline-flex min-h-9 min-w-12 cursor-pointer items-center justify-center rounded-am-md border px-3 py-1.5 font-mono text-xs font-semibold tabular-nums motion-safe:transition-colors',
                            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                            'disabled:cursor-not-allowed disabled:opacity-50',
                            active
                              ? 'border-am-primary bg-am-primary text-am-primary-fg'
                              : 'border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted',
                          )}
                        >
                          {seatOption}
                        </button>
                      )
                    })}
                  </div>
                </Stack>

                <Grid columns={{ mobile: 1, tablet: 2, desktop: 2 }} space={4}>
                  <Input
                    label="Seat assignment"
                    placeholder="e.g. 14A"
                    value={seat}
                    maxLength={4}
                    disabled={isCancelled}
                    onChange={(event) => handleSeatUpdate(event.target.value)}
                  />
                  <Select
                    label="Boarding group"
                    options={BOARDING_GROUP_OPTIONS}
                    value={boardingGroup}
                    disabled={isCancelled}
                    onValueChange={handleGroupUpdate}
                  />
                </Grid>

                <Select
                  label="Baggage allowance"
                  options={BAGGAGE_OPTIONS}
                  value={baggageTier}
                  disabled={isCancelled}
                  onValueChange={handleBaggageUpdate}
                />

                <KeyValueList
                  divided
                  className="rounded-am-md border border-am-border bg-am-surface-muted/40 px-4 py-1"
                >
                  <KeyValuePair label="Passenger" value={parsedPayload.passengerName} />
                  <KeyValuePair
                    label="Cabin Class"
                    value={
                      <Badge tone={cabinMeta.tone}>
                        {parsedPayload.cabinLabel} ({cabinMeta.shortCode})
                      </Badge>
                    }
                  />
                  <KeyValuePair
                    label="Terminal & Gate"
                    value={`Terminal ${parsedPayload.terminal} • Gate ${parsedPayload.gate}`}
                    monospace
                  />
                  <KeyValuePair
                    label="Included Baggage"
                    value={`${baggageMeta.label} (${baggageMeta.maxWeightKg} kg)`}
                  />
                </KeyValueList>
              </Stack>
            </Card.Content>

            <Card.Footer className="justify-between">
              <Text variant="caption" color="muted">
                {bookingStatus === 'checked-in'
                  ? 'Boarding pass active and locked for gate scan.'
                  : 'Complete check-in to lock your seat assignment.'}
              </Text>
              <Button
                variant="primary"
                className="min-h-10"
                disabled={isCancelled}
                startIcon={<CheckCircleIcon aria-hidden="true" className="size-4" />}
                onClick={handleCompleteCheckIn}
              >
                {bookingStatus === 'checked-in' ? 'Update Boarding Pass' : 'Complete Check-In'}
              </Button>
            </Card.Footer>
          </Card>

          <div className="lg:col-span-5">
            <QrDisplay
              title={`${parsedPayload.flightNumber} Boarding Pass`}
              description={`${parsedPayload.route} • Seat ${parsedPayload.seat || 'TBD'} • ${parsedPayload.boardingGroup}`}
              value={rawPayload}
              size={168}
              status={isCancelled ? 'expired' : 'active'}
              expiredLabel="Pass voided"
              valueLabel="Boarding pass JSON payload"
              copyLabel="Copy pass payload"
              copiedLabel="Payload copied"
              headingLevel="h3"
            />
          </div>
        </Grid>

        <div role="status" aria-live="polite" aria-atomic="true">
          {statusMessage ? (
            <Alert tone="success" title="Check-in confirmed">
              {statusMessage}
            </Alert>
          ) : null}
        </div>
      </Stack>
    </Region>
  )
}
