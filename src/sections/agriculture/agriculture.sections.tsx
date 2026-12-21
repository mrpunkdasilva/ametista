import { useId, useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { DataCard } from '../../components/data-card/data-card'
import { Divider } from '../../components/divider/divider'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  AlertTriangleIcon,
  BarChartIcon,
  CalculatorIcon,
  CalendarIcon,
  CheckCircleIcon,
  CoffeeCupIcon,
  DatabaseIcon,
  DropletIcon,
  FileCheckIcon,
  FlowerIcon,
  GaugeIcon,
  LayersIcon,
  MapPinIcon,
  PackageIcon,
  RefreshCwIcon,
  SearchIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  SunIcon,
  TrendingUpIcon,
  TruckIcon,
  type IconComponent,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Select, type SelectOption } from '../../components/select/select'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import { cn } from '../../lib/cn'
import {
  Box,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Grid,
  Heading,
  Inline,
  Span,
  Stack,
  Text,
} from '../../primitives'
import {
  buildCooperativeLotPayload,
  buildHarvestSettlementSummary,
  calculateNetGrainWeight,
  commodityTypeMeta,
  cooperativeSettlementMeta,
  cropCycleStageMeta,
  formatAgricultureCurrency,
  formatCarRegistration,
  formatYieldRate,
  siloQualityGradeMeta,
  type CommodityType,
  type CooperativeSettlementStatus,
  type CropCycleStage,
  type CropLotDeliverySummary,
  type SiloLotQualityGrade,
} from '../../domains/agriculture'

const CROP_STAGE_ORDER: readonly CropCycleStage[] = [
  'soil-prep',
  'planting',
  'vegetative',
  'flowering',
  'harvesting',
  'post-harvest',
]

const COMMODITY_ORDER: readonly CommodityType[] = [
  'soybean',
  'corn',
  'coffee',
  'sugarcane',
  'cotton',
  'wheat',
]

const SETTLEMENT_STATUS_ORDER: readonly CooperativeSettlementStatus[] = [
  'pending-grading',
  'moisture-adjustment',
  'approved',
  'settled',
  'quarantined',
]

const QUALITY_GRADE_ORDER: readonly SiloLotQualityGrade[] = [
  'export-a',
  'standard-b',
  'industrial-c',
  'rejected',
]

const COMMODITY_ICONS: Record<CommodityType, IconComponent> = {
  soybean: FlowerIcon,
  corn: SunIcon,
  coffee: CoffeeCupIcon,
  sugarcane: LayersIcon,
  cotton: PackageIcon,
  wheat: TrendingUpIcon,
}

const STAGE_ICONS: Record<CropCycleStage, IconComponent> = {
  'soil-prep': LayersIcon,
  planting: CalendarIcon,
  vegetative: FlowerIcon,
  flowering: SunIcon,
  harvesting: TruckIcon,
  'post-harvest': DatabaseIcon,
}

function getStageStatusForIndex(stageIndex: number, currentIndex: number): TimelineItem['status'] {
  if (stageIndex < currentIndex) return 'completed'
  if (stageIndex === currentIndex) return 'current'
  return 'upcoming'
}

function getSettlementIcon(status: CooperativeSettlementStatus): IconComponent {
  switch (status) {
    case 'settled':
      return ShieldCheckIcon
    case 'approved':
      return CheckCircleIcon
    case 'moisture-adjustment':
      return DropletIcon
    case 'quarantined':
      return ShieldAlertIcon
    case 'pending-grading':
      return GaugeIcon
  }
}

export interface CropPlotRecord {
  id: string
  plotName: string
  farmName: string
  municipality: string
  carRegistration: string
  commodity: CommodityType
  stage: CropCycleStage
  areaHectares: number
  estimatedTotalKg: number
  pricePerBag: number
  moistureReadingPercent: number
  lastScoutedAt: string
}

export interface CropCycleOverviewSectionProps {
  title?: string
  subtitle?: string
  seasonLabel?: string
  plots: readonly CropPlotRecord[]
  defaultSelectedPlotId?: string
  onSelectPlot?: (plot: CropPlotRecord) => void
  onAdvanceStage?: (plotId: string, nextStage: CropCycleStage) => void
  className?: string
}

/**
 * Executive crop phenology and plot productivity section with stage filtering,
 * KPI summary cards, and an interactive milestone timeline.
 */
