import { useId, useMemo, useState, type FormEvent } from 'react'
import { Alert } from '../../components/alert'
import { Badge } from '../../components/badge'
import { Button } from '../../components/button'
import { Card } from '../../components/card'
import { CopyButton } from '../../components/copy-button'
import { DataCard } from '../../components/data-card'
import { DescriptionList, type DescriptionListItemData } from '../../components/description-list'
import { Divider } from '../../components/divider'
import { EmptyState } from '../../components/empty-state'
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  AnchorIcon,
  ArrowRightIcon,
  BoxIcon,
  CalculatorIcon,
  CheckCircleIcon,
  ClockIcon,
  CompassIcon,
  FileCheckIcon,
  GlobeIcon,
  Icon,
  LayersIcon,
  MapPinIcon,
  NavigationIcon,
  PackageIcon,
  RotateCcwIcon,
  SearchIcon,
  ShieldAlertIcon,
  SnowflakeIcon,
  TruckIcon,
  ZapIcon,
  type IconComponent,
} from '../../components/icon'
import { Input } from '../../components/input'
import { Progress } from '../../components/progress'
import { Select, type SelectOption } from '../../components/select'
import { Tabs, type TabItem } from '../../components/tabs'
import { Timeline, type TimelineItem } from '../../components/timeline'
import {
  buildFreightDispatchSummary,
  buildTrackingManifestPayload,
  calculateVolumetricWeight,
  cargoCategoryMeta,
  deliveryPriorityMeta,
  formatCargoWeight,
  formatLogisticsCurrency,
  formatPostalCode,
  formatTrackingCode,
  freightModeMeta,
  shipmentStatusMeta,
  type CargoCategory,
  type DeliveryPriority,
  type FreightMode,
  type FreightQuoteSummary,
  type ShipmentStatus,
  type TrackingCheckpoint,
} from '../../domains/logistics'
import { cn } from '../../lib/cn'
import {
  Box,
  Grid,
  Heading,
  Inline,
  LandmarkHeader,
  Region,
  Span,
  Stack,
  Text,
  Time,
  VisuallyHidden,
} from '../../primitives'

export interface ShipmentRecord {
  id: string
  trackingCode: string
  carrierName: string
  status: ShipmentStatus
  mode: FreightMode
  cargoCategory: CargoCategory
  priority: DeliveryPriority
  originPostalCode: string
  destinationPostalCode: string
  originCity: string
  destinationCity: string
  weightKg: number
  declaredValue: number
  estimatedDelivery: string
  estimatedDeliveryDateTime?: string
  checkpoints: readonly TrackingCheckpoint[]
}

export interface ShipmentTrackingHubProps {
  /** Section heading. */
  title?: string
  /** Supporting description below the heading. */
  subtitle?: string
  /** List of tracked parcels and freight consignments. */
  shipments: readonly ShipmentRecord[]
  /** Initial tracking code selected on mount. */
  defaultSelectedTrackingCode?: string
  /** Callback fired when a user searches for a tracking code. */
  onTrackLookup?: (trackingCode: string, matched: ShipmentRecord | null) => void
  /** Callback fired when a user reports an issue on an exception shipment. */
  onReportException?: (shipment: ShipmentRecord) => void
  className?: string
}

export interface FreightQuoteSubmission {
  summary: FreightQuoteSummary
  volumetricWeightKg: number
  billableWeightKg: number
  dispatchSummaryText: string
}

export interface FreightQuoteCalculatorProps {
  /** Section heading. */
  title?: string
  /** Supporting description below the heading. */
  subtitle?: string
  /** Default carrier name shown on generated quotes. */
  defaultCarrierName?: string
  /** Default 8-digit origin postal code. */
  defaultOriginPostalCode?: string
  /** Default 8-digit destination postal code. */
  defaultDestinationPostalCode?: string
  /** Default freight transport mode. */
  defaultMode?: FreightMode
  /** Default cargo handling category. */
  defaultCargoCategory?: CargoCategory
  /** Default delivery priority tier. */
  defaultPriority?: DeliveryPriority
  /** Callback fired when the user confirms a dispatch quote. */
  onCreateQuote?: (submission: FreightQuoteSubmission) => void
  className?: string
}

export interface DispatchManifestItem extends FreightQuoteSummary {
  id: string
  originCity: string
  destinationCity: string
  scheduledPickup: string
  scheduledPickupDateTime?: string
  checkpoints?: readonly TrackingCheckpoint[]
}

export interface DispatchManifestBoardProps {
  /** Section heading. */
  title?: string
  /** Supporting description below the heading. */
  subtitle?: string
  /** Dispatched freight manifests shown on the operations board. */
  manifests: readonly DispatchManifestItem[]
  /** Callback fired when an operator advances a manifest to its next milestone. */
  onAdvanceStatus?: (id: string, nextStatus: ShipmentStatus) => void
  /** Callback fired when an operator flags a delivery exception. */
  onFlagException?: (id: string) => void
  /** Callback fired when an operator inspects a manifest route. */
  onInspectShipment?: (manifest: DispatchManifestItem) => void
  className?: string
}

const STATUS_ICON_MAP: Record<ShipmentStatus, IconComponent> = {
  'label-created': PackageIcon,
  'picked-up': TruckIcon,
  'in-transit': NavigationIcon,
  'out-for-delivery': MapPinIcon,
  delivered: CheckCircleIcon,
  exception: AlertCircleIcon,
  returned: RotateCcwIcon,
}

const MODE_ICON_MAP: Record<FreightMode, IconComponent> = {
  road: TruckIcon,
  air: GlobeIcon,
  sea: AnchorIcon,
  rail: LayersIcon,
  'express-courier': ZapIcon,
}

const CARGO_ICON_MAP: Record<CargoCategory, IconComponent> = {
  parcel: PackageIcon,
  palletized: BoxIcon,
  refrigerated: SnowflakeIcon,
  hazardous: ShieldAlertIcon,
  bulk: CompassIcon,
}

const ACTIVE_STATUS_PROGRESSION: readonly ShipmentStatus[] = [
  'label-created',
  'picked-up',
  'in-transit',
  'out-for-delivery',
  'delivered',
]

const MODE_RATE_PER_KG: Record<FreightMode, number> = {
  road: 4.8,
  air: 16.5,
  sea: 2.9,
  rail: 3.4,
  'express-courier': 9.2,
}

const PRIORITY_MULTIPLIER: Record<DeliveryPriority, { cost: number; dayFactor: number }> = {
  standard: { cost: 1, dayFactor: 1 },
  express: { cost: 1.35, dayFactor: 0.5 },
  'same-day': { cost: 1.9, dayFactor: 0.25 },
  scheduled: { cost: 1.15, dayFactor: 0.85 },
}

