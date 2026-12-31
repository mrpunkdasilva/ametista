import { useId, useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { DataCard } from '../../components/data-card/data-card'
import { DatePicker } from '../../components/date-picker/date-picker'
import { Divider } from '../../components/divider/divider'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  BuildingIcon,
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  CoffeeCupIcon,
  CopyIcon,
  KeyRoundIcon,
  LayersIcon,
  MapPinIcon,
  MinusIcon,
  MonitorIcon,
  PlusIcon,
  QrCodeIcon,
  ReceiptIcon,
  RotateCcwIcon,
  SearchIcon,
  SparklesIcon,
  UsersIcon,
  WhatsAppIcon,
  WifiIcon,
  XCircleIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { QrDisplay } from '../../components/qr-display/qr-display'
import { Select, type SelectOption } from '../../components/select/select'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import {
  bookingCheckInStatusMeta,
  buildCoworkingAccessPayload,
  buildCoworkingBookingSummary,
  buildCoworkingWhatsAppUrl,
  calculateCoworkingTotal,
  deskAvailabilityMeta,
  formatCoworkingCurrency,
  formatWorkspaceUnitCode,
  membershipPlanMeta,
  normalizeBookingReference,
  workspaceCategoryMeta,
  type BookingCheckInStatus,
  type CoworkingAddOn,
  type CoworkingBookingSummary,
  type DeskAvailabilityStatus,
  type MembershipPlanBilling,
  type WorkspaceCategory,
} from '../../domains/coworking/coworking.domain'
import { useClipboard } from '../../hooks'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'

export interface CoworkingSpaceUnit {
  id: string
  name: string
  category: WorkspaceCategory
  status: DeskAvailabilityStatus
  floor: number | string
  zone: string
  seatNumber: number | string
  capacity: number
  hourlyRate: number
  dailyPassRate: number
  monthlyRate: number
  amenities: readonly string[]
  highlightNote?: string
}

export interface WorkspaceDirectorySectionProps {
  spaces: readonly CoworkingSpaceUnit[]
  selectedSpaceId?: string
  onSelectSpace?: (space: CoworkingSpaceUnit) => void
  defaultCategory?: 'all' | WorkspaceCategory
  defaultStatusFilter?: 'all' | DeskAvailabilityStatus
  title?: string
  subtitle?: string
  className?: string
}

export interface CoworkingBookingDeskSectionProps {
  spaces: readonly CoworkingSpaceUnit[]
  selectedSpaceId?: string
  onSelectedSpaceChange?: (spaceId: string) => void
  availableAddOns?: readonly CoworkingAddOn[]
  defaultBillingCycle?: MembershipPlanBilling
  defaultBookingDate?: string
  defaultDurationHours?: number
  defaultMemberName?: string
  defaultBookingCode?: string
  whatsappPhone?: string
  title?: string
  subtitle?: string
  onConfirmBooking?: (summary: CoworkingBookingSummary, accessPayload: string) => void
  className?: string
}

export interface CoworkingCheckInRecord {
  id: string
  bookingCode: string
  spaceName: string
  unitCode: string
  category: WorkspaceCategory
  billingCycle: MembershipPlanBilling
  memberName: string
  memberEmail: string
  bookingDate: string
  timeWindow: string
  durationHours: number
  totalAmount: number
  status: BookingCheckInStatus
  checkedInAt?: string
}

export interface MemberCheckInOpsSectionProps {
  bookings: readonly CoworkingCheckInRecord[]
  timelineEvents?: readonly TimelineItem[]
  onStatusChange?: (
    bookingId: string,
    nextStatus: BookingCheckInStatus,
    booking: CoworkingCheckInRecord,
  ) => void
  title?: string
  subtitle?: string
  className?: string
}

const CATEGORY_ORDER: readonly WorkspaceCategory[] = [
  'hot-desk',
  'dedicated-desk',
  'private-office',
  'meeting-room',
  'event-lounge',
]

const BILLING_ORDER: readonly MembershipPlanBilling[] = [
  'hourly',
  'daily-pass',
  'monthly',
  'team-enterprise',
]

const STATUS_OPTIONS: readonly SelectOption[] = [
  { label: 'All availability states', value: 'all' },
  { label: deskAvailabilityMeta.available.label, value: 'available' },
  { label: deskAvailabilityMeta.reserved.label, value: 'reserved' },
  { label: deskAvailabilityMeta.occupied.label, value: 'occupied' },
  { label: deskAvailabilityMeta.maintenance.label, value: 'maintenance' },
]

const DURATION_PRESETS = [2, 4, 8, 12] as const

const DEFAULT_ADD_ONS: readonly CoworkingAddOn[] = [
  { id: 'addon-monitor', name: '4K Dual Monitor Kit', unitPrice: 45, quantity: 1 },
  { id: 'addon-coffee', name: 'Artisan Coffee & Tea Service', unitPrice: 35, quantity: 1 },
  { id: 'addon-locker', name: 'Smart Biometric Locker', unitPrice: 20, quantity: 1 },
  { id: 'addon-guest', name: 'Visitor Day Pass', unitPrice: 65, quantity: 1 },
]

function resolveUnitBaseRate(
  space: CoworkingSpaceUnit,
  billingCycle: MembershipPlanBilling,
): { rate: number; unitLabel: string } {
  switch (billingCycle) {
    case 'hourly':
      return { rate: space.hourlyRate, unitLabel: 'hour' }
    case 'daily-pass':
      return { rate: space.dailyPassRate, unitLabel: 'day' }
    case 'monthly':
      return { rate: space.monthlyRate, unitLabel: 'month' }
    case 'team-enterprise':
      return { rate: Math.round(space.monthlyRate * 0.85), unitLabel: 'seat/month' }
  }
}

function getDurationUnitMultiplier(
  billingCycle: MembershipPlanBilling,
  durationHours: number,
): number {
  if (billingCycle === 'hourly') return Math.max(1, durationHours)
  return 1
}

function getAmenityIcon(amenity: string) {
  const normalized = amenity.toLowerCase()
  if (normalized.includes('wi-fi') || normalized.includes('fiber')) {
    return <WifiIcon aria-hidden="true" className="size-3.5 shrink-0 text-am-primary" />
  }
  if (normalized.includes('monitor') || normalized.includes('display')) {
    return <MonitorIcon aria-hidden="true" className="size-3.5 shrink-0 text-am-primary" />
  }
  if (normalized.includes('coffee') || normalized.includes('pantry')) {
    return <CoffeeCupIcon aria-hidden="true" className="size-3.5 shrink-0 text-am-primary" />
  }
  return <SparklesIcon aria-hidden="true" className="size-3.5 shrink-0 text-am-primary" />
}

/**
 * Interactive coworking directory with KPI summary cards, category tabs,
 * availability filtering, standardized unit codes, and one-click space selection.
 */
export function WorkspaceDirectorySection({
  spaces,
  selectedSpaceId: controlledSelectedId,
  onSelectSpace,
  defaultCategory = 'all',
  defaultStatusFilter = 'all',
  title = 'Coworking Spaces, Rooms & Desks',
  subtitle = 'Filter workstations, acoustic suites, and meeting rooms by category, floor, or live availability.',
  className,
}: WorkspaceDirectorySectionProps) {
  const headingId = useId()
  const [activeCategory, setActiveCategory] = useState<'all' | WorkspaceCategory>(defaultCategory)
  const [statusFilter, setStatusFilter] = useState<'all' | DeskAvailabilityStatus>(
    defaultStatusFilter,
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [internalSelectedId, setInternalSelectedId] = useState<string | undefined>(() => {
    const firstBookable = spaces.find((item) => deskAvailabilityMeta[item.status].bookable)
    return firstBookable?.id ?? spaces[0]?.id
  })

  const selectedId = controlledSelectedId ?? internalSelectedId

  const metrics = useMemo(() => {
    let availableCount = 0
    let bookableRooms = 0
    let totalSeats = 0

    for (const item of spaces) {
      if (deskAvailabilityMeta[item.status].bookable) {
        availableCount += 1
        if (item.category === 'meeting-room' || item.category === 'event-lounge') {
          bookableRooms += 1
        }
      }
      totalSeats += item.capacity
    }

    const occupancyPct =
      spaces.length > 0 ? Math.round(((spaces.length - availableCount) / spaces.length) * 100) : 0

    return {
      totalUnits: spaces.length,
      availableCount,
      bookableRooms,
      totalSeats,
      occupancyPct,
    }
  }, [spaces])

  const filteredBySearchAndStatus = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return spaces.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false
      if (!query) return true

      const unitCode = formatWorkspaceUnitCode(item.floor, item.zone, item.seatNumber).toLowerCase()
      const categoryLabel = workspaceCategoryMeta[item.category].label.toLowerCase()

      return (
        item.name.toLowerCase().includes(query) ||
        item.zone.toLowerCase().includes(query) ||
        unitCode.includes(query) ||
        categoryLabel.includes(query)
      )
    })
  }, [spaces, searchQuery, statusFilter])

  const categoryCounts = useMemo(() => {
    const counts: Record<'all' | WorkspaceCategory, number> = {
      all: filteredBySearchAndStatus.length,
      'hot-desk': 0,
      'dedicated-desk': 0,
      'private-office': 0,
      'meeting-room': 0,
      'event-lounge': 0,
    }

    for (const item of filteredBySearchAndStatus) {
      counts[item.category] += 1
    }

    return counts
  }, [filteredBySearchAndStatus])

  const handleSelectSpace = (space: CoworkingSpaceUnit) => {
    setInternalSelectedId(space.id)
    onSelectSpace?.(space)
  }

  const handleResetFilters = () => {
    setActiveCategory('all')
    setStatusFilter('all')
    setSearchQuery('')
  }

  const renderSpaceGrid = (categoryKey: 'all' | WorkspaceCategory) => {
    const items =
      categoryKey === 'all'
        ? filteredBySearchAndStatus
        : filteredBySearchAndStatus.filter((item) => item.category === categoryKey)

    if (items.length === 0) {
      return (
        <EmptyState
          icon={<BuildingIcon aria-hidden="true" className="size-6" />}
          title="No workspaces match these filters"
          description="Try clearing the search query or switching the availability filter to view all units."
          action={
            <Button variant="secondary" size="sm" className="min-h-9" onClick={handleResetFilters}>
              Clear Filters
            </Button>
          }
        />
      )
    }

    return (
      <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
        {items.map((space) => {
          const categoryInfo = workspaceCategoryMeta[space.category]
          const availabilityInfo = deskAvailabilityMeta[space.status]
          const unitCode = formatWorkspaceUnitCode(space.floor, space.zone, space.seatNumber)
          const isSelected = selectedId === space.id
          const isBookable = availabilityInfo.bookable

          return (
            <Card
              key={space.id}
              as="article"
              variant={isSelected ? 'interactive' : 'elevated'}
              className={cn(
                'justify-between motion-safe:transition-[border-color,box-shadow]',
                isSelected && 'border-am-primary ring-2 ring-am-primary/20',
              )}
            >
              <Card.Header className="gap-2.5">
                <Inline space={2} align="center" className="justify-between">
                  <Card.Eyebrow className="font-mono">{unitCode}</Card.Eyebrow>
                  <Badge tone={availabilityInfo.tone}>{availabilityInfo.label}</Badge>
                </Inline>

                <Stack space={1}>
                  <Card.Title as="h3">{space.name}</Card.Title>
                  <Card.Description>{categoryInfo.description}</Card.Description>
                </Stack>

                <Inline space={2} className="flex-wrap pt-1">
                  <Badge tone={categoryInfo.tone}>{categoryInfo.label}</Badge>
                  {space.highlightNote ? (
                    <Badge tone="neutral" appearance="outline">
                      {space.highlightNote}
                    </Badge>
                  ) : null}
                </Inline>
              </Card.Header>

              <Card.Content className="space-y-3">
                <Inline space={4} className="flex-wrap text-xs text-am-muted">
                  <Inline space={1.5} align="center">
                    <MapPinIcon aria-hidden="true" className="size-3.5 text-am-primary" />
                    <Span>
                      Floor {space.floor} · {space.zone}
                    </Span>
                  </Inline>
                  <Inline space={1.5} align="center">
                    <UsersIcon aria-hidden="true" className="size-3.5 text-am-primary" />
                    <Span>
                      Up to {space.capacity} {space.capacity === 1 ? 'person' : 'people'}
                    </Span>
                  </Inline>
                </Inline>

                {space.amenities.length > 0 ? (
                  <ul className="flex flex-wrap gap-1.5" aria-label={`Amenities for ${space.name}`}>
                    {space.amenities.map((amenity) => (
                      <li
                        key={amenity}
                        className="inline-flex items-center gap-1 rounded-am-sm bg-am-surface-muted px-2 py-1 text-xs text-am-foreground"
                      >
                        {getAmenityIcon(amenity)}
                        <span>{amenity}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <Box className="rounded-am-md border border-am-border bg-am-surface-muted/50 p-3">
                  <Inline space={3} align="baseline" className="justify-between">
                    <Stack space={0}>
                      <Text variant="caption" color="muted">
                        Hourly rate
                      </Text>
                      <Text variant="body" className="font-bold tabular-nums">
                        {formatCoworkingCurrency(space.hourlyRate)}
                      </Text>
                    </Stack>
                    <Stack space={0} className="text-right">
                      <Text variant="caption" color="muted">
                        Day pass
                      </Text>
                      <Text variant="body-small" className="font-semibold tabular-nums">
                        {formatCoworkingCurrency(space.dailyPassRate)}
                      </Text>
                    </Stack>
                  </Inline>
                </Box>
              </Card.Content>

              <Card.Footer className="justify-between">
                <Text variant="caption" color="muted" className="tabular-nums">
                  Monthly from {formatCoworkingCurrency(space.monthlyRate)}
                </Text>
                <Button
                  type="button"
                  variant={isSelected ? 'primary' : 'secondary'}
                  size="sm"
                  className="min-h-9"
                  disabled={!isBookable}
                  aria-pressed={isBookable ? isSelected : undefined}
                  aria-label={
                    isBookable
                      ? `${isSelected ? 'Selected' : 'Select Space'}: ${space.name}`
                      : `${space.name} is ${availabilityInfo.label}`
                  }
                  startIcon={
                    isSelected ? <CheckIcon aria-hidden="true" className="size-4" /> : undefined
                  }
                  onClick={() => handleSelectSpace(space)}
                >
                  {!isBookable ? availabilityInfo.label : isSelected ? 'Selected' : 'Select Space'}
                </Button>
              </Card.Footer>
            </Card>
          )
        })}
      </Grid>
    )
  }

  const tabItems: TabItem[] = [
    {
      value: 'all',
      label: `All Spaces (${categoryCounts.all})`,
      content: renderSpaceGrid('all'),
    },
    ...CATEGORY_ORDER.map((category) => ({
      value: category,
      label: `${workspaceCategoryMeta[category].label} (${categoryCounts[category]})`,
      content: renderSpaceGrid(category),
    })),
  ]

  const visibleCount = categoryCounts[activeCategory]

  return (
    <Region aria-labelledby={headingId} className={cn('w-full', className)}>
      <Stack space={6}>
        <header className="flex flex-col gap-2">
          <Inline space={2} align="center">
            <Badge tone="primary">Workspace Directory</Badge>
          </Inline>
          <Heading id={headingId} level={2}>
            {title}
          </Heading>
          <Text color="muted">{subtitle}</Text>
        </header>

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
          <DataCard
            title="Total Spaces"
            value={metrics.totalUnits}
            description={`${metrics.totalSeats} total seats`}
            icon={<BuildingIcon aria-hidden="true" className="size-4" />}
            optimizeOffscreen
          />
          <DataCard
            title="Available Now"
            value={metrics.availableCount}
            delta={{
              value: `${100 - metrics.occupancyPct}% free`,
              direction: metrics.availableCount > 0 ? 'up' : 'neutral',
              sentiment: metrics.availableCount > 0 ? 'positive' : 'neutral',
            }}
            description="Ready for instant pass"
            icon={<CheckCircleIcon aria-hidden="true" className="size-4" />}
            optimizeOffscreen
          />
          <DataCard
            title="Bookable Rooms"
            value={metrics.bookableRooms}
            description="Meeting & event venues"
            icon={<LayersIcon aria-hidden="true" className="size-4" />}
            optimizeOffscreen
          />
          <DataCard
            title="Live Occupancy"
            value={`${metrics.occupancyPct}%`}
            description="Across active zones"
            icon={<UsersIcon aria-hidden="true" className="size-4" />}
            optimizeOffscreen
          />
        </Grid>

        <Card as="div" variant="outlined">
          <Card.Content className="pt-4 sm:pt-5">
            <Stack space={4}>
              <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                <Input
                  label="Search workspaces"
                  placeholder="Search by space name, floor, zone, or FL02-TECH-004..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  prefix={<SearchIcon aria-hidden="true" className="size-4" />}
                />
                <Select
                  label="Availability status"
                  options={STATUS_OPTIONS}
                  value={statusFilter}
                  onValueChange={(next) =>
                    setStatusFilter((next as 'all' | DeskAvailabilityStatus) ?? 'all')
                  }
                />
              </Grid>

              <Inline space={3} align="center" className="justify-between">
                <p role="status" aria-live="polite" className="text-sm text-am-muted">
                  Showing <span className="font-semibold text-am-foreground">{visibleCount}</span>{' '}
                  of <span className="font-semibold text-am-foreground">{spaces.length}</span>{' '}
                  workspaces
                </p>
                {(searchQuery || statusFilter !== 'all' || activeCategory !== 'all') && (
                  <Button
                    type="button"
                    variant="tertiary"
                    size="sm"
                    className="min-h-9"
                    startIcon={<RotateCcwIcon aria-hidden="true" className="size-3.5" />}
                    onClick={handleResetFilters}
                  >
                    Reset filters
                  </Button>
                )}
              </Inline>

              <Tabs
                label="Filter coworking spaces by category"
                value={activeCategory}
                onValueChange={(next) => setActiveCategory(next as 'all' | WorkspaceCategory)}
                items={tabItems}
              />
            </Stack>
          </Card.Content>
        </Card>
      </Stack>
    </Region>
  )
}

/**
 * Interactive reservation builder and digital QR access pass generator
 * with live BRL pricing, duration controls, add-ons, and reversible confirmation.
 */
export function CoworkingBookingDeskSection({
  spaces,
  selectedSpaceId: controlledSpaceId,
  onSelectedSpaceChange,
  availableAddOns = DEFAULT_ADD_ONS,
  defaultBillingCycle = 'hourly',
  defaultBookingDate = '2026-12-22',
  defaultDurationHours = 4,
  defaultMemberName = 'Camila Ribeiro',
  defaultBookingCode = 'cw2048',
  whatsappPhone = '5511999990000',
  title = 'Instant Booking & Digital Access Pass',
  subtitle = 'Configure plan tier, duration, and workstation add-ons to generate a scannable QR entry pass.',
  onConfirmBooking,
  className,
}: CoworkingBookingDeskSectionProps) {
  const headingId = useId()
  const bookableSpaces = useMemo(
    () => spaces.filter((item) => deskAvailabilityMeta[item.status].bookable),
    [spaces],
  )
  const selectableSpaces = bookableSpaces.length > 0 ? bookableSpaces : spaces

  const [internalSpaceId, setInternalSpaceId] = useState<string>(
    () => controlledSpaceId ?? selectableSpaces[0]?.id ?? '',
  )
  const activeSpaceId = controlledSpaceId ?? internalSpaceId
  const activeSpace = useMemo(
    () => spaces.find((item) => item.id === activeSpaceId) ?? selectableSpaces[0],
    [spaces, selectableSpaces, activeSpaceId],
  )

  const [billingCycle, setBillingCycle] = useState<MembershipPlanBilling>(defaultBillingCycle)
  const [bookingDate, setBookingDate] = useState<string | undefined>(defaultBookingDate)
  const [durationHours, setDurationHours] = useState<number>(defaultDurationHours)
  const [memberName, setMemberName] = useState<string>(defaultMemberName)
  const [bookingCodeInput, setBookingCodeInput] = useState<string>(defaultBookingCode)
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([])
  const [formError, setFormError] = useState<string | null>(null)
  const [confirmedResult, setConfirmedResult] = useState<{
    summary: CoworkingBookingSummary
    accessPayload: string
    summaryText: string
  } | null>(null)

  const { copied: copiedSummary, copy: copySummary } = useClipboard({ resetAfterMs: 2000 })

  const spaceOptions: SelectOption[] = useMemo(
    () =>
      selectableSpaces.map((item) => ({
        label: `${item.name} (${formatWorkspaceUnitCode(item.floor, item.zone, item.seatNumber)})`,
        value: item.id,
      })),
    [selectableSpaces],
  )

  const billingOptions: SelectOption[] = useMemo(
    () =>
      BILLING_ORDER.map((plan) => ({
        label: membershipPlanMeta[plan].label,
        value: plan,
      })),
    [],
  )

  const selectedAddOns = useMemo(
    () => availableAddOns.filter((addon) => selectedAddOnIds.includes(addon.id)),
    [availableAddOns, selectedAddOnIds],
  )

  const unitCode = activeSpace
    ? formatWorkspaceUnitCode(activeSpace.floor, activeSpace.zone, activeSpace.seatNumber)
    : 'FL00-GEN-001'

  const { rate: baseRate, unitLabel } = activeSpace
    ? resolveUnitBaseRate(activeSpace, billingCycle)
    : { rate: 0, unitLabel: 'hour' }

  const durationMultiplier = getDurationUnitMultiplier(billingCycle, durationHours)
  const estimatedTotal = useMemo(
    () => calculateCoworkingTotal(baseRate, durationMultiplier, selectedAddOns),
    [baseRate, durationMultiplier, selectedAddOns],
  )

  const normalizedCode = normalizeBookingReference(bookingCodeInput)

  const handleSpaceChange = (nextId: string | null) => {
    if (!nextId) return
    setInternalSpaceId(nextId)
    setConfirmedResult(null)
    onSelectedSpaceChange?.(nextId)
  }

  const handleToggleAddOn = (addonId: string) => {
    setConfirmedResult(null)
    setSelectedAddOnIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId],
    )
  }

  const handleDurationChange = (nextHours: number) => {
    setConfirmedResult(null)
    setDurationHours(Math.min(24, Math.max(1, nextHours)))
  }

  const handleConfirm = (event: React.FormEvent) => {
    event.preventDefault()

    if (!activeSpace) {
      setFormError('Select a workspace unit before generating your pass.')
      return
    }
    if (!memberName.trim()) {
      setFormError('Enter the member full name for the building access pass.')
      return
    }
    if (!bookingDate) {
      setFormError('Choose a reservation date before confirming.')
      return
    }

    setFormError(null)

    const summary: CoworkingBookingSummary = {
      bookingCode: normalizedCode,
      spaceName: activeSpace.name,
      unitCode,
      category: activeSpace.category,
      billingCycle,
      memberName: memberName.trim(),
      bookingDate,
      durationHours: billingCycle === 'hourly' ? durationHours : 8,
      baseRate,
      addOns: selectedAddOns,
      totalAmount: estimatedTotal,
    }

    const accessPayload = buildCoworkingAccessPayload({
      bookingCode: normalizedCode,
      spaceName: activeSpace.name,
      unitCode,
      category: activeSpace.category,
      memberName: memberName.trim(),
      bookingDate,
      accessTier: billingCycle,
    })

    const summaryText = buildCoworkingBookingSummary(summary)

    setConfirmedResult({ summary, accessPayload, summaryText })
    onConfirmBooking?.(summary, accessPayload)
  }

  const liveSummaryText = buildCoworkingBookingSummary({
    bookingCode: normalizedCode,
    spaceName: activeSpace?.name ?? 'Workspace',
    unitCode,
    category: activeSpace?.category ?? 'hot-desk',
    billingCycle,
    memberName: memberName.trim() || 'Guest Member',
    bookingDate: bookingDate ?? 'TBD',
    durationHours: billingCycle === 'hourly' ? durationHours : 8,
    addOns: selectedAddOns,
    totalAmount: estimatedTotal,
  })

  const whatsappUrl = buildCoworkingWhatsAppUrl(
    whatsappPhone,
    `Hi! I would like to confirm coworking booking:\n${confirmedResult?.summaryText ?? liveSummaryText}`,
  )

  return (
    <Region aria-labelledby={headingId} className={cn('w-full', className)}>
      <Stack space={6}>
        <header className="flex flex-col gap-2">
          <Inline space={2} align="center">
            <Badge tone="success">Instant Access Pass</Badge>
          </Inline>
          <Heading id={headingId} level={2}>
            {title}
          </Heading>
          <Text color="muted">{subtitle}</Text>
        </header>

        <Grid columns={{ mobile: 1, desktop: 12 }} space={6}>
          <Box className="lg:col-span-7">
            <Card as="article" variant="elevated">
              <form onSubmit={handleConfirm} noValidate>
                <Card.Header>
                  <Card.Title as="h3">Configure Reservation</Card.Title>
                  <Card.Description>
                    Pre-configured with recommended defaults so you can book in under 30 seconds.
                  </Card.Description>
                </Card.Header>

                <Card.Content className="space-y-5">
                  {formError ? (
                    <Alert tone="danger" title="Missing booking details">
                      {formError}
                    </Alert>
                  ) : null}

                  <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                    <Select
                      label="Workspace unit"
                      options={spaceOptions}
                      value={activeSpace?.id ?? null}
                      onValueChange={handleSpaceChange}
                      required
                    />

                    <Select
                      label="Membership & billing tier"
                      options={billingOptions}
                      value={billingCycle}
                      hint={membershipPlanMeta[billingCycle].billingHint}
                      onValueChange={(next) => {
                        if (!next) return
                        setConfirmedResult(null)
                        setBillingCycle(next as MembershipPlanBilling)
                      }}
                      required
                    />
                  </Grid>

                  <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                    <Input
                      label="Member full name"
                      placeholder="e.g. Camila Ribeiro"
                      value={memberName}
                      onChange={(event) => {
                        setConfirmedResult(null)
                        setMemberName(event.target.value)
                      }}
                      required
                    />

                    <Input
                      label="Booking reference"
                      placeholder="CW-2048"
                      hint={`Normalized ID: ${normalizedCode}`}
                      value={bookingCodeInput}
                      onChange={(event) => {
                        setConfirmedResult(null)
                        setBookingCodeInput(event.target.value)
                      }}
                    />
                  </Grid>

                  <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                    <DatePicker
                      label="Reservation date"
                      locale="en-US"
                      placeholder="Select booking date"
                      value={bookingDate}
                      onChange={(next) => {
                        setConfirmedResult(null)
                        setBookingDate(next)
                      }}
                      required
                    />

                    <Stack space={2}>
                      <Text variant="body-small" className="font-medium">
                        {billingCycle === 'hourly'
                          ? 'Duration (hours)'
                          : 'Access window (standard day)'}
                      </Text>

                      {billingCycle === 'hourly' ? (
                        <Stack space={2}>
                          <Inline space={2} className="flex-wrap">
                            {DURATION_PRESETS.map((preset) => (
                              <Button
                                key={preset}
                                type="button"
                                size="sm"
                                className="min-h-9"
                                variant={durationHours === preset ? 'primary' : 'tertiary'}
                                aria-pressed={durationHours === preset}
                                onClick={() => handleDurationChange(preset)}
                              >
                                {preset}h
                              </Button>
                            ))}
                            <Inline space={1} align="center">
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                className="min-h-9 min-w-9 px-2"
                                aria-label="Decrease booking hours"
                                disabled={durationHours <= 1}
                                onClick={() => handleDurationChange(durationHours - 1)}
                              >
                                <MinusIcon aria-hidden="true" className="size-4" />
                              </Button>
                              <Span className="min-w-10 text-center text-sm font-semibold tabular-nums">
                                {durationHours}h
                              </Span>
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                className="min-h-9 min-w-9 px-2"
                                aria-label="Increase booking hours"
                                disabled={durationHours >= 24}
                                onClick={() => handleDurationChange(durationHours + 1)}
                              >
                                <PlusIcon aria-hidden="true" className="size-4" />
                              </Button>
                            </Inline>
                          </Inline>
                        </Stack>
                      ) : (
                        <Box className="flex min-h-10 items-center rounded-am-md border border-am-border bg-am-surface-muted/50 px-3 text-sm text-am-muted">
                          <ClockIcon aria-hidden="true" className="mr-2 size-4 text-am-primary" />
                          <span>Full building access (08:00 - 20:00)</span>
                        </Box>
                      )}
                    </Stack>
                  </Grid>

                  <Divider label="Optional workstation add-ons" />

                  <fieldset className="space-y-2.5">
                    <legend className="text-sm font-medium text-am-foreground">
                      Select equipment and hospitality extras
                    </legend>
                    <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
                      {availableAddOns.map((addon) => {
                        const isChecked = selectedAddOnIds.includes(addon.id)
                        return (
                          <Box
                            key={addon.id}
                            className={cn(
                              'rounded-am-md border p-3 motion-safe:transition-colors',
                              isChecked
                                ? 'border-am-primary bg-am-surface-selected'
                                : 'border-am-border bg-am-surface',
                            )}
                          >
                            <Checkbox
                              label={
                                <span className="flex items-center justify-between gap-2">
                                  <span>{addon.name}</span>
                                  <span className="font-semibold text-am-primary tabular-nums">
                                    +{formatCoworkingCurrency(addon.unitPrice)}
                                  </span>
                                </span>
                              }
                              checked={isChecked}
                              onChange={() => handleToggleAddOn(addon.id)}
                            />
                          </Box>
                        )
                      })}
                    </Grid>
                  </fieldset>
                </Card.Content>

                <Card.Footer className="justify-between">
                  <Inline space={2} align="center">
                    <ReceiptIcon aria-hidden="true" className="size-4 text-am-primary" />
                    <Text variant="body-small" className="font-semibold tabular-nums">
                      Total: {formatCoworkingCurrency(estimatedTotal)}
                    </Text>
                  </Inline>
                  <Button
                    type="submit"
                    variant="primary"
                    className="min-h-9"
                    startIcon={<QrCodeIcon aria-hidden="true" className="size-4" />}
                  >
                    Generate Access Pass
                  </Button>
                </Card.Footer>
              </form>
            </Card>
          </Box>

          <Box className="lg:col-span-5">
            <Card as="article" variant="elevated" className="min-h-[460px] justify-between">
              <Card.Header>
                <Inline space={2} align="center" className="justify-between">
                  <Card.Eyebrow className="font-mono">{unitCode}</Card.Eyebrow>
                  <Badge tone={membershipPlanMeta[billingCycle].tone}>
                    {membershipPlanMeta[billingCycle].label}
                  </Badge>
                </Inline>
                <Card.Title as="h3">
                  {confirmedResult ? 'Digital QR Access Pass Ready' : 'Live Quote & Access Preview'}
                </Card.Title>
                <Card.Description>
                  {activeSpace
                    ? `${activeSpace.name} · ${workspaceCategoryMeta[activeSpace.category].label}`
                    : 'Select a workspace to preview pricing'}
                </Card.Description>
              </Card.Header>

              <Card.Content className="space-y-4">
                {confirmedResult ? (
                  <Stack space={4}>
                    <Alert tone="success" title="Reservation confirmed">
                      Pass {confirmedResult.summary.bookingCode} is active for{' '}
                      {confirmedResult.summary.memberName}.
                    </Alert>

                    <QrDisplay
                      value={confirmedResult.accessPayload}
                      size={168}
                      title={`${confirmedResult.summary.spaceName} (${confirmedResult.summary.unitCode})`}
                      description="Scan at the lobby turnstile or smart door lock."
                      valueLabel="QR access payload"
                      copyLabel="Copy QR payload"
                      copiedLabel="Payload copied"
                    />
                  </Stack>
                ) : (
                  <Stack space={4}>
                    <dl className="space-y-2.5 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-am-muted">Base rate ({unitLabel})</dt>
                        <dd className="font-medium tabular-nums">
                          {formatCoworkingCurrency(baseRate)}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-am-muted">Duration multiplier</dt>
                        <dd className="font-medium tabular-nums">
                          {billingCycle === 'hourly' ? `${durationMultiplier}h` : '1 cycle'}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-am-muted">
                          Selected add-ons ({selectedAddOns.length})
                        </dt>
                        <dd className="font-medium tabular-nums">
                          {formatCoworkingCurrency(
                            selectedAddOns.reduce(
                              (sum, item) => sum + item.unitPrice * item.quantity,
                              0,
                            ),
                          )}
                        </dd>
                      </div>
                      <Divider />
                      <div className="flex items-center justify-between gap-2 text-base">
                        <dt className="font-semibold text-am-foreground">Estimated total</dt>
                        <dd className="font-bold text-am-primary tabular-nums">
                          {formatCoworkingCurrency(estimatedTotal)}
                        </dd>
                      </div>
                    </dl>

                    <Box className="rounded-am-md border border-am-border bg-am-surface-muted/50 p-3">
                      <Text variant="caption" color="muted" className="mb-1.5 block font-semibold">
                        Booking summary preview
                      </Text>
                      <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-am-foreground">
                        {liveSummaryText}
                      </pre>
                    </Box>
                  </Stack>
                )}
              </Card.Content>

              <Card.Footer className="flex-wrap justify-between gap-2">
                <Inline space={2} className="flex-wrap">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="min-h-9"
                    startIcon={
                      copiedSummary ? (
                        <CheckIcon aria-hidden="true" className="size-4 text-am-success" />
                      ) : (
                        <CopyIcon aria-hidden="true" className="size-4" />
                      )
                    }
                    onClick={() => copySummary(confirmedResult?.summaryText ?? liveSummaryText)}
                  >
                    {copiedSummary ? 'Summary Copied' : 'Copy Summary'}
                  </Button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-9 items-center justify-center gap-2 rounded-am-md border border-am-border bg-transparent px-3 text-xs font-semibold text-am-foreground motion-safe:transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                  >
                    <WhatsAppIcon aria-hidden="true" className="size-4 text-am-success" />
                    <span>Concierge</span>
                  </a>
                </Inline>

                {confirmedResult ? (
                  <Button
                    type="button"
                    variant="tertiary"
                    size="sm"
                    className="min-h-9"
                    startIcon={<RotateCcwIcon aria-hidden="true" className="size-3.5" />}
                    onClick={() => setConfirmedResult(null)}
                  >
                    Modify Booking
                  </Button>
                ) : null}
              </Card.Footer>
            </Card>
          </Box>
        </Grid>
      </Stack>
    </Region>
  )
}

const CHECKIN_FILTER_TABS: ReadonlyArray<{
  value: 'all' | BookingCheckInStatus
  label: string
}> = [
  { value: 'all', label: 'All Bookings' },
  { value: 'confirmed', label: bookingCheckInStatusMeta.confirmed.label },
  { value: 'checked-in', label: bookingCheckInStatusMeta['checked-in'].label },
  { value: 'completed', label: bookingCheckInStatusMeta.completed.label },
  { value: 'cancelled', label: bookingCheckInStatusMeta.cancelled.label },
]

/**
 * Front-desk coworking check-in console with reference validation,
 * reversible status actions, and a chronological operations timeline.
 */
export function MemberCheckInOpsSection({
  bookings: initialBookings,
  timelineEvents: initialTimelineEvents,
  onStatusChange,
  title = 'Front-Desk Check-In & Operations Log',
  subtitle = 'Validate member access codes at reception, manage active stays, and monitor floor readiness.',
  className,
}: MemberCheckInOpsSectionProps) {
  const headingId = useId()
  const [bookings, setBookings] = useState<readonly CoworkingCheckInRecord[]>(initialBookings)
  const [statusTab, setStatusTab] = useState<'all' | BookingCheckInStatus>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [codeInput, setCodeInput] = useState('')
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'warning' | 'danger' | 'info'
    title: string
    message: string
    lastBookingId?: string
    previousStatus?: BookingCheckInStatus
  } | null>(null)

  const [timelineItems, setTimelineItems] = useState<readonly TimelineItem[]>(
    () =>
      initialTimelineEvents ?? [
        {
          id: 'tl-prep',
          title: 'Morning floor inspection & Wi-Fi QoS check',
          description: 'All smart locks and conference displays verified across Floors 2 and 3.',
          timestamp: '08:00',
          dateTime: '2026-12-22T08:00:00',
          status: 'completed',
        },
        {
          id: 'tl-active',
          title: 'Reception turnstile active for day-pass members',
          description: 'QR access passes synced with lobby badge readers.',
          timestamp: '09:15',
          dateTime: '2026-12-22T09:15:00',
          status: 'current',
        },
        {
          id: 'tl-evening',
          title: 'Evening community lounge reset',
          description: 'AV & modular seating check scheduled prior to 18:30 meetup.',
          timestamp: '17:45',
          dateTime: '2026-12-22T17:45:00',
          status: 'upcoming',
        },
      ],
  )

  const metrics = useMemo(() => {
    let confirmed = 0
    let checkedIn = 0
    let completed = 0
    let activeRevenue = 0

    for (const item of bookings) {
      if (item.status === 'confirmed') confirmed += 1
      if (item.status === 'checked-in') checkedIn += 1
      if (item.status === 'completed') completed += 1
      if (item.status !== 'cancelled') activeRevenue += item.totalAmount
    }

    return {
      expectedTotal: confirmed + checkedIn + completed,
      confirmed,
      checkedIn,
      completed,
      activeRevenue,
    }
  }, [bookings])

  const filteredBookings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return bookings.filter((item) => {
      if (statusTab !== 'all' && item.status !== statusTab) return false
      if (!query) return true

      const normalized = normalizeBookingReference(item.bookingCode).toLowerCase()
      return (
        item.memberName.toLowerCase().includes(query) ||
        item.spaceName.toLowerCase().includes(query) ||
        item.unitCode.toLowerCase().includes(query) ||
        normalized.includes(query)
      )
    })
  }, [bookings, searchQuery, statusTab])

  const updateBookingStatus = (
    bookingId: string,
    nextStatus: BookingCheckInStatus,
    actionLabel: string,
  ) => {
    const target = bookings.find((item) => item.id === bookingId)
    if (!target) return

    const previousStatus = target.status
    const nowTime = '10:30'
    const updatedRecord: CoworkingCheckInRecord = {
      ...target,
      status: nextStatus,
      checkedInAt:
        nextStatus === 'checked-in' ? (target.checkedInAt ?? nowTime) : target.checkedInAt,
    }

    setBookings((prev) => prev.map((item) => (item.id === bookingId ? updatedRecord : item)))
    setTimelineItems((prev) => [
      {
        id: `tl-${bookingId}-${nextStatus}-${prev.length + 1}`,
        title: `${updatedRecord.memberName} — ${actionLabel}`,
        description: `${updatedRecord.spaceName} (${updatedRecord.unitCode}) · ${normalizeBookingReference(updatedRecord.bookingCode)}`,
        timestamp: nowTime,
        status: nextStatus === 'cancelled' ? 'error' : 'completed',
      },
      ...prev,
    ])
    setFeedback({
      tone: nextStatus === 'cancelled' ? 'warning' : 'success',
      title: `${bookingCheckInStatusMeta[nextStatus].label}: ${normalizeBookingReference(updatedRecord.bookingCode)}`,
      message: `${updatedRecord.memberName} updated for ${updatedRecord.spaceName}.`,
      lastBookingId: bookingId,
      previousStatus,
    })

    onStatusChange?.(bookingId, nextStatus, updatedRecord)
  }

  const handleValidateCode = (event: React.FormEvent) => {
    event.preventDefault()
    if (!codeInput.trim()) {
      setFeedback({
        tone: 'danger',
        title: 'Enter a booking reference',
        message: 'Provide a booking code such as CW-1042 or 1042 to validate access.',
      })
      return
    }

    const normalized = normalizeBookingReference(codeInput)
    const match = bookings.find(
      (item) => normalizeBookingReference(item.bookingCode) === normalized,
    )

    if (!match) {
      setFeedback({
        tone: 'danger',
        title: `Code ${normalized} not found`,
        message: 'Verify the booking reference or check the member email in the list below.',
      })
      return
    }

    if (match.status === 'cancelled') {
      setFeedback({
        tone: 'warning',
        title: `${normalized} is cancelled`,
        message: 'Reopen the booking below before checking the member in.',
      })
      return
    }

    updateBookingStatus(match.id, 'checked-in', 'Checked in via access validator')
    setCodeInput('')
  }

  const renderBookingCards = (tabStatus: 'all' | BookingCheckInStatus) => {
    const items =
      tabStatus === 'all'
        ? filteredBookings
        : filteredBookings.filter((item) => item.status === tabStatus)

    if (items.length === 0) {
      return (
        <EmptyState
          compact
          icon={<KeyRoundIcon aria-hidden="true" className="size-5" />}
          title="No bookings in this view"
          description="Adjust the search filter or switch tabs to review other reservations."
        />
      )
    }

    return (
      <Stack space={3}>
        {items.map((booking) => {
          const normalizedCode = normalizeBookingReference(booking.bookingCode)
          const statusMeta = bookingCheckInStatusMeta[booking.status]
          const categoryMeta = workspaceCategoryMeta[booking.category]
          const planMeta = membershipPlanMeta[booking.billingCycle]

          return (
            <Card key={booking.id} as="article" variant="outlined">
              <Card.Content className="pt-4 sm:pt-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <Stack space={1.5}>
                    <Inline space={2} align="center" className="flex-wrap">
                      <Badge tone="neutral" appearance="outline" className="font-mono">
                        {normalizedCode}
                      </Badge>
                      <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                      <Badge tone={categoryMeta.tone}>{categoryMeta.label}</Badge>
                      <Badge tone={planMeta.tone}>{planMeta.label}</Badge>
                    </Inline>

                    <Heading level={3} variant="body" className="font-semibold">
                      {booking.memberName} · {booking.spaceName}
                    </Heading>

                    <Inline space={3} className="flex-wrap text-xs text-am-muted">
                      <Inline space={1} align="center">
                        <MapPinIcon aria-hidden="true" className="size-3.5 text-am-primary" />
                        <Span className="font-mono">{booking.unitCode}</Span>
                      </Inline>
                      <Inline space={1} align="center">
                        <CalendarIcon aria-hidden="true" className="size-3.5 text-am-primary" />
                        <Span>
                          {booking.bookingDate} ({booking.timeWindow})
                        </Span>
                      </Inline>
                      <Span className="font-semibold text-am-foreground tabular-nums">
                        {formatCoworkingCurrency(booking.totalAmount)}
                      </Span>
                    </Inline>
                  </Stack>

                  <Inline space={2} className="flex-wrap">
                    {booking.status === 'confirmed' ? (
                      <>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          className="min-h-9"
                          aria-label={`Check In ${normalizedCode}`}
                          startIcon={<CheckCircleIcon aria-hidden="true" className="size-4" />}
                          onClick={() =>
                            updateBookingStatus(booking.id, 'checked-in', 'Checked in at desk')
                          }
                        >
                          Check In
                        </Button>
                        <Button
                          type="button"
                          variant="tertiary"
                          size="sm"
                          className="min-h-9"
                          aria-label={`Cancel ${normalizedCode}`}
                          startIcon={<XCircleIcon aria-hidden="true" className="size-4" />}
                          onClick={() =>
                            updateBookingStatus(booking.id, 'cancelled', 'Cancelled by desk')
                          }
                        >
                          Cancel
                        </Button>
                      </>
                    ) : null}

                    {booking.status === 'checked-in' ? (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="min-h-9"
                        aria-label={`Complete Stay ${normalizedCode}`}
                        startIcon={<CheckIcon aria-hidden="true" className="size-4" />}
                        onClick={() =>
                          updateBookingStatus(booking.id, 'completed', 'Stay completed')
                        }
                      >
                        Complete Stay
                      </Button>
                    ) : null}

                    {booking.status === 'cancelled' ? (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="min-h-9"
                        aria-label={`Reopen ${normalizedCode}`}
                        startIcon={<RotateCcwIcon aria-hidden="true" className="size-4" />}
                        onClick={() =>
                          updateBookingStatus(booking.id, 'confirmed', 'Booking reopened')
                        }
                      >
                        Reopen
                      </Button>
                    ) : null}
                  </Inline>
                </div>
              </Card.Content>
            </Card>
          )
        })}
      </Stack>
    )
  }

  const checkInTabItems: TabItem[] = CHECKIN_FILTER_TABS.map((tab) => {
    const count =
      tab.value === 'all'
        ? filteredBookings.length
        : filteredBookings.filter((item) => item.status === tab.value).length
    return {
      value: tab.value,
      label: `${tab.label} (${count})`,
      content: renderBookingCards(tab.value),
    }
  })

  return (
    <Region aria-labelledby={headingId} className={cn('w-full', className)}>
      <Stack space={6}>
        <header className="flex flex-col gap-2">
          <Inline space={2} align="center">
            <Badge tone="warning">Reception & Operations</Badge>
          </Inline>
          <Heading id={headingId} level={2}>
            {title}
          </Heading>
          <Text color="muted">{subtitle}</Text>
        </header>

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
          <DataCard
            title="Expected Today"
            value={metrics.expectedTotal}
            description="Active reservations"
            icon={<CalendarIcon aria-hidden="true" className="size-4" />}
            optimizeOffscreen
          />
          <DataCard
            title="Checked In"
            value={metrics.checkedIn}
            description="Currently on floor"
            icon={<CheckCircleIcon aria-hidden="true" className="size-4" />}
            optimizeOffscreen
          />
          <DataCard
            title="Completed Stays"
            value={metrics.completed}
            description="Closed sessions"
            icon={<ClockIcon aria-hidden="true" className="size-4" />}
            optimizeOffscreen
          />
          <DataCard
            title="Confirmed Revenue"
            value={formatCoworkingCurrency(metrics.activeRevenue)}
            description="Excludes cancelled passes"
            icon={<ReceiptIcon aria-hidden="true" className="size-4" />}
            optimizeOffscreen
          />
        </Grid>

        <Grid columns={{ mobile: 1, desktop: 12 }} space={6}>
          <Box className="lg:col-span-7">
            <Card as="div" variant="elevated">
              <Card.Content className="space-y-4 pt-4 sm:pt-5">
                <form
                  onSubmit={handleValidateCode}
                  className="flex flex-col gap-3 sm:flex-row sm:items-end"
                >
                  <Box className="flex-1">
                    <Input
                      label="Validate booking code"
                      placeholder="Enter CW-1042 or 1042..."
                      value={codeInput}
                      onChange={(event) => setCodeInput(event.target.value)}
                      prefix={<KeyRoundIcon aria-hidden="true" className="size-4" />}
                    />
                  </Box>
                  <Button
                    type="submit"
                    variant="primary"
                    className="min-h-9 shrink-0"
                    startIcon={<CheckCircleIcon aria-hidden="true" className="size-4" />}
                  >
                    Validate & Check In
                  </Button>
                </form>

                {feedback ? (
                  <Alert tone={feedback.tone} title={feedback.title}>
                    <Inline space={3} align="center" className="flex-wrap justify-between">
                      <span>{feedback.message}</span>
                      {feedback.lastBookingId && feedback.previousStatus ? (
                        <Button
                          type="button"
                          variant="tertiary"
                          size="sm"
                          className="min-h-9"
                          startIcon={<RotateCcwIcon aria-hidden="true" className="size-3.5" />}
                          onClick={() => {
                            updateBookingStatus(
                              feedback.lastBookingId!,
                              feedback.previousStatus!,
                              'Status reverted',
                            )
                            setFeedback(null)
                          }}
                        >
                          Undo
                        </Button>
                      ) : null}
                    </Inline>
                  </Alert>
                ) : null}

                <Input
                  label="Search members or units"
                  placeholder="Filter by member name, space, unit code, or reference..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  prefix={<SearchIcon aria-hidden="true" className="size-4" />}
                />

                <Tabs
                  label="Filter check-in bookings by status"
                  value={statusTab}
                  onValueChange={(next) => setStatusTab(next as 'all' | BookingCheckInStatus)}
                  items={checkInTabItems}
                />
              </Card.Content>
            </Card>
          </Box>

          <Box className="lg:col-span-5">
            <Card as="article" variant="elevated">
              <Card.Header>
                <Card.Title as="h3">Operations & Check-In Timeline</Card.Title>
                <Card.Description>
                  Chronological floor readiness and member access events.
                </Card.Description>
              </Card.Header>
              <Card.Content>
                <Timeline
                  items={timelineItems}
                  variant="cards"
                  ariaLabel="Coworking operations timeline"
                />
              </Card.Content>
            </Card>
          </Box>
        </Grid>
      </Stack>
    </Region>
  )
}