export function CropCycleOverviewSection({
  title = 'Crop Cycle & Field Phenology',
  subtitle = 'Monitor plot readiness, projected productivity per hectare, and phenological milestones across cooperative farms.',
  seasonLabel = '2025/2026 Harvest',
  plots,
  defaultSelectedPlotId,
  onSelectPlot,
  onAdvanceStage,
  className,
}: CropCycleOverviewSectionProps) {
  const headingId = useId()
  const [plotRecords, setPlotRecords] = useState<readonly CropPlotRecord[]>(plots)
  const [prevPlots, setPrevPlots] = useState<readonly CropPlotRecord[]>(plots)
  if (plots !== prevPlots) {
    setPrevPlots(plots)
    setPlotRecords(plots)
  }
  const [stageFilter, setStageFilter] = useState<CropCycleStage | 'all'>('all')
  const [selectedPlotId, setSelectedPlotId] = useState<string>(
    defaultSelectedPlotId ?? plots[0]?.id ?? '',
  )
  const [statusMessage, setStatusMessage] = useState<string>('')

  const filteredPlots = useMemo(() => {
    if (stageFilter === 'all') return plotRecords
    return plotRecords.filter((plot) => plot.stage === stageFilter)
  }, [plotRecords, stageFilter])

  const selectedPlot = useMemo(() => {
    return (
      filteredPlots.find((plot) => plot.id === selectedPlotId) ??
      plotRecords.find((plot) => plot.id === selectedPlotId) ??
      filteredPlots[0] ??
      plotRecords[0]
    )
  }, [filteredPlots, plotRecords, selectedPlotId])

  const kpis = useMemo(() => {
    let totalHectares = 0
    let totalEstimatedKg = 0
    let totalEstimatedRevenue = 0
    let harvestReadyCount = 0

    for (const plot of plotRecords) {
      const commodityMeta = commodityTypeMeta[plot.commodity]
      totalHectares += plot.areaHectares
      totalEstimatedKg += plot.estimatedTotalKg
      const estimatedBags = plot.estimatedTotalKg / commodityMeta.standardBagKg
      totalEstimatedRevenue += estimatedBags * plot.pricePerBag
      if (plot.stage === 'harvesting' || plot.stage === 'post-harvest') {
        harvestReadyCount += 1
      }
    }

    const primaryBagKg = plotRecords[0]
      ? commodityTypeMeta[plotRecords[0].commodity].standardBagKg
      : 60

    return {
      totalHectares,
      totalEstimatedKg,
      totalEstimatedRevenue,
      harvestReadyCount,
      averageYield: formatYieldRate(totalEstimatedKg, totalHectares, primaryBagKg),
    }
  }, [plotRecords])

  const selectedTimelineItems = useMemo<TimelineItem[]>(() => {
    if (!selectedPlot) return []
    const currentStep = cropCycleStageMeta[selectedPlot.stage].stepIndex

    return CROP_STAGE_ORDER.map((stage) => {
      const meta = cropCycleStageMeta[stage]
      const StageIcon = STAGE_ICONS[stage]
      const status = getStageStatusForIndex(meta.stepIndex, currentStep)

      return {
        id: `${selectedPlot.id}-${stage}`,
        title: meta.label,
        description: meta.description,
        status,
        icon: <StageIcon aria-hidden="true" className="size-4" />,
        timestamp:
          status === 'current'
            ? `Active · ${selectedPlot.lastScoutedAt}`
            : status === 'completed'
              ? 'Completed'
              : 'Scheduled',
      }
    })
  }, [selectedPlot])

  const handleSelectPlot = (plot: CropPlotRecord) => {
    setSelectedPlotId(plot.id)
    setStatusMessage(`Inspecting phenology timeline for ${plot.plotName}.`)
    onSelectPlot?.(plot)
  }

  const handleAdvanceStage = (plot: CropPlotRecord) => {
    const currentIndex = CROP_STAGE_ORDER.indexOf(plot.stage)
    if (currentIndex < 0 || currentIndex >= CROP_STAGE_ORDER.length - 1) return
    const nextStage = CROP_STAGE_ORDER[currentIndex + 1]

    setPlotRecords((prev) =>
      prev.map((item) => (item.id === plot.id ? { ...item, stage: nextStage } : item)),
    )
    setSelectedPlotId(plot.id)
    setStatusMessage(`${plot.plotName} advanced to ${cropCycleStageMeta[nextStage].label}.`)
    onAdvanceStage?.(plot.id, nextStage)
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'w-full rounded-am-xl border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={6}>
        <header className="flex flex-col gap-4 border-b border-am-border pb-5 lg:flex-row lg:items-end lg:justify-between">
          <Stack space={2}>
            <Inline space={2} align="center" wrap>
              <Badge tone="primary">{seasonLabel}</Badge>
              <Badge tone="neutral">{plotRecords.length} active plots</Badge>
            </Inline>
            <Heading id={headingId} level={2} variant="title-2">
              {title}
            </Heading>
            <Text color="muted" className="max-w-2xl">
              {subtitle}
            </Text>
          </Stack>

          <Inline space={2} wrap role="group" aria-label="Filter plots by crop cycle stage">
            <Button
              type="button"
              size="sm"
              variant={stageFilter === 'all' ? 'primary' : 'tertiary'}
              aria-pressed={stageFilter === 'all'}
              onClick={() => setStageFilter('all')}
              className="min-h-9"
            >
              All stages
            </Button>
            {CROP_STAGE_ORDER.map((stage) => (
              <Button
                key={stage}
                type="button"
                size="sm"
                variant={stageFilter === stage ? 'primary' : 'tertiary'}
                aria-pressed={stageFilter === stage}
                onClick={() => setStageFilter(stage)}
                className="min-h-9"
              >
                {cropCycleStageMeta[stage].label}
              </Button>
            ))}
          </Inline>
        </header>

        <Grid columns={4} space={4} className="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
          <DataCard
            headingLevel="h3"
            optimizeOffscreen
            title="Cultivated area"
            value={`${kpis.totalHectares.toLocaleString('en-US')} ha`}
            description="CAR-verified cooperative acreage"
            icon={<MapPinIcon aria-hidden="true" className="size-4" />}
          />
          <DataCard
            headingLevel="h3"
            optimizeOffscreen
            title="Projected yield"
            value={kpis.averageYield}
            delta={{ value: '+4.2%', direction: 'up', label: 'vs. 5-yr baseline' }}
            icon={<TrendingUpIcon aria-hidden="true" className="size-4" />}
          />
          <DataCard
            headingLevel="h3"
            optimizeOffscreen
            title="Harvest-ready plots"
            value={`${kpis.harvestReadyCount} / ${plotRecords.length}`}
            description="Active combine or silo intake"
            icon={<TruckIcon aria-hidden="true" className="size-4" />}
          />
          <DataCard
            headingLevel="h3"
            optimizeOffscreen
            title="Estimated harvest value"
            value={formatAgricultureCurrency(kpis.totalEstimatedRevenue)}
            description="Gross spot valuation"
            icon={<BarChartIcon aria-hidden="true" className="size-4" />}
          />
        </Grid>

        <div role="status" aria-live="polite" className="min-h-5 text-xs text-am-muted">
          {statusMessage}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {filteredPlots.length === 0 ? (
              <EmptyState
                icon={<FlowerIcon aria-hidden="true" className="size-6" />}
                title="No plots in this phenology stage"
                description="Select another stage filter to review planted plots and projected yields."
                action={
                  <Button
                    type="button"
                    variant="tertiary"
                    onClick={() => setStageFilter('all')}
                    className="min-h-9"
                  >
                    Show all stages
                  </Button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {filteredPlots.map((plot) => {
                  const commodityMeta = commodityTypeMeta[plot.commodity]
                  const stageMeta = cropCycleStageMeta[plot.stage]
                  const CommodityIcon = COMMODITY_ICONS[plot.commodity]
                  const isSelected = selectedPlot?.id === plot.id
                  const isFinalStage = plot.stage === 'post-harvest'
                  const yieldLabel = formatYieldRate(
                    plot.estimatedTotalKg,
                    plot.areaHectares,
                    commodityMeta.standardBagKg,
                  )

                  return (
                    <Card
                      key={plot.id}
                      as="article"
                      variant={isSelected ? 'elevated' : 'outlined'}
                      className={cn(
                        'motion-safe:transition-colors',
                        isSelected && 'border-am-primary ring-1 ring-am-primary/25',
                      )}
                    >
                      <Card.Header>
                        <Inline space={2} align="center" className="justify-between">
                          <Badge tone={commodityMeta.tone}>
                            <CommodityIcon aria-hidden="true" className="size-3.5" />
                            <span>{commodityMeta.label}</span>
                          </Badge>
                          <Badge tone={stageMeta.tone}>
                            {plot.stage === 'harvesting' ? (
                              <Span
                                aria-hidden="true"
                                className="size-2 rounded-am-full bg-current motion-safe:animate-pulse"
                              />
                            ) : null}
                            <span>{stageMeta.label}</span>
                          </Badge>
                        </Inline>
                        <Card.Title as="h3" className="mt-1">
                          {plot.plotName}
                        </Card.Title>
                        <Card.Description>
                          {plot.farmName} · {plot.municipality}
                        </Card.Description>
                      </Card.Header>

                      <Card.Content>
                        <DescriptionList className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                          <Box>
                            <DescriptionTerm className="text-am-muted">Area</DescriptionTerm>
                            <DescriptionDetails className="font-semibold text-am-foreground tabular-nums">
                              {plot.areaHectares} ha
                            </DescriptionDetails>
                          </Box>
                          <Box>
                            <DescriptionTerm className="text-am-muted">
                              Productivity
                            </DescriptionTerm>
                            <DescriptionDetails className="font-semibold text-am-foreground tabular-nums">
                              {yieldLabel}
                            </DescriptionDetails>
                          </Box>
                          <Box>
                            <DescriptionTerm className="text-am-muted">Moisture</DescriptionTerm>
                            <DescriptionDetails className="font-semibold text-am-foreground tabular-nums">
                              {plot.moistureReadingPercent}% (max {commodityMeta.maxMoisturePercent}
                              %)
                            </DescriptionDetails>
                          </Box>
                          <Box>
                            <DescriptionTerm className="text-am-muted">Unit price</DescriptionTerm>
                            <DescriptionDetails className="font-semibold text-am-foreground tabular-nums">
                              {formatAgricultureCurrency(plot.pricePerBag)}
                            </DescriptionDetails>
                          </Box>
                        </DescriptionList>
                        <Text variant="caption" className="mt-3 block truncate font-mono">
                          CAR: {formatCarRegistration(plot.carRegistration)}
                        </Text>
                      </Card.Content>

                      <Card.Footer className="justify-between">
                        <Button
                          type="button"
                          size="sm"
                          variant={isSelected ? 'primary' : 'secondary'}
                          aria-pressed={isSelected}
                          onClick={() => handleSelectPlot(plot)}
                          className="min-h-9"
                        >
                          {isSelected ? 'Inspecting cycle' : 'Inspect cycle'}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="tertiary"
                          disabled={isFinalStage}
                          onClick={() => handleAdvanceStage(plot)}
                          className="min-h-9"
                        >
                          {isFinalStage ? 'In storage' : 'Advance stage'}
                        </Button>
                      </Card.Footer>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            {selectedPlot ? (
              <Card as="article" variant="filled" className="h-full">
                <Card.Header>
                  <Inline space={2} align="center" className="justify-between">
                    <Card.Eyebrow>Phenology Timeline</Card.Eyebrow>
                    <Badge tone={cropCycleStageMeta[selectedPlot.stage].tone}>
                      {cropCycleStageMeta[selectedPlot.stage].label}
                    </Badge>
                  </Inline>
                  <Card.Title as="h3">{selectedPlot.plotName}</Card.Title>
                  <Card.Description>
                    {cropCycleStageMeta[selectedPlot.stage].description}
                  </Card.Description>
                </Card.Header>
                <Card.Content>
                  <Timeline
                    variant="milestone"
                    ariaLabel={`${selectedPlot.plotName} crop cycle stages`}
                    items={selectedTimelineItems}
                  />
                </Card.Content>
              </Card>
            ) : null}
          </div>
        </div>
      </Stack>
    </section>
  )
}

export interface WeighbridgePreset {
  id: string
  label: string
  values: CropLotDeliverySummary
}

export const DEFAULT_WEIGHBRIDGE_PRESETS: readonly WeighbridgePreset[] = [
  {
    id: 'soybean-clean',
    label: 'Soybean Truck 30t',
    values: {
      lotCode: 'LOT-2026-104',
      cooperativeName: 'Coamo Agroindustrial',
      producerName: 'Fazenda Boa Vista',
      carRegistration: 'pr41152000123456789abcdef0123456789abcdef',
      commodity: 'soybean',
      stage: 'post-harvest',
      settlementStatus: 'approved',
      qualityGrade: 'export-a',
      grossWeightKg: 30000,
      moisturePercent: 13.5,
      impurityPercent: 0.5,
      pricePerBag: 136,
    },
  },
  {
    id: 'corn-humid',
    label: 'Humid Corn Lot',
    values: {
      lotCode: 'LOT-2026-219',
      cooperativeName: 'Cooperativa Agrícola Centro-Oeste',
      producerName: 'Sítio Primavera',
      carRegistration: 'mt5107925a1b2c3d4e5f60718293a4b5c6d7e8f90',
      commodity: 'corn',
      stage: 'harvesting',
      settlementStatus: 'moisture-adjustment',
      qualityGrade: 'standard-b',
      grossWeightKg: 24500,
      moisturePercent: 18.2,
      impurityPercent: 1.5,
      pricePerBag: 68.5,
    },
  },
  {
    id: 'coffee-arabica',
    label: 'Arabica Coffee Export',
    values: {
      lotCode: 'LOT-2026-308',
      cooperativeName: 'Cooxupé Sul de Minas',
      producerName: 'Fazenda Alto da Serra',
      carRegistration: 'mg3127701fedcba9876543210fedcba9876543210',
      commodity: 'coffee',
      stage: 'post-harvest',
      settlementStatus: 'settled',
      qualityGrade: 'export-a',
      grossWeightKg: 12000,
      moisturePercent: 11.4,
      impurityPercent: 0.3,
      pricePerBag: 1480,
    },
  },
]

export interface GrainWeighbridgeCalculatorSectionProps {
  title?: string
  subtitle?: string
  initialValues?: Partial<CropLotDeliverySummary>
  presets?: readonly WeighbridgePreset[]
  onRegisterLot?: (summary: CropLotDeliverySummary, payloadJson: string) => void
  className?: string
}

const DEFAULT_WEIGHBRIDGE_VALUES: CropLotDeliverySummary = DEFAULT_WEIGHBRIDGE_PRESETS[0].values

/**
 * Interactive weighbridge and silo intake calculator computing moisture/impurity discounts,
 * standardized bag counts, CAR traceability payloads, and cooperative settlement summaries.
 */
export function GrainWeighbridgeCalculatorSection({
  title = 'Weighbridge & Silo Intake Calculator',
  subtitle = 'Compute impurity and excess-moisture discounts, inspect CAR traceability payloads, and estimate cooperative settlement proceeds.',
  initialValues,
  presets = DEFAULT_WEIGHBRIDGE_PRESETS,
  onRegisterLot,
  className,
}: GrainWeighbridgeCalculatorSectionProps) {
  const headingId = useId()
  const baseValues = useMemo<CropLotDeliverySummary>(
    () => ({ ...DEFAULT_WEIGHBRIDGE_VALUES, ...initialValues }),
    [initialValues],
  )

  const [form, setForm] = useState<CropLotDeliverySummary>(baseValues)
  const [activePresetId, setActivePresetId] = useState<string | null>(presets[0]?.id ?? null)
  const [registrationNotice, setRegistrationNotice] = useState<string>('')

  const commodityMeta = commodityTypeMeta[form.commodity]
  const gradeMeta = siloQualityGradeMeta[form.qualityGrade]
  const settlementMeta = cooperativeSettlementMeta[form.settlementStatus]
  const formattedCar = useMemo(
    () => formatCarRegistration(form.carRegistration),
    [form.carRegistration],
  )

  const weights = useMemo(
    () =>
      calculateNetGrainWeight(
        form.grossWeightKg,
        form.moisturePercent,
        commodityMeta.maxMoisturePercent,
        form.impurityPercent,
      ),
    [
      form.grossWeightKg,
      form.moisturePercent,
      commodityMeta.maxMoisturePercent,
      form.impurityPercent,
    ],
  )

  const totalBags = useMemo(
    () => Number((weights.netWeightKg / commodityMeta.standardBagKg).toFixed(2)),
    [weights.netWeightKg, commodityMeta.standardBagKg],
  )

  const estimatedSettlement = useMemo(
    () => totalBags * Math.max(0, form.pricePerBag),
    [totalBags, form.pricePerBag],
  )

  const lotPayloadJson = useMemo(
    () =>
      buildCooperativeLotPayload({
        lotCode: form.lotCode,
        cooperativeName: form.cooperativeName,
        carRegistration: form.carRegistration,
        commodity: form.commodity,
        qualityGrade: form.qualityGrade,
        settlementStatus: form.settlementStatus,
        netWeightKg: weights.netWeightKg,
        totalBags,
      }),
    [form, weights.netWeightKg, totalBags],
  )

  const settlementSummaryText = useMemo(() => buildHarvestSettlementSummary(form), [form])

  const commodityOptions = useMemo<SelectOption[]>(
    () =>
      COMMODITY_ORDER.map((commodity) => ({
        value: commodity,
        label: `${commodityTypeMeta[commodity].label} (${commodityTypeMeta[commodity].unitLabel})`,
      })),
    [],
  )

  const gradeOptions = useMemo<SelectOption[]>(
    () =>
      QUALITY_GRADE_ORDER.map((grade) => ({
        value: grade,
        label: siloQualityGradeMeta[grade].label,
      })),
    [],
  )

  const settlementOptions = useMemo<SelectOption[]>(
    () =>
      SETTLEMENT_STATUS_ORDER.map((status) => ({
        value: status,
        label: cooperativeSettlementMeta[status].label,
      })),
    [],
  )

  const excessMoisture = Math.max(0, form.moisturePercent - commodityMeta.maxMoisturePercent)
  const isQuarantinedOrRejected =
    form.qualityGrade === 'rejected' || form.settlementStatus === 'quarantined'

  const handleApplyPreset = (preset: WeighbridgePreset) => {
    setForm(preset.values)
    setActivePresetId(preset.id)
    setRegistrationNotice(`Loaded preset: ${preset.label}.`)
  }

  const handleReset = () => {
    setForm(baseValues)
    setActivePresetId(presets[0]?.id ?? null)
    setRegistrationNotice('Weighbridge values restored to defaults.')
  }

  const handleRegisterLot = () => {
    onRegisterLot?.(form, lotPayloadJson)
    setRegistrationNotice(
      `Lot ${form.lotCode.trim().toUpperCase()} queued for ${settlementMeta.label.toLowerCase()} (${weights.netWeightKg} kg net).`,
    )
  }

  const tabItems: TabItem[] = [
    {
      value: 'summary',
      label: 'Settlement summary',
      content: (
        <Stack space={3}>
          <pre className="overflow-x-auto rounded-am-md border border-am-border bg-am-surface-muted p-3 font-mono text-xs leading-relaxed text-am-foreground whitespace-pre-wrap">
            {settlementSummaryText}
          </pre>
          <Inline space={2} align="center" className="justify-end">
            <CopyButton
              value={settlementSummaryText}
              label="Copy summary"
              copiedLabel="Summary copied"
              className="min-h-9"
            />
          </Inline>
        </Stack>
      ),
    },
    {
      value: 'payload',
      label: 'Traceability JSON',
      content: (
        <Stack space={3}>
          <pre className="overflow-x-auto rounded-am-md border border-am-border bg-am-surface-muted p-3 font-mono text-xs leading-relaxed text-am-foreground break-all whitespace-pre-wrap">
            {lotPayloadJson}
          </pre>
          <Inline space={2} align="center" className="justify-end">
            <CopyButton
              value={lotPayloadJson}
              label="Copy JSON payload"
              copiedLabel="JSON copied"
              className="min-h-9"
            />
          </Inline>
        </Stack>
      ),
    },
  ]

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'w-full rounded-am-xl border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={6}>
        <header className="flex flex-col gap-4 border-b border-am-border pb-5 lg:flex-row lg:items-end lg:justify-between">
          <Stack space={2}>
            <Inline space={2} align="center">
              <Badge tone="primary">
                <CalculatorIcon aria-hidden="true" className="size-3.5" />
                <span>Cooperative Weighbridge</span>
              </Badge>
              <Badge tone={commodityMeta.tone}>
                Max moisture {commodityMeta.maxMoisturePercent}%
              </Badge>
            </Inline>
            <Heading id={headingId} level={2} variant="title-2">
              {title}
            </Heading>
            <Text color="muted" className="max-w-2xl">
              {subtitle}
            </Text>
          </Stack>

          <Inline space={2} wrap role="group" aria-label="Sample weighbridge presets">
            {presets.map((preset) => (
              <Button
                key={preset.id}
                type="button"
                size="sm"
                variant={activePresetId === preset.id ? 'primary' : 'tertiary'}
                aria-pressed={activePresetId === preset.id}
                onClick={() => handleApplyPreset(preset)}
                className="min-h-9"
              >
                {preset.label}
              </Button>
            ))}
          </Inline>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card as="article" variant="outlined" className="lg:col-span-7">
            <Card.Header>
              <Card.Title as="h3">Weighbridge & Lab Parameters</Card.Title>
              <Card.Description>
                Adjust scale readings and laboratory classification to preview net intake weight in
                real time.
              </Card.Description>
            </Card.Header>
            <Card.Content>
              <Stack space={4}>
                <Grid columns={2} space={4} className="grid-cols-1 sm:grid-cols-2">
                  <Input
                    label="Cooperative name"
                    value={form.cooperativeName}
                    onChange={(event) => {
                      setActivePresetId(null)
                      setForm((prev) => ({ ...prev, cooperativeName: event.target.value }))
                    }}
                  />
                  <Input
                    label="Lot code"
                    value={form.lotCode}
                    onChange={(event) => {
                      setActivePresetId(null)
                      setForm((prev) => ({ ...prev, lotCode: event.target.value }))
                    }}
                  />
                </Grid>

                <Grid columns={2} space={4} className="grid-cols-1 sm:grid-cols-2">
                  <Input
                    label="Producer / farm"
                    value={form.producerName}
                    onChange={(event) => {
                      setActivePresetId(null)
                      setForm((prev) => ({ ...prev, producerName: event.target.value }))
                    }}
                  />
                  <Input
                    label="CAR registration"
                    value={form.carRegistration}
                    hint={`Formatted: ${formattedCar}`}
                    onChange={(event) => {
                      setActivePresetId(null)
                      setForm((prev) => ({ ...prev, carRegistration: event.target.value }))
                    }}
                  />
                </Grid>

                <Grid columns={3} space={4} className="grid-cols-1 sm:grid-cols-3">
                  <Select
                    label="Commodity"
                    options={commodityOptions}
                    value={form.commodity}
                    onValueChange={(value) => {
                      if (!value) return
                      setActivePresetId(null)
                      setForm((prev) => ({ ...prev, commodity: value as CommodityType }))
                    }}
                  />
                  <Select
                    label="Quality grade"
                    options={gradeOptions}
                    value={form.qualityGrade}
                    onValueChange={(value) => {
                      if (!value) return
                      setActivePresetId(null)
                      setForm((prev) => ({
                        ...prev,
                        qualityGrade: value as SiloLotQualityGrade,
                      }))
                    }}
                  />
                  <Select
                    label="Settlement status"
                    options={settlementOptions}
                    value={form.settlementStatus}
                    onValueChange={(value) => {
                      if (!value) return
                      setActivePresetId(null)
                      setForm((prev) => ({
                        ...prev,
                        settlementStatus: value as CooperativeSettlementStatus,
                      }))
                    }}
                  />
                </Grid>

                <Grid columns={4} space={4} className="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
                  <Input
                    label="Gross weight (kg)"
                    type="number"
                    min={0}
                    step={100}
                    value={form.grossWeightKg}
                    onChange={(event) => {
                      setActivePresetId(null)
                      setForm((prev) => ({
                        ...prev,
                        grossWeightKg: Number(event.target.value) || 0,
                      }))
                    }}
                  />
                  <Input
                    label="Moisture (%)"
                    type="number"
                    min={0}
                    max={99}
                    step={0.1}
                    value={form.moisturePercent}
                    hint={`Ceiling: ${commodityMeta.maxMoisturePercent}%`}
                    onChange={(event) => {
                      setActivePresetId(null)
                      setForm((prev) => ({
                        ...prev,
                        moisturePercent: Number(event.target.value) || 0,
                      }))
                    }}
                  />
                  <Input
                    label="Impurity (%)"
                    type="number"
                    min={0}
                    max={100}
                    step={0.1}
                    value={form.impurityPercent}
                    onChange={(event) => {
                      setActivePresetId(null)
                      setForm((prev) => ({
                        ...prev,
                        impurityPercent: Number(event.target.value) || 0,
                      }))
                    }}
                  />
                  <Input
                    label={`Price / ${commodityMeta.unitLabel}`}
                    type="number"
                    min={0}
                    step={1}
                    value={form.pricePerBag}
                    onChange={(event) => {
                      setActivePresetId(null)
                      setForm((prev) => ({
                        ...prev,
                        pricePerBag: Number(event.target.value) || 0,
                      }))
                    }}
                  />
                </Grid>
              </Stack>
            </Card.Content>
          </Card>

          <Card as="article" variant="filled" className="lg:col-span-5">
            <Card.Header>
              <Inline space={2} align="center" wrap>
                <Badge tone={gradeMeta.tone}>{gradeMeta.label}</Badge>
                <Badge tone={settlementMeta.tone}>{settlementMeta.label}</Badge>
              </Inline>
              <Card.Title as="h3">Net Weight & Settlement Breakdown</Card.Title>
              <Card.Description>{settlementMeta.description}</Card.Description>
            </Card.Header>

            <Card.Content>
              <Stack space={4}>
                {isQuarantinedOrRejected ? (
                  <Alert tone="danger" title="Intake blocked for standard storage">
                    {form.qualityGrade === 'rejected'
                      ? siloQualityGradeMeta.rejected.description
                      : cooperativeSettlementMeta.quarantined.description}
                  </Alert>
                ) : excessMoisture > 0 ? (
                  <Alert
                    tone="warning"
                    title={`Excess moisture (+${excessMoisture.toFixed(1)}% above ${commodityMeta.maxMoisturePercent}% ceiling)`}
                  >
                    Drying discount of {weights.moistureDiscountKg.toLocaleString('en-US')} kg
                    applied before silo credit.
                  </Alert>
                ) : (
                  <Alert tone="success" title="Moisture within storage threshold">
                    Lot meets {commodityMeta.label.toLowerCase()} storage ceiling of{' '}
                    {commodityMeta.maxMoisturePercent}% with zero drying discount.
                  </Alert>
                )}

                <DescriptionList className="grid grid-cols-2 gap-3 rounded-am-lg border border-am-border bg-am-surface p-4 text-sm">
                  <Box>
                    <DescriptionTerm className="text-xs text-am-muted">
                      Gross weight
                    </DescriptionTerm>
                    <DescriptionDetails className="font-semibold text-am-foreground tabular-nums">
                      {weights.grossWeightKg.toLocaleString('en-US')} kg
                    </DescriptionDetails>
                  </Box>
                  <Box>
                    <DescriptionTerm className="text-xs text-am-muted">
                      Impurity discount
                    </DescriptionTerm>
                    <DescriptionDetails className="font-semibold text-am-warning tabular-nums">
                      -{weights.impurityDiscountKg.toLocaleString('en-US')} kg
                    </DescriptionDetails>
                  </Box>
                  <Box>
                    <DescriptionTerm className="text-xs text-am-muted">
                      Moisture discount
                    </DescriptionTerm>
                    <DescriptionDetails className="font-semibold text-am-warning tabular-nums">
                      -{weights.moistureDiscountKg.toLocaleString('en-US')} kg
                    </DescriptionDetails>
                  </Box>
                  <Box>
                    <DescriptionTerm className="text-xs text-am-muted">
                      Net credited weight
                    </DescriptionTerm>
                    <DescriptionDetails className="text-base font-bold text-am-primary tabular-nums">
                      {weights.netWeightKg.toLocaleString('en-US')} kg
                    </DescriptionDetails>
                  </Box>
                  <Box>
                    <DescriptionTerm className="text-xs text-am-muted">
                      Converted units
                    </DescriptionTerm>
                    <DescriptionDetails className="font-semibold text-am-foreground tabular-nums">
                      {totalBags} x {commodityMeta.unitLabel}
                    </DescriptionDetails>
                  </Box>
                  <Box>
                    <DescriptionTerm className="text-xs text-am-muted">
                      Estimated settlement
                    </DescriptionTerm>
                    <DescriptionDetails className="text-base font-bold text-am-success tabular-nums">
                      {formatAgricultureCurrency(estimatedSettlement)}
                    </DescriptionDetails>
                  </Box>
                </DescriptionList>

                <Divider />

                <Tabs label="Weighbridge export formats" defaultValue="summary" items={tabItems} />
              </Stack>
            </Card.Content>

            <Card.Footer className="flex-wrap justify-between">
              <Inline space={2} wrap>
                <Button
                  type="button"
                  variant="primary"
                  onClick={handleRegisterLot}
                  startIcon={<FileCheckIcon aria-hidden="true" className="size-4" />}
                  className="min-h-9"
                >
                  Register lot intake
                </Button>
                <Button
                  type="button"
                  variant="tertiary"
                  onClick={handleReset}
                  startIcon={<RefreshCwIcon aria-hidden="true" className="size-4" />}
                  className="min-h-9"
                >
                  Reset defaults
                </Button>
              </Inline>
              <div role="status" aria-live="polite" className="text-xs font-medium text-am-primary">
                {registrationNotice}
              </div>
            </Card.Footer>
          </Card>
        </div>
      </Stack>
    </section>
  )
}

export interface CooperativeSettlementBoardSectionProps {
  title?: string
  subtitle?: string
  lots: readonly CropLotDeliverySummary[]
  onUpdateSettlementStatus?: (lotCode: string, nextStatus: CooperativeSettlementStatus) => void
  className?: string
}

/**
 * Interactive cooperative silo reception and settlement board for filtering crop lots,
 * auditing net weights and grades, and executing status transitions.
 */
export function CooperativeSettlementBoardSection({
  title = 'Cooperative Silo Intake & Settlement Board',
  subtitle = 'Filter delivered grain lots by commodity or settlement stage, verify CAR traceability, and approve or quarantine intake.',
  lots,
  onUpdateSettlementStatus,
  className,
}: CooperativeSettlementBoardSectionProps) {
  const headingId = useId()
  const [lotRecords, setLotRecords] = useState<readonly CropLotDeliverySummary[]>(lots)
  const [prevLots, setPrevLots] = useState<readonly CropLotDeliverySummary[]>(lots)
  if (lots !== prevLots) {
    setPrevLots(lots)
    setLotRecords(lots)
  }
  const [searchQuery, setSearchQuery] = useState('')
  const [commodityFilter, setCommodityFilter] = useState<CommodityType | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<CooperativeSettlementStatus | 'all'>('all')
  const [boardAnnouncement, setBoardAnnouncement] = useState('')

  const statusOptions = useMemo<SelectOption[]>(
    () => [
      { value: 'all', label: 'All settlement statuses' },
      ...SETTLEMENT_STATUS_ORDER.map((status) => ({
        value: status,
        label: cooperativeSettlementMeta[status].label,
      })),
    ],
    [],
  )

  const filteredLots = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return lotRecords.filter((lot) => {
      if (commodityFilter !== 'all' && lot.commodity !== commodityFilter) return false
      if (statusFilter !== 'all' && lot.settlementStatus !== statusFilter) return false
      if (!query) return true

      const formattedCar = formatCarRegistration(lot.carRegistration).toLowerCase()
      return (
        lot.lotCode.toLowerCase().includes(query) ||
        lot.producerName.toLowerCase().includes(query) ||
        lot.cooperativeName.toLowerCase().includes(query) ||
        formattedCar.includes(query)
      )
    })
  }, [lotRecords, searchQuery, commodityFilter, statusFilter])

  const boardTotals = useMemo(() => {
    let totalNetWeightKg = 0
    let totalSettlementValue = 0

    for (const lot of filteredLots) {
      const commodityMeta = commodityTypeMeta[lot.commodity]
      const weights = calculateNetGrainWeight(
        lot.grossWeightKg,
        lot.moisturePercent,
        commodityMeta.maxMoisturePercent,
        lot.impurityPercent,
      )
      totalNetWeightKg += weights.netWeightKg
      const bags = weights.netWeightKg / commodityMeta.standardBagKg
      totalSettlementValue += bags * Math.max(0, lot.pricePerBag)
    }

    return {
      totalNetWeightKg: Number(totalNetWeightKg.toFixed(2)),
      totalSettlementValue,
    }
  }, [filteredLots])

  const handleTransitionStatus = (lotCode: string, nextStatus: CooperativeSettlementStatus) => {
    setLotRecords((prev) =>
      prev.map((lot) => (lot.lotCode === lotCode ? { ...lot, settlementStatus: nextStatus } : lot)),
    )
    setBoardAnnouncement(
      `Lot ${lotCode.trim().toUpperCase()} updated to ${cooperativeSettlementMeta[nextStatus].label}.`,
    )
    onUpdateSettlementStatus?.(lotCode, nextStatus)
  }

  const handleClearFilters = () => {
    setSearchQuery('')
    setCommodityFilter('all')
    setStatusFilter('all')
    setBoardAnnouncement('Cleared all cooperative lot filters.')
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'w-full rounded-am-xl border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={6}>
        <header className="flex flex-col gap-4 border-b border-am-border pb-5">
          <Inline space={2} align="center" className="justify-between" wrap>
            <Stack space={1}>
              <Heading id={headingId} level={2} variant="title-2">
                {title}
              </Heading>
              <Text color="muted" className="max-w-2xl">
                {subtitle}
              </Text>
            </Stack>
            <Badge tone="neutral">{lotRecords.length} total lots</Badge>
          </Inline>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-6">
              <Input
                label="Search cooperative lots"
                placeholder="Search by lot code, producer, cooperative, or CAR..."
                value={searchQuery}
                prefix={<SearchIcon aria-hidden="true" className="size-4" />}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </div>
            <div className="md:col-span-6">
              <Select
                label="Filter by settlement status"
                options={statusOptions}
                value={statusFilter}
                onValueChange={(value) =>
                  setStatusFilter((value as CooperativeSettlementStatus | 'all') ?? 'all')
                }
              />
            </div>
          </div>

          <Inline space={2} wrap role="group" aria-label="Filter lots by commodity">
            <Button
              type="button"
              size="sm"
              variant={commodityFilter === 'all' ? 'primary' : 'tertiary'}
              aria-pressed={commodityFilter === 'all'}
              onClick={() => setCommodityFilter('all')}
              className="min-h-9"
            >
              All commodities
            </Button>
            {COMMODITY_ORDER.map((commodity) => (
              <Button
                key={commodity}
                type="button"
                size="sm"
                variant={commodityFilter === commodity ? 'primary' : 'tertiary'}
                aria-pressed={commodityFilter === commodity}
                onClick={() => setCommodityFilter(commodity)}
                className="min-h-9"
              >
                {commodityTypeMeta[commodity].label}
              </Button>
            ))}
          </Inline>
        </header>

        <Grid columns={3} space={4} className="grid-cols-1 md:grid-cols-3">
          <DataCard
            headingLevel="h3"
            optimizeOffscreen
            title="Matching lots"
            value={filteredLots.length}
            description={`Of ${lotRecords.length} registered deliveries`}
            icon={<PackageIcon aria-hidden="true" className="size-4" />}
          />
          <DataCard
            headingLevel="h3"
            optimizeOffscreen
            title="Total net grain weight"
            value={`${boardTotals.totalNetWeightKg.toLocaleString('en-US')} kg`}
            description="After moisture and impurity discounts"
            icon={<DatabaseIcon aria-hidden="true" className="size-4" />}
          />
          <DataCard
            headingLevel="h3"
            optimizeOffscreen
            title="Estimated settlement pool"
            value={formatAgricultureCurrency(boardTotals.totalSettlementValue)}
            description="Aggregate producer credit value"
            icon={<ShieldCheckIcon aria-hidden="true" className="size-4" />}
          />
        </Grid>

        <div role="status" aria-live="polite" className="min-h-5 text-xs text-am-muted">
          {boardAnnouncement}
        </div>

        {filteredLots.length === 0 ? (
          <EmptyState
            icon={<AlertTriangleIcon aria-hidden="true" className="size-6" />}
            title="No cooperative lots match the active filters"
            description="Try clearing your search query or selecting all commodities and settlement statuses."
            action={
              <Button
                type="button"
                variant="tertiary"
                onClick={handleClearFilters}
                className="min-h-9"
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredLots.map((lot) => {
              const commodityMeta = commodityTypeMeta[lot.commodity]
              const gradeMeta = siloQualityGradeMeta[lot.qualityGrade]
              const settlementMeta = cooperativeSettlementMeta[lot.settlementStatus]
              const CommodityIcon = COMMODITY_ICONS[lot.commodity]
              const SettlementIcon = getSettlementIcon(lot.settlementStatus)
              const weights = calculateNetGrainWeight(
                lot.grossWeightKg,
                lot.moisturePercent,
                commodityMeta.maxMoisturePercent,
                lot.impurityPercent,
              )
              const totalBags = Number(
                (weights.netWeightKg / commodityMeta.standardBagKg).toFixed(2),
              )
              const lotValue = totalBags * Math.max(0, lot.pricePerBag)
              const payloadJson = buildCooperativeLotPayload({
                lotCode: lot.lotCode,
                cooperativeName: lot.cooperativeName,
                carRegistration: lot.carRegistration,
                commodity: lot.commodity,
                qualityGrade: lot.qualityGrade,
                settlementStatus: lot.settlementStatus,
                netWeightKg: weights.netWeightKg,
                totalBags,
              })

              return (
                <Card
                  key={lot.lotCode}
                  as="article"
                  variant="outlined"
                  className="motion-safe:transition-colors"
                >
                  <Card.Header>
                    <Inline space={2} align="center" wrap className="justify-between">
                      <Inline space={2} align="center" wrap>
                        <Badge tone={commodityMeta.tone}>
                          <CommodityIcon aria-hidden="true" className="size-3.5" />
                          <span>{commodityMeta.label}</span>
                        </Badge>
                        <Badge tone={gradeMeta.tone}>{gradeMeta.label}</Badge>
                      </Inline>
                      <Badge tone={settlementMeta.tone}>
                        <SettlementIcon aria-hidden="true" className="size-3.5" />
                        <span>{settlementMeta.label}</span>
                      </Badge>
                    </Inline>
                    <Card.Title as="h3" className="mt-1">
                      {lot.lotCode.trim().toUpperCase()} — {lot.producerName}
                    </Card.Title>
                    <Card.Description>{lot.cooperativeName}</Card.Description>
                  </Card.Header>

                  <Card.Content>
                    <Stack space={3}>
                      <DescriptionList className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs sm:grid-cols-3">
                        <Box>
                          <DescriptionTerm className="text-am-muted">Net weight</DescriptionTerm>
                          <DescriptionDetails className="font-semibold text-am-foreground tabular-nums">
                            {weights.netWeightKg.toLocaleString('en-US')} kg
                          </DescriptionDetails>
                        </Box>
                        <Box>
                          <DescriptionTerm className="text-am-muted">Units</DescriptionTerm>
                          <DescriptionDetails className="font-semibold text-am-foreground tabular-nums">
                            {totalBags} x {commodityMeta.unitLabel}
                          </DescriptionDetails>
                        </Box>
                        <Box>
                          <DescriptionTerm className="text-am-muted">Settlement</DescriptionTerm>
                          <DescriptionDetails className="font-semibold text-am-success tabular-nums">
                            {formatAgricultureCurrency(lotValue)}
                          </DescriptionDetails>
                        </Box>
                        <Box>
                          <DescriptionTerm className="text-am-muted">Moisture</DescriptionTerm>
                          <DescriptionDetails className="font-semibold text-am-foreground tabular-nums">
                            {lot.moisturePercent}% (max {commodityMeta.maxMoisturePercent}%)
                          </DescriptionDetails>
                        </Box>
                        <Box>
                          <DescriptionTerm className="text-am-muted">Impurity</DescriptionTerm>
                          <DescriptionDetails className="font-semibold text-am-foreground tabular-nums">
                            {lot.impurityPercent}%
                          </DescriptionDetails>
                        </Box>
                        <Box>
                          <DescriptionTerm className="text-am-muted">Cycle stage</DescriptionTerm>
                          <DescriptionDetails className="font-semibold text-am-foreground">
                            {cropCycleStageMeta[lot.stage].label}
                          </DescriptionDetails>
                        </Box>
                      </DescriptionList>

                      <Text variant="caption" className="truncate font-mono">
                        CAR: {formatCarRegistration(lot.carRegistration)}
                      </Text>
                    </Stack>
                  </Card.Content>

                  <Card.Footer className="flex-wrap justify-between">
                    <Inline space={2} wrap>
                      {lot.settlementStatus !== 'approved' && lot.settlementStatus !== 'settled' ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="primary"
                          onClick={() => handleTransitionStatus(lot.lotCode, 'approved')}
                          className="min-h-9"
                        >
                          Approve intake
                        </Button>
                      ) : null}
                      {lot.settlementStatus === 'approved' ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="primary"
                          onClick={() => handleTransitionStatus(lot.lotCode, 'settled')}
                          className="min-h-9"
                        >
                          Mark settled
                        </Button>
                      ) : null}
                      {lot.settlementStatus !== 'quarantined' &&
                      lot.settlementStatus !== 'settled' ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="danger"
                          onClick={() => handleTransitionStatus(lot.lotCode, 'quarantined')}
                          className="min-h-9"
                        >
                          Quarantine
                        </Button>
                      ) : null}
                      {lot.settlementStatus === 'quarantined' ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => handleTransitionStatus(lot.lotCode, 'pending-grading')}
                          className="min-h-9"
                        >
                          Reopen grading
                        </Button>
                      ) : null}
                    </Inline>
                    <CopyButton
                      value={payloadJson}
                      label="Copy JSON"
                      copiedLabel="Copied"
                      className="min-h-9"
                    />
                  </Card.Footer>
                </Card>
              )
            })}
          </div>
        )}
      </Stack>
    </section>
  )
}