const CARGO_SURCHARGE_RATE: Record<CargoCategory, number> = {
  parcel: 1,
  palletized: 1.15,
  refrigerated: 1.4,
  hazardous: 1.55,
  bulk: 1.25,
}

const QUOTE_PRESETS: ReadonlyArray<{
  id: string
  label: string
  mode: FreightMode
  cargoCategory: CargoCategory
  priority: DeliveryPriority
  weightKg: number
  lengthCm: number
  widthCm: number
  heightCm: number
  declaredValue: number
}> = [
  {
    id: 'urban-parcel',
    label: 'Urban parcel (3 kg)',
    mode: 'express-courier',
    cargoCategory: 'parcel',
    priority: 'same-day',
    weightKg: 3,
    lengthCm: 32,
    widthCm: 24,
    heightCm: 16,
    declaredValue: 480,
  },
  {
    id: 'cold-chain',
    label: 'Cold chain pallet (420 kg)',
    mode: 'road',
    cargoCategory: 'refrigerated',
    priority: 'express',
    weightKg: 420,
    lengthCm: 120,
    widthCm: 100,
    heightCm: 140,
    declaredValue: 24500,
  },
  {
    id: 'air-priority',
    label: 'Air priority (18 kg)',
    mode: 'air',
    cargoCategory: 'parcel',
    priority: 'express',
    weightKg: 18,
    lengthCm: 50,
    widthCm: 40,
    heightCm: 38,
    declaredValue: 6200,
  },
]

const FREIGHT_MODE_OPTIONS: SelectOption[] = (Object.keys(freightModeMeta) as FreightMode[]).map(
  (mode) => ({
    value: mode,
    label: `${freightModeMeta[mode].label} (~${freightModeMeta[mode].averageLeadDays}d avg)`,
  }),
)

const CARGO_CATEGORY_OPTIONS: SelectOption[] = (
  Object.keys(cargoCategoryMeta) as CargoCategory[]
).map((category) => ({
  value: category,
  label: cargoCategoryMeta[category].requiresSpecialHandling
    ? `${cargoCategoryMeta[category].label} (Special handling)`
    : cargoCategoryMeta[category].label,
}))

function normalizeSearchToken(value: string): string {
  return value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
}

function resolveNextShipmentStatus(current: ShipmentStatus): ShipmentStatus | null {
  if (shipmentStatusMeta[current].isTerminal) {
    return null
  }
  if (current === 'exception') {
    return 'in-transit'
  }
  const index = ACTIVE_STATUS_PROGRESSION.indexOf(current)
  if (index === -1 || index >= ACTIVE_STATUS_PROGRESSION.length - 1) {
    return null
  }
  return ACTIVE_STATUS_PROGRESSION[index + 1]
}

function formatCheckpointTimestamp(iso: string): string {
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) {
    return iso
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  }).format(parsed)
}

function buildCheckpointTimeline(
  checkpoints: readonly TrackingCheckpoint[],
  currentStatus: ShipmentStatus,
): TimelineItem[] {
  return checkpoints.map((checkpoint, index) => {
    const isLatest = index === checkpoints.length - 1
    let itemStatus: TimelineItem['status'] = 'completed'

    if (checkpoint.status === 'exception') {
      itemStatus = 'error'
    } else if (isLatest && currentStatus !== 'delivered') {
      itemStatus = 'current'
    }

    return {
      id: `${checkpoint.timestamp}-${index}`,
      title: `${shipmentStatusMeta[checkpoint.status].label} — ${checkpoint.location}`,
      description: checkpoint.description,
      timestamp: formatCheckpointTimestamp(checkpoint.timestamp),
      dateTime: checkpoint.timestamp,
      status: itemStatus,
    }
  })
}

function StatusBadge({ status }: { status: ShipmentStatus }) {
  const meta = shipmentStatusMeta[status]
  const StatusIcon = STATUS_ICON_MAP[status]

  return (
    <Badge tone={meta.tone}>
      <Icon icon={StatusIcon} size="xs" />
      <span>{meta.label}</span>
    </Badge>
  )
}

function ModeBadge({ mode }: { mode: FreightMode }) {
  const meta = freightModeMeta[mode]
  const ModeIcon = MODE_ICON_MAP[mode]

  return (
    <Badge tone={meta.tone} appearance="outline">
      <Icon icon={ModeIcon} size="xs" />
      <span>{meta.label}</span>
    </Badge>
  )
}

function CargoBadge({ category }: { category: CargoCategory }) {
  const meta = cargoCategoryMeta[category]
  const CargoIcon = CARGO_ICON_MAP[category]

  return (
    <Badge tone={meta.tone}>
      <Icon icon={CargoIcon} size="xs" />
      <span>{meta.label}</span>
    </Badge>
  )
}

function computeFreightQuote(params: {
  carrierName: string
  mode: FreightMode
  cargoCategory: CargoCategory
  priority: DeliveryPriority
  originPostalCode: string
  destinationPostalCode: string
  actualWeightKg: number
  lengthCm: number
  widthCm: number
  heightCm: number
  declaredValue: number
}): FreightQuoteSubmission {
  const safeWeight = Number.isFinite(params.actualWeightKg)
    ? Math.max(0.5, params.actualWeightKg)
    : 1
  const safeValue = Number.isFinite(params.declaredValue) ? Math.max(0, params.declaredValue) : 0
  const volumetricWeightKg = calculateVolumetricWeight(
    params.lengthCm,
    params.widthCm,
    params.heightCm,
  )
  const billableWeightKg = Number(Math.max(safeWeight, volumetricWeightKg).toFixed(2))

  const baseRate = MODE_RATE_PER_KG[params.mode]
  const priorityRule = PRIORITY_MULTIPLIER[params.priority]
  const cargoFactor = CARGO_SURCHARGE_RATE[params.cargoCategory]
  const insuranceFee = safeValue * 0.008
  const dispatchBase = 24
  const freightCost = Number(
    (
      dispatchBase +
      billableWeightKg * baseRate * priorityRule.cost * cargoFactor +
      insuranceFee
    ).toFixed(2),
  )

  const modeDays = freightModeMeta[params.mode].averageLeadDays
  const estimatedDays = Math.max(1, Math.ceil(modeDays * priorityRule.dayFactor))

  const cleanOrigin = params.originPostalCode.replace(/\D/g, '').slice(0, 4) || '0131'
  const cleanDest = params.destinationPostalCode.replace(/\D/g, '').slice(0, 4) || '2004'
  const trackingCode = `BR${cleanOrigin}${cleanDest}0BR`.slice(0, 13)

  const summary: FreightQuoteSummary = {
    carrierName: params.carrierName.trim() || 'Opala Express Cargo',
    trackingCode,
    mode: params.mode,
    cargoCategory: params.cargoCategory,
    priority: params.priority,
    originPostalCode: params.originPostalCode,
    destinationPostalCode: params.destinationPostalCode,
    weightKg: billableWeightKg,
    declaredValue: safeValue,
    freightCost,
    estimatedDays,
    status: 'label-created',
  }

  return {
    summary,
    volumetricWeightKg,
    billableWeightKg,
    dispatchSummaryText: buildFreightDispatchSummary(summary),
  }
}

/**
 * Interactive parcel and freight tracking hub with live tracking code lookup,
 * mode/status filtering, structured manifest export, and checkpoint timeline.
 */
export function ShipmentTrackingHub({
  title = 'Parcel & Freight Tracking Hub',
  subtitle = 'Look up tracking codes, inspect checkpoint telemetry, and export JSON dispatch manifests.',
  shipments,
  defaultSelectedTrackingCode,
  onTrackLookup,
  onReportException,
  className,
}: ShipmentTrackingHubProps) {
  const headingId = useId()
  const [searchQuery, setSearchQuery] = useState('')
  const [modeFilter, setModeFilter] = useState<'all' | FreightMode>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'delivered' | 'exception'>(
    'all',
  )
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (defaultSelectedTrackingCode) {
      const targetToken = normalizeSearchToken(defaultSelectedTrackingCode)
      const match = shipments.find(
        (item) => normalizeSearchToken(item.trackingCode) === targetToken,
      )
      if (match) return match.id
    }
    return shipments[0]?.id ?? ''
  })
  const [statusAnnouncement, setStatusAnnouncement] = useState('')

  const kpiStats = useMemo(() => {
    let active = 0
    let delivered = 0
    let exception = 0

    for (const item of shipments) {
      if (item.status === 'delivered') {
        delivered += 1
      } else if (item.status === 'exception') {
        exception += 1
      } else if (!shipmentStatusMeta[item.status].isTerminal) {
        active += 1
      }
    }

    return {
      total: shipments.length,
      active,
      delivered,
      exception,
    }
  }, [shipments])

  const filteredShipments = useMemo(() => {
    const queryToken = normalizeSearchToken(searchQuery)
    const rawLower = searchQuery.trim().toLowerCase()

    return shipments.filter((item) => {
      if (modeFilter !== 'all' && item.mode !== modeFilter) {
        return false
      }
      if (statusFilter === 'active') {
        if (
          item.status === 'delivered' ||
          item.status === 'exception' ||
          item.status === 'returned'
        ) {
          return false
        }
      } else if (statusFilter === 'delivered' && item.status !== 'delivered') {
        return false
      } else if (statusFilter === 'exception' && item.status !== 'exception') {
        return false
      }

      if (!rawLower) {
        return true
      }

      const trackingMatch =
        queryToken.length > 0 && normalizeSearchToken(item.trackingCode).includes(queryToken)
      const carrierMatch = item.carrierName.toLowerCase().includes(rawLower)
      const cityMatch =
        item.originCity.toLowerCase().includes(rawLower) ||
        item.destinationCity.toLowerCase().includes(rawLower)

      return trackingMatch || carrierMatch || cityMatch
    })
  }, [shipments, searchQuery, modeFilter, statusFilter])

  const selectedShipment = useMemo(() => {
    if (filteredShipments.length === 0) {
      return null
    }
    return filteredShipments.find((item) => item.id === selectedId) ?? filteredShipments[0] ?? null
  }, [filteredShipments, selectedId])

  const handleLookupSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const queryToken = normalizeSearchToken(searchQuery)
    const matched =
      shipments.find((item) => normalizeSearchToken(item.trackingCode) === queryToken) ??
      filteredShipments[0] ??
      null

    if (matched) {
      setSelectedId(matched.id)
      setStatusAnnouncement(
        `Tracking ${formatTrackingCode(matched.trackingCode)} loaded: ${shipmentStatusMeta[matched.status].label}.`,
      )
    } else {
      setStatusAnnouncement('No shipments matched your tracking query.')
    }

    onTrackLookup?.(formatTrackingCode(searchQuery), matched)
  }

  const handleSelectShipment = (shipment: ShipmentRecord) => {
    setSelectedId(shipment.id)
    setStatusAnnouncement(
      `Selected ${formatTrackingCode(shipment.trackingCode)}, status ${shipmentStatusMeta[shipment.status].label}.`,
    )
  }

  const handleQuickPick = (shipment: ShipmentRecord) => {
    setSearchQuery(formatTrackingCode(shipment.trackingCode))
    setModeFilter('all')
    setStatusFilter('all')
    setSelectedId(shipment.id)
    setStatusAnnouncement(`Loaded quick sample ${formatTrackingCode(shipment.trackingCode)}.`)
    onTrackLookup?.(formatTrackingCode(shipment.trackingCode), shipment)
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setModeFilter('all')
    setStatusFilter('all')
    if (shipments[0]) {
      setSelectedId(shipments[0].id)
    }
    setStatusAnnouncement('Tracking filters reset.')
  }

  const selectedManifestJson = useMemo(() => {
    if (!selectedShipment) return ''
    return buildTrackingManifestPayload({
      trackingCode: selectedShipment.trackingCode,
      status: selectedShipment.status,
      mode: selectedShipment.mode,
      cargoCategory: selectedShipment.cargoCategory,
      originPostalCode: selectedShipment.originPostalCode,
      destinationPostalCode: selectedShipment.destinationPostalCode,
      weightKg: selectedShipment.weightKg,
      checkpoints: selectedShipment.checkpoints,
    })
  }, [selectedShipment])

  const selectedTimeline = useMemo(() => {
    if (!selectedShipment) return []
    return buildCheckpointTimeline(selectedShipment.checkpoints, selectedShipment.status)
  }, [selectedShipment])

  const selectedDetails = useMemo<DescriptionListItemData[]>(() => {
    if (!selectedShipment) return []
    return [
      {
        id: 'origin',
        term: 'Origin',
        details: `${selectedShipment.originCity} (${formatPostalCode(selectedShipment.originPostalCode)})`,
      },
      {
        id: 'destination',
        term: 'Destination',
        details: `${selectedShipment.destinationCity} (${formatPostalCode(selectedShipment.destinationPostalCode)})`,
      },
      {
        id: 'weight',
        term: 'Cargo weight',
        details: (
          <Span className="tabular-nums">{formatCargoWeight(selectedShipment.weightKg)}</Span>
        ),
      },
      {
        id: 'declared',
        term: 'Declared value',
        details: (
          <Span className="tabular-nums">
            {formatLogisticsCurrency(selectedShipment.declaredValue)}
          </Span>
        ),
      },
      {
        id: 'sla',
        term: 'Delivery priority',
        details: `${deliveryPriorityMeta[selectedShipment.priority].label} (${deliveryPriorityMeta[selectedShipment.priority].slaHours}h SLA)`,
      },
      {
        id: 'eta',
        term: 'Estimated delivery',
        details: (
          <Time dateTime={selectedShipment.estimatedDeliveryDateTime}>
            {selectedShipment.estimatedDelivery}
          </Time>
        ),
      },
    ]
  }, [selectedShipment])

  const modeFilterOptions: SelectOption[] = useMemo(
    () => [{ value: 'all', label: 'All freight modes' }, ...FREIGHT_MODE_OPTIONS],
    [],
  )

  const progressPercent = selectedShipment
    ? Math.min(
        100,
        Math.round(((shipmentStatusMeta[selectedShipment.status].stepIndex + 1) / 5) * 100),
      )
    : 0

  return (
    <Region aria-labelledby={headingId} className={cn('w-full', className)}>
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Heading id={headingId} level={2}>
                {title}
              </Heading>
              <Badge tone="primary">{shipments.length} shipments</Badge>
            </Inline>
            {subtitle ? (
              <Text variant="body-small" color="muted">
                {subtitle}
              </Text>
            ) : null}
          </Stack>
        </LandmarkHeader>

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
          <DataCard
            title="Tracked consignments"
            value={kpiStats.total}
            description="Active manifest ledger"
            icon={<Icon icon={PackageIcon} size="md" tone="primary" />}
            headingLevel="h3"
            optimizeOffscreen
          />
          <DataCard
            title="In transit"
            value={kpiStats.active}
            description="Picked up or out for delivery"
            icon={<Icon icon={TruckIcon} size="md" tone="primary" />}
            headingLevel="h3"
            optimizeOffscreen
          />
          <DataCard
            title="Delivered"
            value={kpiStats.delivered}
            description="Confirmed proof of delivery"
            icon={<Icon icon={CheckCircleIcon} size="md" tone="success" />}
            headingLevel="h3"
            optimizeOffscreen
          />
          <DataCard
            title="Exceptions"
            value={kpiStats.exception}
            description="Transit holds needing review"
            icon={<Icon icon={AlertTriangleIcon} size="md" tone="danger" />}
            headingLevel="h3"
            optimizeOffscreen
          />
        </Grid>

        <Card as="article">
          <Card.Content className="p-4 sm:p-5">
            <Stack space={4}>
              <form
                onSubmit={handleLookupSubmit}
                className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_240px_auto] md:items-end"
              >
                <Input
                  label="Tracking or AWB code"
                  placeholder="Enter code, carrier, or city (e.g. BR 123 456 789 SP)"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  prefix={<Icon icon={SearchIcon} size="sm" />}
                />
                <Select
                  label="Freight mode"
                  options={modeFilterOptions}
                  value={modeFilter}
                  onValueChange={(value) => setModeFilter((value as 'all' | FreightMode) ?? 'all')}
                />
                <Button type="submit" className="min-h-9">
                  Track shipment
                </Button>
              </form>

              <Inline space={2} verticalSpace={2} align="center" className="flex-wrap">
                <Text variant="caption" color="muted">
                  Quick sample codes:
                </Text>
                {shipments.slice(0, 4).map((sample) => (
                  <Button
                    key={sample.id}
                    variant="tertiary"
                    size="sm"
                    className="min-h-9 font-mono"
                    onClick={() => handleQuickPick(sample)}
                  >
                    {formatTrackingCode(sample.trackingCode)}
                  </Button>
                ))}
              </Inline>

              <Inline space={2} verticalSpace={2} align="center" className="flex-wrap">
                {(
                  [
                    { id: 'all', label: 'All statuses' },
                    { id: 'active', label: 'Active transit' },
                    { id: 'delivered', label: 'Delivered' },
                    { id: 'exception', label: 'Exceptions' },
                  ] as const
                ).map((filterOption) => {
                  const isActive = statusFilter === filterOption.id
                  return (
                    <Button
                      key={filterOption.id}
                      variant={isActive ? 'primary' : 'secondary'}
                      size="sm"
                      className="min-h-9"
                      aria-pressed={isActive}
                      onClick={() => setStatusFilter(filterOption.id)}
                    >
                      {filterOption.label}
                    </Button>
                  )
                })}
              </Inline>
            </Stack>
          </Card.Content>
        </Card>

        <VisuallyHidden role="status" aria-live="polite">
          {statusAnnouncement}
        </VisuallyHidden>

        {filteredShipments.length === 0 ? (
          <EmptyState
            icon={<Icon icon={PackageIcon} size="lg" />}
            title="No matching shipments found"
            description="Adjust your tracking code query, freight mode, or status filter to view active consignments."
            action={
              <Button variant="primary" className="min-h-9" onClick={handleResetFilters}>
                Reset filters
              </Button>
            }
          />
        ) : (
          <Grid columns={{ mobile: 1, desktop: 12 }} space={5}>
            <Stack space={3} className="lg:col-span-5">
              {filteredShipments.map((shipment) => {
                const isSelected = selectedShipment?.id === shipment.id
                const formattedCode = formatTrackingCode(shipment.trackingCode)

                return (
                  <Card
                    key={shipment.id}
                    as="article"
                    variant={isSelected ? 'elevated' : 'outlined'}
                    className={cn(
                      'motion-safe:transition-colors',
                      isSelected && 'border-am-primary ring-1 ring-am-primary/25',
                    )}
                  >
                    <Card.Content className="p-4">
                      <Stack space={3}>
                        <Inline space={2} align="center" className="justify-between">
                          <Span className="font-mono text-sm font-semibold text-am-foreground">
                            {formattedCode}
                          </Span>
                          <StatusBadge status={shipment.status} />
                        </Inline>

                        <Stack space={1}>
                          <Heading level={3} variant="body" className="font-semibold">
                            {shipment.carrierName}
                          </Heading>
                          <Text variant="body-small" color="muted">
                            {shipment.originCity} ({formatPostalCode(shipment.originPostalCode)}) →{' '}
                            {shipment.destinationCity} (
                            {formatPostalCode(shipment.destinationPostalCode)})
                          </Text>
                        </Stack>

                        <Inline space={2} align="center" className="justify-between">
                          <Inline space={2} align="center" className="flex-wrap">
                            <ModeBadge mode={shipment.mode} />
                            <Span className="text-xs font-medium text-am-muted tabular-nums">
                              {formatCargoWeight(shipment.weightKg)}
                            </Span>
                          </Inline>
                          <Button
                            variant={isSelected ? 'primary' : 'secondary'}
                            size="sm"
                            className="min-h-9"
                            aria-pressed={isSelected}
                            onClick={() => handleSelectShipment(shipment)}
                          >
                            {isSelected ? 'Inspecting' : 'Inspect'}
                          </Button>
                        </Inline>
                      </Stack>
                    </Card.Content>
                  </Card>
                )
              })}
            </Stack>

            <Box className="lg:col-span-7">
              {selectedShipment ? (
                <Card as="article" className="min-h-[420px]">
                  <Card.Header className="border-b border-am-border">
                    <Inline space={3} align="start" className="justify-between">
                      <Stack space={1}>
                        <Text variant="caption" color="muted">
                          {selectedShipment.carrierName}
                        </Text>
                        <Card.Title as="h3" className="font-mono text-xl">
                          {formatTrackingCode(selectedShipment.trackingCode)}
                        </Card.Title>
                      </Stack>
                      <Inline space={2} align="center" className="flex-wrap">
                        <CopyButton
                          value={formatTrackingCode(selectedShipment.trackingCode)}
                          label="Copy code"
                          copiedLabel="Code copied"
                          className="min-h-9"
                        />
                        <CopyButton
                          value={selectedManifestJson}
                          label="Copy manifest JSON"
                          copiedLabel="Manifest copied"
                          variant="tertiary"
                          className="min-h-9"
                        />
                      </Inline>
                    </Inline>

                    <Inline space={2} verticalSpace={2} align="center" className="mt-2 flex-wrap">
                      <StatusBadge status={selectedShipment.status} />
                      <ModeBadge mode={selectedShipment.mode} />
                      <CargoBadge category={selectedShipment.cargoCategory} />
                      <Badge tone={deliveryPriorityMeta[selectedShipment.priority].tone}>
                        <Icon icon={ClockIcon} size="xs" />
                        <span>{deliveryPriorityMeta[selectedShipment.priority].label}</span>
                      </Badge>
                    </Inline>
                  </Card.Header>

                  <Card.Content className="p-4 sm:p-5">
                    <Stack space={5}>
                      {selectedShipment.status === 'exception' ? (
                        <Alert tone="danger" title="Delivery exception active">
                          <Stack space={2}>
                            <Text variant="body-small">
                              {shipmentStatusMeta.exception.description}
                            </Text>
                            {onReportException ? (
                              <Box>
                                <Button
                                  variant="danger"
                                  size="sm"
                                  className="min-h-9"
                                  onClick={() => onReportException(selectedShipment)}
                                >
                                  Report delivery issue
                                </Button>
                              </Box>
                            ) : null}
                          </Stack>
                        </Alert>
                      ) : null}

                      <Progress
                        label={`Shipment milestone (${shipmentStatusMeta[selectedShipment.status].label})`}
                        value={progressPercent}
                        showValue
                      />

                      <DescriptionList
                        layout="grid"
                        columns={2}
                        size="sm"
                        bordered
                        items={selectedDetails}
                      />

                      <Divider />

                      <Timeline items={selectedTimeline} ariaLabel="Shipment checkpoint history" />
                    </Stack>
                  </Card.Content>
                </Card>
              ) : null}
            </Box>
          </Grid>
        )}
      </Stack>
    </Region>
  )
}

/**
 * Interactive freight quote & volumetric weight calculator.
 * Computes billable weight, lead time, special-handling warnings, and copyable dispatch summaries.
 */
export function FreightQuoteCalculator({
  title = 'Freight Quote & Volumetric Calculator',
  subtitle = 'Simulate volumetric weight, carrier SLA tiers, and generate a formatted dispatch quote.',
  defaultCarrierName = 'Opala Express Cargo',
  defaultOriginPostalCode = '01310100',
  defaultDestinationPostalCode = '20040020',
  defaultMode = 'road',
  defaultCargoCategory = 'parcel',
  defaultPriority = 'express',
  onCreateQuote,
  className,
}: FreightQuoteCalculatorProps) {
  const headingId = useId()
  const [carrierName, setCarrierName] = useState(defaultCarrierName)
  const [originPostalCode, setOriginPostalCode] = useState(defaultOriginPostalCode)
  const [destinationPostalCode, setDestinationPostalCode] = useState(defaultDestinationPostalCode)
  const [mode, setMode] = useState<FreightMode>(defaultMode)
  const [cargoCategory, setCargoCategory] = useState<CargoCategory>(defaultCargoCategory)
  const [priority, setPriority] = useState<DeliveryPriority>(defaultPriority)
  const [actualWeightKg, setActualWeightKg] = useState(12.5)
  const [lengthCm, setLengthCm] = useState(60)
  const [widthCm, setWidthCm] = useState(40)
  const [heightCm, setHeightCm] = useState(50)
  const [declaredValue, setDeclaredValue] = useState(3200)
  const [confirmedAt, setConfirmedAt] = useState<string | null>(null)

  const quote = useMemo(
    () =>
      computeFreightQuote({
        carrierName,
        mode,
        cargoCategory,
        priority,
        originPostalCode,
        destinationPostalCode,
        actualWeightKg,
        lengthCm,
        widthCm,
        heightCm,
        declaredValue,
      }),
    [
      carrierName,
      mode,
      cargoCategory,
      priority,
      originPostalCode,
      destinationPostalCode,
      actualWeightKg,
      lengthCm,
      widthCm,
      heightCm,
      declaredValue,
    ],
  )

  const cargoMeta = cargoCategoryMeta[cargoCategory]
  const modeMeta = freightModeMeta[mode]
  const priorityMeta = deliveryPriorityMeta[priority]

  const quoteBreakdownItems = useMemo<DescriptionListItemData[]>(
    () => [
      {
        id: 'route',
        term: 'Corridor',
        details: `${formatPostalCode(originPostalCode)} → ${formatPostalCode(destinationPostalCode)}`,
      },
      {
        id: 'actual-weight',
        term: 'Actual weight',
        details: <Span className="tabular-nums">{formatCargoWeight(actualWeightKg)}</Span>,
      },
      {
        id: 'volumetric-weight',
        term: 'Volumetric weight (÷ 6000)',
        details: (
          <Span className="tabular-nums">{formatCargoWeight(quote.volumetricWeightKg)}</Span>
        ),
      },
      {
        id: 'billable-weight',
        term: 'Billable weight',
        details: (
          <Span className="font-semibold tabular-nums">
            {formatCargoWeight(quote.billableWeightKg)}
          </Span>
        ),
      },
      {
        id: 'sla',
        term: 'Target SLA window',
        details: `${priorityMeta.label} (${priorityMeta.slaHours}h)`,
      },
      {
        id: 'declared-value',
        term: 'Declared value',
        details: <Span className="tabular-nums">{formatLogisticsCurrency(declaredValue)}</Span>,
      },
    ],
    [
      originPostalCode,
      destinationPostalCode,
      actualWeightKg,
      quote.volumetricWeightKg,
      quote.billableWeightKg,
      priorityMeta,
      declaredValue,
    ],
  )

  const applyPreset = (preset: (typeof QUOTE_PRESETS)[number]) => {
    setMode(preset.mode)
    setCargoCategory(preset.cargoCategory)
    setPriority(preset.priority)
    setActualWeightKg(preset.weightKg)
    setLengthCm(preset.lengthCm)
    setWidthCm(preset.widthCm)
    setHeightCm(preset.heightCm)
    setDeclaredValue(preset.declaredValue)
    setConfirmedAt(null)
  }

  const handleConfirmQuote = () => {
    onCreateQuote?.(quote)
    setConfirmedAt(formatTrackingCode(quote.summary.trackingCode))
  }

  return (
    <Region aria-labelledby={headingId} className={cn('w-full', className)}>
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Heading id={headingId} level={2}>
                {title}
              </Heading>
              <Badge tone={modeMeta.tone}>{modeMeta.label}</Badge>
            </Inline>
            {subtitle ? (
              <Text variant="body-small" color="muted">
                {subtitle}
              </Text>
            ) : null}
          </Stack>

          <Inline space={2} verticalSpace={2} align="center" className="flex-wrap">
            {QUOTE_PRESETS.map((preset) => (
              <Button
                key={preset.id}
                variant="tertiary"
                size="sm"
                className="min-h-9"
                onClick={() => applyPreset(preset)}
              >
                {preset.label}
              </Button>
            ))}
          </Inline>
        </LandmarkHeader>

        <Grid columns={{ mobile: 1, desktop: 12 }} space={5}>
          <Box className="lg:col-span-6">
            <Card as="article" className="h-full">
              <Card.Header className="border-b border-am-border">
                <Card.Title as="h3">Shipment parameters</Card.Title>
                <Card.Description>
                  Configure postal corridor, handling compliance, and dimensional volume.
                </Card.Description>
              </Card.Header>
              <Card.Content className="p-4 sm:p-5">
                <Stack space={4}>
                  <Input
                    label="Carrier name"
                    value={carrierName}
                    onChange={(event) => {
                      setCarrierName(event.target.value)
                      setConfirmedAt(null)
                    }}
                  />

                  <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
                    <Input
                      label="Origin postal code (CEP)"
                      value={originPostalCode}
                      hint={`Formatted: ${formatPostalCode(originPostalCode)}`}
                      onChange={(event) => {
                        setOriginPostalCode(event.target.value)
                        setConfirmedAt(null)
                      }}
                    />
                    <Input
                      label="Destination postal code (CEP)"
                      value={destinationPostalCode}
                      hint={`Formatted: ${formatPostalCode(destinationPostalCode)}`}
                      onChange={(event) => {
                        setDestinationPostalCode(event.target.value)
                        setConfirmedAt(null)
                      }}
                    />
                  </Grid>

                  <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
                    <Select
                      label="Freight mode"
                      options={FREIGHT_MODE_OPTIONS}
                      value={mode}
                      onValueChange={(value) => {
                        if (value) {
                          setMode(value as FreightMode)
                          setConfirmedAt(null)
                        }
                      }}
                    />
                    <Select
                      label="Cargo category"
                      options={CARGO_CATEGORY_OPTIONS}
                      value={cargoCategory}
                      onValueChange={(value) => {
                        if (value) {
                          setCargoCategory(value as CargoCategory)
                          setConfirmedAt(null)
                        }
                      }}
                    />
                  </Grid>

                  <Stack space={2}>
                    <Text variant="body-small" className="font-medium text-am-foreground">
                      Delivery priority tier
                    </Text>
                    <Inline space={2} verticalSpace={2} className="flex-wrap">
                      {(Object.keys(deliveryPriorityMeta) as DeliveryPriority[]).map((tier) => {
                        const tierMeta = deliveryPriorityMeta[tier]
                        const isSelected = priority === tier

                        return (
                          <Button
                            key={tier}
                            variant={isSelected ? 'primary' : 'secondary'}
                            size="sm"
                            className="min-h-9"
                            aria-pressed={isSelected}
                            onClick={() => {
                              setPriority(tier)
                              setConfirmedAt(null)
                            }}
                          >
                            {tierMeta.label} ({tierMeta.slaHours}h)
                          </Button>
                        )
                      })}
                    </Inline>
                  </Stack>

                  <Grid columns={{ mobile: 2, tablet: 4 }} space={3}>
                    <Input
                      label="Actual weight (kg)"
                      type="number"
                      min={0.5}
                      step="0.5"
                      value={actualWeightKg}
                      onChange={(event) => {
                        setActualWeightKg(Number(event.target.value) || 0)
                        setConfirmedAt(null)
                      }}
                    />
                    <Input
                      label="Length (cm)"
                      type="number"
                      min={1}
                      value={lengthCm}
                      onChange={(event) => {
                        setLengthCm(Number(event.target.value) || 0)
                        setConfirmedAt(null)
                      }}
                    />
                    <Input
                      label="Width (cm)"
                      type="number"
                      min={1}
                      value={widthCm}
                      onChange={(event) => {
                        setWidthCm(Number(event.target.value) || 0)
                        setConfirmedAt(null)
                      }}
                    />
                    <Input
                      label="Height (cm)"
                      type="number"
                      min={1}
                      value={heightCm}
                      onChange={(event) => {
                        setHeightCm(Number(event.target.value) || 0)
                        setConfirmedAt(null)
                      }}
                    />
                  </Grid>

                  <Input
                    label="Declared cargo value (BRL)"
                    type="number"
                    min={0}
                    step="50"
                    value={declaredValue}
                    onChange={(event) => {
                      setDeclaredValue(Number(event.target.value) || 0)
                      setConfirmedAt(null)
                    }}
                  />

                  {cargoMeta.requiresSpecialHandling ? (
                    <Alert tone="warning" title="Special handling compliance required">
                      {cargoMeta.description} Certified carrier equipment and manifest verification
                      apply.
                    </Alert>
                  ) : null}
                </Stack>
              </Card.Content>
            </Card>
          </Box>

          <Box className="lg:col-span-6">
            <Card as="article" className="flex h-full min-h-[420px] flex-col">
              <Card.Header className="border-b border-am-border">
                <Inline space={2} align="center" className="justify-between">
                  <Stack space={1}>
                    <Card.Title as="h3">Estimated freight quote</Card.Title>
                    <Card.Description>{modeMeta.description}</Card.Description>
                  </Stack>
                  <CargoBadge category={cargoCategory} />
                </Inline>
              </Card.Header>

              <Card.Content className="flex-1 p-4 sm:p-5">
                <Stack space={4}>
                  <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
                    <DataCard
                      title="Total freight quote"
                      value={formatLogisticsCurrency(quote.summary.freightCost)}
                      description={`Ref: ${formatTrackingCode(quote.summary.trackingCode)}`}
                      icon={<Icon icon={CalculatorIcon} size="md" tone="primary" />}
                      variant="filled"
                      headingLevel="h3"
                    />
                    <DataCard
                      title="Estimated transit"
                      value={`${quote.summary.estimatedDays} day(s)`}
                      description={`${priorityMeta.label} • ${priorityMeta.slaHours}h SLA`}
                      icon={<Icon icon={ClockIcon} size="md" tone="primary" />}
                      variant="filled"
                      headingLevel="h3"
                    />
                  </Grid>

                  <DescriptionList
                    layout="horizontal"
                    size="sm"
                    bordered
                    striped
                    items={quoteBreakdownItems}
                  />

                  <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-3.5">
                    <Stack space={2}>
                      <Inline space={2} align="center" className="justify-between">
                        <Text variant="caption" className="font-semibold uppercase">
                          Dispatch summary preview
                        </Text>
                        <CopyButton
                          value={quote.dispatchSummaryText}
                          label="Copy quote summary"
                          copiedLabel="Summary copied"
                          className="min-h-9"
                        />
                      </Inline>
                      <pre className="overflow-x-auto font-mono text-xs leading-5 whitespace-pre-wrap text-am-foreground">
                        {quote.dispatchSummaryText}
                      </pre>
                    </Stack>
                  </Box>

                  {confirmedAt ? (
                    <Alert tone="success" title="Dispatch quote confirmed">
                      Quote reference <Span className="font-mono font-semibold">{confirmedAt}</Span>{' '}
                      is ready for carrier booking.
                    </Alert>
                  ) : null}
                </Stack>
              </Card.Content>

              <Card.Footer className="justify-between">
                <Text variant="caption" color="muted">
                  Billable weight uses max(actual, volumetric) per IATA/road standards.
                </Text>
                <Button
                  variant="primary"
                  className="min-h-9"
                  endIcon={<Icon icon={ArrowRightIcon} size="sm" />}
                  onClick={handleConfirmQuote}
                >
                  Confirm dispatch quote
                </Button>
              </Card.Footer>
            </Card>
          </Box>
        </Grid>
      </Stack>
    </Region>
  )
}

/**
 * Operations board for freight manifests with bucket filtering, special-handling badges,
 * live status advancement, exception flagging, and JSON manifest export.
 */
export function DispatchManifestBoard({
  title = 'Dispatch & Manifest Operations Board',
  subtitle = 'Monitor carrier manifests, manage special-handling loads, and advance transit milestones.',
  manifests,
  onAdvanceStatus,
  onFlagException,
  onInspectShipment,
  className,
}: DispatchManifestBoardProps) {
  const headingId = useId()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [statusMessage, setStatusMessage] = useState('')

  const boardMetrics = useMemo(() => {
    let activeCount = 0
    let specialCount = 0
    let totalWeightKg = 0

    for (const item of manifests) {
      totalWeightKg += item.weightKg
      if (!shipmentStatusMeta[item.status].isTerminal && item.status !== 'exception') {
        activeCount += 1
      }
      if (cargoCategoryMeta[item.cargoCategory].requiresSpecialHandling) {
        specialCount += 1
      }
    }

    return {
      total: manifests.length,
      activeCount,
      specialCount,
      totalWeightLabel: formatCargoWeight(totalWeightKg),
    }
  }, [manifests])

  const filteredBySearch = useMemo(() => {
    const queryToken = normalizeSearchToken(searchQuery)
    const rawLower = searchQuery.trim().toLowerCase()
    if (!rawLower) return manifests

    return manifests.filter((item) => {
      const codeMatch =
        queryToken.length > 0 && normalizeSearchToken(item.trackingCode).includes(queryToken)
      const carrierMatch = item.carrierName.toLowerCase().includes(rawLower)
      const routeMatch =
        item.originCity.toLowerCase().includes(rawLower) ||
        item.destinationCity.toLowerCase().includes(rawLower) ||
        item.originPostalCode.includes(rawLower) ||
        item.destinationPostalCode.includes(rawLower)
      return codeMatch || carrierMatch || routeMatch
    })
  }, [manifests, searchQuery])

  const renderManifestGrid = (items: readonly DispatchManifestItem[], emptyTitle: string) => {
    if (items.length === 0) {
      return (
        <EmptyState
          compact
          icon={<Icon icon={FileCheckIcon} size="md" />}
          title={emptyTitle}
          description="Try another filter tab or clear your manifest search query."
          action={
            searchQuery ? (
              <Button
                variant="secondary"
                size="sm"
                className="min-h-9"
                onClick={() => setSearchQuery('')}
              >
                Clear search
              </Button>
            ) : undefined
          }
        />
      )
    }

    return (
      <Grid columns={{ mobile: 1, desktop: 2 }} space={4}>
        {items.map((item) => {
          const nextStatus = resolveNextShipmentStatus(item.status)
          const formattedCode = formatTrackingCode(item.trackingCode)
          const requiresSpecial = cargoCategoryMeta[item.cargoCategory].requiresSpecialHandling
          const manifestJson = buildTrackingManifestPayload({
            trackingCode: item.trackingCode,
            status: item.status,
            mode: item.mode,
            cargoCategory: item.cargoCategory,
            originPostalCode: item.originPostalCode,
            destinationPostalCode: item.destinationPostalCode,
            weightKg: item.weightKg,
            checkpoints: item.checkpoints,
          })

          return (
            <Card key={item.id} as="article" className="flex flex-col justify-between">
              <Card.Header className="border-b border-am-border">
                <Inline space={2} align="center" className="justify-between">
                  <Stack space={0}>
                    <Text variant="caption" color="muted">
                      {item.carrierName}
                    </Text>
                    <Card.Title as="h3" className="font-mono text-base">
                      {formattedCode}
                    </Card.Title>
                  </Stack>
                  <StatusBadge status={item.status} />
                </Inline>

                <Inline space={2} verticalSpace={2} align="center" className="mt-2 flex-wrap">
                  <ModeBadge mode={item.mode} />
                  <CargoBadge category={item.cargoCategory} />
                  {requiresSpecial ? (
                    <Badge tone="warning" appearance="outline">
                      Special handling
                    </Badge>
                  ) : null}
                </Inline>
              </Card.Header>

              <Card.Content className="p-4">
                <DescriptionList
                  layout="grid"
                  columns={2}
                  size="sm"
                  items={[
                    {
                      id: 'route',
                      term: 'Route',
                      details: `${item.originCity} (${formatPostalCode(item.originPostalCode)}) → ${item.destinationCity} (${formatPostalCode(item.destinationPostalCode)})`,
                      span: 2,
                    },
                    {
                      id: 'weight',
                      term: 'Weight',
                      details: (
                        <Span className="tabular-nums">{formatCargoWeight(item.weightKg)}</Span>
                      ),
                    },
                    {
                      id: 'cost',
                      term: 'Freight fee',
                      details: (
                        <Span className="tabular-nums">
                          {formatLogisticsCurrency(item.freightCost)}
                        </Span>
                      ),
                    },
                    {
                      id: 'pickup',
                      term: 'Scheduled pickup',
                      details: (
                        <Time dateTime={item.scheduledPickupDateTime}>{item.scheduledPickup}</Time>
                      ),
                    },
                    {
                      id: 'eta',
                      term: 'ETA',
                      details: `${item.estimatedDays} day(s) • ${deliveryPriorityMeta[item.priority].label}`,
                    },
                  ]}
                />
              </Card.Content>

              <Card.Footer className="flex-wrap justify-between gap-2">
                <Inline space={2} verticalSpace={2} align="center" className="flex-wrap">
                  {nextStatus ? (
                    <Button
                      variant="primary"
                      size="sm"
                      className="min-h-9"
                      onClick={() => {
                        onAdvanceStatus?.(item.id, nextStatus)
                        setStatusMessage(
                          `Manifest ${formattedCode} updated to ${shipmentStatusMeta[nextStatus].label}.`,
                        )
                      }}
                    >
                      Advance to {shipmentStatusMeta[nextStatus].label}
                    </Button>
                  ) : null}

                  {!shipmentStatusMeta[item.status].isTerminal && item.status !== 'exception' ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="min-h-9"
                      onClick={() => {
                        onFlagException?.(item.id)
                        setStatusMessage(`Manifest ${formattedCode} flagged as delivery exception.`)
                      }}
                    >
                      Flag exception
                    </Button>
                  ) : null}
                </Inline>

                <Inline space={2} align="center" className="flex-wrap">
                  {onInspectShipment ? (
                    <Button
                      variant="tertiary"
                      size="sm"
                      className="min-h-9"
                      onClick={() => onInspectShipment(item)}
                    >
                      Inspect route
                    </Button>
                  ) : null}
                  <CopyButton
                    value={manifestJson}
                    label="Copy manifest JSON"
                    copiedLabel="Manifest copied"
                    variant="tertiary"
                    className="min-h-9"
                  />
                </Inline>
              </Card.Footer>
            </Card>
          )
        })}
      </Grid>
    )
  }

  const tabs: TabItem[] = useMemo(() => {
    const activeItems = filteredBySearch.filter(
      (item) => !shipmentStatusMeta[item.status].isTerminal && item.status !== 'exception',
    )
    const specialItems = filteredBySearch.filter(
      (item) => cargoCategoryMeta[item.cargoCategory].requiresSpecialHandling,
    )
    const exceptionItems = filteredBySearch.filter(
      (item) => item.status === 'exception' || item.status === 'returned',
    )

    return [
      {
        value: 'all',
        label: `All manifests (${filteredBySearch.length})`,
        content: renderManifestGrid(filteredBySearch, 'No manifests match your search'),
      },
      {
        value: 'active',
        label: `Active transit (${activeItems.length})`,
        content: renderManifestGrid(activeItems, 'No active transit manifests'),
      },
      {
        value: 'special',
        label: `Special handling (${specialItems.length})`,
        content: renderManifestGrid(specialItems, 'No special-handling manifests'),
      },
      {
        value: 'exceptions',
        label: `Exceptions & returns (${exceptionItems.length})`,
        content: renderManifestGrid(exceptionItems, 'No exceptions or returns'),
      },
    ]
  }, [filteredBySearch, onAdvanceStatus, onFlagException, onInspectShipment, searchQuery])

  return (
    <Region aria-labelledby={headingId} className={cn('w-full', className)}>
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Heading id={headingId} level={2}>
                {title}
              </Heading>
              <Badge tone="primary">{manifests.length} manifests</Badge>
            </Inline>
            {subtitle ? (
              <Text variant="body-small" color="muted">
                {subtitle}
              </Text>
            ) : null}
          </Stack>

          <Box className="w-full sm:w-80">
            <Input
              label="Filter manifests"
              placeholder="Search tracking code, carrier, or CEP"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              prefix={<Icon icon={SearchIcon} size="sm" />}
            />
          </Box>
        </LandmarkHeader>

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
          <DataCard
            title="Total manifests"
            value={boardMetrics.total}
            description="Scheduled and dispatched loads"
            icon={<Icon icon={FileCheckIcon} size="md" tone="primary" />}
            headingLevel="h3"
            optimizeOffscreen
          />
          <DataCard
            title="Active transit"
            value={boardMetrics.activeCount}
            description="In progress toward destination"
            icon={<Icon icon={TruckIcon} size="md" tone="primary" />}
            headingLevel="h3"
            optimizeOffscreen
          />
          <DataCard
            title="Special handling"
            value={boardMetrics.specialCount}
            description="Cold chain, hazardous, or bulk"
            icon={<Icon icon={ShieldAlertIcon} size="md" tone="warning" />}
            headingLevel="h3"
            optimizeOffscreen
          />
          <DataCard
            title="Total cargo weight"
            value={boardMetrics.totalWeightLabel}
            description="Consolidated gross payload"
            icon={<Icon icon={BoxIcon} size="md" tone="primary" />}
            headingLevel="h3"
            optimizeOffscreen
          />
        </Grid>

        <VisuallyHidden role="status" aria-live="polite">
          {statusMessage}
        </VisuallyHidden>

        <Tabs
          label="Dispatch manifest views"
          items={tabs}
          value={activeTab}
          onValueChange={setActiveTab}
        />
      </Stack>
    </Region>
  )
}
