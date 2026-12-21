import { useId, useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { DataCard } from '../../components/data-card/data-card'
import { EmptyState } from '../../components/empty-state/empty-state'
import { GaugeMeter } from '../../components/gauge-meter/gauge-meter'
import {
  ActivityIcon,
  AlertCircleIcon,
  AlertTriangleIcon,
  BatteryChargingIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  DownloadIcon,
  DropletIcon,
  FlagIcon,
  GaugeIcon,
  HomeIcon,
  InfoIcon,
  LightbulbIcon,
  PowerIcon,
  ReceiptIcon,
  RefreshCwIcon,
  SearchIcon,
  SendIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  SparklesIcon,
  SunIcon,
  TrendingUpIcon,
  WifiIcon,
  ZapIcon,
  type IconComponent,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Progress } from '../../components/progress/progress'
import { Select, type SelectOption } from '../../components/select/select'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import {
  buildEnergyAlertMessage,
  buildSmartMeterTelemetryPayload,
  buildSolarGenerationSummary,
  energyInvoiceStatusMeta,
  formatConsumerUnitCode,
  formatDemandKw,
  formatEnergyCurrency,
  formatEnergyKwh,
  smartMeterStatusMeta,
  solarInverterStateMeta,
  tariffFlagMeta,
  utilityServiceMeta,
  type EnergyInvoiceStatus,
  type EnergyMeterReading,
  type EnergySemanticTone,
  type SmartMeterStatus,
  type SmartMeterTelemetryPayload,
  type SolarGenerationSummary,
  type SolarGenerationSummaryInput,
  type SolarInverterState,
  type TariffFlag,
  type UtilityServiceType,
} from '../../domains/energy'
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
} from '../../primitives'

export interface SolarSimulationScenario {
  id: string
  label: string
  description: string
  input: SolarGenerationSummaryInput
}

export interface SolarGenerationOverviewProps {
  /** Section heading. */
  title?: string
  /** Supporting subtitle describing the solar monitoring section. */
  subtitle?: string
  /** Initial simulation inputs merged with sensible defaults. */
  defaultInput?: Partial<SolarGenerationSummaryInput>
  /** Optional quick intent presets to prevent blank-slate inputs. */
  scenarios?: readonly SolarSimulationScenario[]
  /** Callback invoked when the user applies or reverts the smart load-shift guidance. */
  onApplyRecommendation?: (summary: SolarGenerationSummary, active: boolean) => void
  /** Callback invoked when exporting the calculated solar generation summary. */
  onExportSummary?: (summary: SolarGenerationSummary) => void
  className?: string
}

export interface SmartMeterTelemetryMonitorProps {
  /** Smart meter interval readings to normalize and monitor. */
  readings: readonly EnergyMeterReading[]
  /** Optional external grid event timeline; synthesized from readings when omitted. */
  timelineEvents?: readonly TimelineItem[]
  /** Section heading. */
  title?: string
  /** Supporting subtitle below the heading. */
  subtitle?: string
  /** Initial meter status filter. */
  defaultStatusFilter?: SmartMeterStatus | 'all'
  /** Callback fired when running a remote telemetry ping on the active meter. */
  onRunDiagnostic?: (payload: SmartMeterTelemetryPayload) => void
  /** Callback fired when dispatching a field technician for an actionable meter. */
  onDispatchFieldTeam?: (payload: SmartMeterTelemetryPayload, noticeMessage: string) => void
  /** Callback fired when cancelling a pending field dispatch. */
  onCancelDispatch?: (payload: SmartMeterTelemetryPayload) => void
  className?: string
}

export interface EnergyInvoiceItem {
  id: string
  consumerUnit: string
  installationName: string
  billingPeriod: string
  dueDate: string
  dueDateIso: string
  serviceType: UtilityServiceType
  tariffFlag: TariffFlag
  status: EnergyInvoiceStatus
  consumedKwh: number
  compensatedKwh: number
  amountBrl: number
  paymentCode: string
}

export interface UtilityBillingAndCreditsPanelProps {
  /** Monthly utility and solar net-metering invoices. */
  invoices: readonly EnergyInvoiceItem[]
  /** Section heading. */
  title?: string
  /** Supporting subtitle below the heading. */
  subtitle?: string
  /** Callback fired when settling an open or overdue invoice. */
  onPayInvoice?: (invoice: EnergyInvoiceItem) => void
  /** Callback fired when requesting a tariff or reading review. */
  onDisputeInvoice?: (invoice: EnergyInvoiceItem) => void
  /** Callback fired when withdrawing a review request. */
  onWithdrawDispute?: (invoice: EnergyInvoiceItem) => void
  className?: string
}

const DEFAULT_SOLAR_INPUT: SolarGenerationSummaryInput = {
  installationName: 'Usina Solar Residencial Campinas',
  consumerUnit: '4021889012',
  billingPeriod: 'May 2026',
  generatedKwh: 640,
  consumedKwh: 520,
  injectedKwh: 260,
  tariffPerKwh: 0.92,
  tariffFlag: 'green',
  inverterState: 'exporting',
}

const DEFAULT_SOLAR_SCENARIOS: readonly SolarSimulationScenario[] = [
  {
    id: 'sunny-export',
    label: 'Peak Sunny Day',
    description: 'High irradiance with grid net-metering surplus',
    input: {
      ...DEFAULT_SOLAR_INPUT,
      generatedKwh: 780,
      consumedKwh: 490,
      injectedKwh: 410,
      tariffFlag: 'green',
      inverterState: 'exporting',
    },
  },
  {
    id: 'cloudy-balanced',
    label: 'Cloudy & Grid Draw',
    description: 'Moderate output requiring grid import during evening peak',
    input: {
      ...DEFAULT_SOLAR_INPUT,
      generatedKwh: 310,
      consumedKwh: 560,
      injectedKwh: 75,
      tariffFlag: 'yellow',
      inverterState: 'producing',
    },
  },
  {
    id: 'red-flag-curtailed',
    label: 'Red Flag Stress',
    description: 'Maximum tariff surcharge with export curtailment active',
    input: {
      ...DEFAULT_SOLAR_INPUT,
      generatedKwh: 420,
      consumedKwh: 610,
      injectedKwh: 90,
      tariffFlag: 'red-2',
      inverterState: 'curtailed',
    },
  },
]

const TARIFF_FLAG_OPTIONS: readonly SelectOption[] = (
  Object.keys(tariffFlagMeta) as TariffFlag[]
).map((key) => ({
  value: key,
  label: `${tariffFlagMeta[key].label} (+${formatEnergyCurrency(tariffFlagMeta[key].surchargePer100Kwh)} / 100 kWh)`,
}))

const INVERTER_STATE_OPTIONS: readonly SelectOption[] = (
  Object.keys(solarInverterStateMeta) as SolarInverterState[]
).map((key) => ({
  value: key,
  label: solarInverterStateMeta[key].label,
}))

const SERVICE_ICONS: Record<UtilityServiceType, IconComponent> = {
  'solar-dg': SunIcon,
  'grid-electricity': ZapIcon,
  'battery-storage': BatteryChargingIcon,
  'ev-charging': PowerIcon,
  'water-metering': DropletIcon,
}

const METER_STATUS_ORDER: readonly SmartMeterStatus[] = [
  'online',
  'degraded',
  'offline',
  'tamper-alert',
  'maintenance',
]

const INVOICE_STATUS_ORDER: readonly EnergyInvoiceStatus[] = [
  'open',
  'overdue',
  'compensated',
  'paid',
  'disputed',
]

function renderToneIcon(tone: EnergySemanticTone, className = 'size-3.5 shrink-0') {
  switch (tone) {
    case 'success':
      return <CheckCircleIcon aria-hidden="true" className={className} />
    case 'warning':
      return <AlertTriangleIcon aria-hidden="true" className={className} />
    case 'danger':
      return <AlertCircleIcon aria-hidden="true" className={className} />
    case 'primary':
      return <ZapIcon aria-hidden="true" className={className} />
    default:
      return <InfoIcon aria-hidden="true" className={className} />
  }
}

function parseNonNegativeNumber(raw: string, fallback: number): number {
  if (!raw.trim()) return 0
  const parsed = Number(raw)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

function getSolarGuidance(summary: SolarGenerationSummary): {
  title: string
  recommendation: string
  sourceCitation: string
  tone: 'info' | 'warning' | 'success'
} {
  if (summary.inverterState === 'fault' || summary.inverterState === 'curtailed') {
    return {
      title: 'Inverter Output Attention Needed',
      recommendation:
        'Shift high-draw appliances (EV charger, heat pump) to midday local consumption to prevent export throttling losses.',
      sourceCitation: `Source: Inverter (${summary.inverterStateLabel}) + ${summary.tariffFlagLabel}`,
      tone: 'warning',
    }
  }

  if (summary.tariffFlag === 'red-1' || summary.tariffFlag === 'red-2') {
    return {
      title: 'High Tariff Surcharge Protection Active',
      recommendation:
        'Schedule battery discharge and laundry cycles between 11:00 and 15:00 to maximize direct solar self-consumption and avoid peak surcharges.',
      sourceCitation: `Source: ${summary.tariffFlagLabel} tariff rule + UC ${summary.consumerUnit}`,
      tone: 'warning',
    }
  }

  if (summary.selfConsumptionPercent >= 55) {
    return {
      title: 'Optimal Solar Self-Consumption Ratio',
      recommendation:
        'Direct solar usage is covering peak daytime loads while exporting surplus credits to the utility ledger.',
      sourceCitation: `Source: Net-metering balance (${summary.billingPeriod})`,
      tone: 'success',
    }
  }

  return {
    title: 'Increase Daytime Self-Consumption',
    recommendation:
      'Most solar output is currently exported. Pre-cooling or EV charging during solar peak can raise direct savings.',
    sourceCitation: `Source: Inverter (${summary.inverterStateLabel}) + ${summary.billingPeriod}`,
    tone: 'info',
  }
}

/**
 * Interactive solar generation, net-metering credit, and tariff flag simulator section.
 */
export function SolarGenerationOverview({
  title = 'Solar Generation & Tariff Overview',
  subtitle = 'Monitor distributed photovoltaic generation, net-metering credits, and tariff flag impact.',
  defaultInput,
  scenarios = DEFAULT_SOLAR_SCENARIOS,
  onApplyRecommendation,
  onExportSummary,
  className,
}: SolarGenerationOverviewProps) {
  const headingId = useId()
  const initialInput = useMemo<SolarGenerationSummaryInput>(
    () => ({
      ...DEFAULT_SOLAR_INPUT,
      ...defaultInput,
    }),
    [defaultInput],
  )

  const [formInput, setFormInput] = useState<SolarGenerationSummaryInput>(initialInput)
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null)
  const [loadShiftApplied, setLoadShiftApplied] = useState(false)
  const [statusNotice, setStatusNotice] = useState<string>('')

  const summary = useMemo(() => buildSolarGenerationSummary(formInput), [formInput])
  const guidance = useMemo(() => getSolarGuidance(summary), [summary])

  const directSolarKwh = Math.max(0, summary.generatedKwh - summary.injectedKwh)
  const totalFlowBase = Math.max(1, summary.generatedKwh + summary.netGridKwh)
  const directSharePercent = Math.round((directSolarKwh / totalFlowBase) * 100)
  const exportSharePercent = Math.round((summary.injectedKwh / totalFlowBase) * 100)
  const gridImportSharePercent = Math.round((summary.netGridKwh / totalFlowBase) * 100)

  const handleSelectScenario = (scenario: SolarSimulationScenario) => {
    setFormInput(scenario.input)
    setActiveScenarioId(scenario.id)
    setLoadShiftApplied(false)
    setStatusNotice(`Loaded "${scenario.label}" simulation preset.`)
  }

  const handleReset = () => {
    setFormInput(initialInput)
    setActiveScenarioId(null)
    setLoadShiftApplied(false)
    setStatusNotice('Simulation inputs restored to baseline values.')
  }

  const handleToggleLoadShift = () => {
    const nextState = !loadShiftApplied
    setLoadShiftApplied(nextState)
    setStatusNotice(
      nextState
        ? 'Smart load-shift schedule activated for midday solar peak.'
        : 'Smart load-shift schedule reverted.',
    )
    onApplyRecommendation?.(summary, nextState)
  }

  const handleExport = () => {
    setStatusNotice(`Prepared solar summary report for UC ${summary.consumerUnit}.`)
    onExportSummary?.(summary)
  }

  const tabItems: TabItem[] = [
    {
      value: 'flow',
      label: 'Energy Flow & Self-Consumption',
      content: (
        <Grid columns={{ mobile: 1, desktop: 2 }} space={5} className="items-center">
          <Card variant="outlined" className="p-5">
            <Stack space={3} align="center" className="text-center">
              <GaugeMeter
                value={summary.selfConsumptionPercent}
                min={0}
                max={100}
                label="Direct solar self-consumption"
                unit="%"
                tone="auto"
                size="md"
                showBounds
                description="Share of generated photovoltaic energy consumed directly on-site before grid export."
              />
              <Text variant="caption" color="muted">
                Direct solar use:{' '}
                <Span className="font-semibold tabular-nums">
                  {formatEnergyKwh(directSolarKwh)}
                </Span>
              </Text>
            </Stack>
          </Card>

          <Card variant="outlined" className="p-5">
            <Stack space={4}>
              <Heading level={3} variant="body" className="font-semibold">
                Energy Balance Breakdown
              </Heading>
              <Progress
                value={directSharePercent}
                label={`Direct solar consumption (${formatEnergyKwh(directSolarKwh)})`}
                showValue
              />
              <Progress
                value={exportSharePercent}
                label={`Injected to utility grid (${formatEnergyKwh(summary.injectedKwh)})`}
                showValue
              />
              <Progress
                value={gridImportSharePercent}
                label={`Net grid draw (${formatEnergyKwh(summary.netGridKwh)})`}
                showValue
              />
            </Stack>
          </Card>
        </Grid>
      ),
    },
    {
      value: 'tariffs',
      label: 'Tariff Flag Schedule',
      content: (
        <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
          {(Object.keys(tariffFlagMeta) as TariffFlag[]).map((flagKey) => {
            const meta = tariffFlagMeta[flagKey]
            const isActive = summary.tariffFlag === flagKey
            return (
              <Card
                key={flagKey}
                as="article"
                variant={isActive ? 'elevated' : 'outlined'}
                className={cn(
                  'p-4 motion-safe:transition-colors',
                  isActive && 'border-am-primary ring-1 ring-am-primary/25',
                )}
              >
                <Stack space={2}>
                  <Inline space={2} verticalSpace={2} align="center" className="justify-between">
                    <Badge tone={meta.tone}>
                      {renderToneIcon(meta.tone)}
                      {meta.label}
                    </Badge>
                    {isActive ? (
                      <Badge tone="primary" appearance="solid">
                        Active
                      </Badge>
                    ) : null}
                  </Inline>
                  <Text variant="body-small" className="font-semibold tabular-nums">
                    +{formatEnergyCurrency(meta.surchargePer100Kwh)} / 100 kWh
                  </Text>
                  <Text variant="caption" color="muted">
                    {meta.description}
                  </Text>
                </Stack>
              </Card>
            )
          })}
        </Grid>
      ),
    },
    {
      value: 'services',
      label: 'Utility Services',
      content: (
        <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
          {(Object.keys(utilityServiceMeta) as UtilityServiceType[]).map((serviceKey) => {
            const meta = utilityServiceMeta[serviceKey]
            const ServiceIcon = SERVICE_ICONS[serviceKey]
            return (
              <Card key={serviceKey} as="article" variant="outlined" className="p-4">
                <Stack space={2}>
                  <Inline space={2} verticalSpace={2} align="center" className="justify-between">
                    <Inline space={2} align="center">
                      <ServiceIcon aria-hidden="true" className="size-4 text-am-primary" />
                      <Heading level={3} variant="body-small" className="font-semibold">
                        {meta.label}
                      </Heading>
                    </Inline>
                    <Badge tone={meta.tone}>{meta.unit}</Badge>
                  </Inline>
                  <Text variant="caption" color="muted">
                    {meta.description}
                  </Text>
                </Stack>
              </Card>
            )
          })}
        </Grid>
      ),
    },
  ]

  return (
    <Region
      aria-labelledby={headingId}
      className={cn(
        'rounded-am-xl border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-4 border-b border-am-border pb-5 lg:flex-row lg:items-start lg:justify-between">
          <Stack space={2}>
            <Inline space={2} verticalSpace={2} align="center">
              <Badge tone="success">
                <SunIcon aria-hidden="true" className="size-3.5 shrink-0" />
                {utilityServiceMeta['solar-dg'].label}
              </Badge>
              <Badge tone="neutral">
                <HomeIcon aria-hidden="true" className="size-3.5 shrink-0" />
                UC {summary.consumerUnit}
              </Badge>
              <Badge tone="neutral">
                <CalendarIcon aria-hidden="true" className="size-3.5 shrink-0" />
                {summary.billingPeriod}
              </Badge>
            </Inline>
            <Heading id={headingId} level={2} variant="title-2">
              {title}
            </Heading>
            <Text variant="body-small" color="muted" className="max-w-2xl">
              {subtitle}
            </Text>
          </Stack>

          <Inline space={2} verticalSpace={2} align="center">
            <Badge tone={summary.inverterStateTone}>
              {renderToneIcon(summary.inverterStateTone)}
              {summary.inverterStateLabel}
            </Badge>
            <Badge tone={summary.tariffFlagTone}>
              <FlagIcon aria-hidden="true" className="size-3.5 shrink-0" />
              {summary.tariffFlagLabel}
            </Badge>
            <Button
              variant="secondary"
              size="sm"
              className="min-h-9"
              startIcon={<DownloadIcon aria-hidden="true" className="size-4" />}
              onClick={handleExport}
            >
              Export Summary
            </Button>
          </Inline>
        </LandmarkHeader>

        <Stack space={3}>
          <Inline space={3} verticalSpace={2} align="center" className="justify-between">
            <Inline space={2} verticalSpace={2} align="center">
              <Span className="text-xs font-semibold tracking-wide text-am-muted uppercase">
                Quick Scenarios
              </Span>
              {scenarios.map((scenario) => {
                const isSelected = activeScenarioId === scenario.id
                return (
                  <Button
                    key={scenario.id}
                    variant={isSelected ? 'primary' : 'tertiary'}
                    size="sm"
                    className="min-h-9"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectScenario(scenario)}
                  >
                    {scenario.label}
                  </Button>
                )
              })}
            </Inline>
            <Button
              variant="tertiary"
              size="sm"
              className="min-h-9"
              startIcon={<RefreshCwIcon aria-hidden="true" className="size-3.5" />}
              onClick={handleReset}
            >
              Reset Simulation
            </Button>
          </Inline>

          <Box className="min-h-6" role="status" aria-live="polite">
            {statusNotice ? (
              <Text variant="caption" className="font-medium text-am-primary">
                {statusNotice}
              </Text>
            ) : (
              <Text variant="caption" color="muted">
                {summary.installationName} — adjust readings or pick a preset scenario to
                recalculate savings.
              </Text>
            )}
          </Box>
        </Stack>

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
          <DataCard
            title="Solar Generation"
            value={formatEnergyKwh(summary.generatedKwh)}
            description={`Injected: ${formatEnergyKwh(summary.injectedKwh)}`}
            icon={<SunIcon aria-hidden="true" className="size-5 text-am-success" />}
            headingLevel="h3"
          />
          <DataCard
            title="Self-Consumption"
            value={`${summary.selfConsumptionPercent}%`}
            description={`Total load: ${formatEnergyKwh(summary.consumedKwh)}`}
            icon={<ActivityIcon aria-hidden="true" className="size-5 text-am-primary" />}
            headingLevel="h3"
          />
          <DataCard
            title={summary.estimatedCreditKwh > 0 ? 'Net-Metering Surplus' : 'Net Grid Import'}
            value={
              summary.estimatedCreditKwh > 0
                ? formatEnergyKwh(summary.estimatedCreditKwh)
                : formatEnergyKwh(summary.netGridKwh)
            }
            description={
              summary.estimatedCreditKwh > 0
                ? 'Credits banked for upcoming billing cycles'
                : 'Energy drawn from regulated grid supply'
            }
            icon={<ZapIcon aria-hidden="true" className="size-5 text-am-warning" />}
            headingLevel="h3"
          />
          <DataCard
            title="Estimated Monthly Savings"
            value={formatEnergyCurrency(summary.estimatedSavingsBrl)}
            description={`Base tariff ${formatEnergyCurrency(formInput.tariffPerKwh)}/kWh + ${summary.tariffFlagLabel}`}
            icon={<TrendingUpIcon aria-hidden="true" className="size-5 text-am-success" />}
            headingLevel="h3"
          />
        </Grid>

        <Card variant="filled" className="p-4 sm:p-5">
          <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
            <Input
              label="Generated solar (kWh)"
              type="number"
              min={0}
              step={10}
              value={String(formInput.generatedKwh)}
              onChange={(event) => {
                setActiveScenarioId(null)
                setFormInput((prev) => ({
                  ...prev,
                  generatedKwh: parseNonNegativeNumber(event.target.value, prev.generatedKwh),
                }))
              }}
            />
            <Input
              label="Total consumed (kWh)"
              type="number"
              min={0}
              step={10}
              value={String(formInput.consumedKwh)}
              onChange={(event) => {
                setActiveScenarioId(null)
                setFormInput((prev) => ({
                  ...prev,
                  consumedKwh: parseNonNegativeNumber(event.target.value, prev.consumedKwh),
                }))
              }}
            />
            <Input
              label="Injected to grid (kWh)"
              type="number"
              min={0}
              step={10}
              value={String(formInput.injectedKwh)}
              onChange={(event) => {
                setActiveScenarioId(null)
                setFormInput((prev) => ({
                  ...prev,
                  injectedKwh: parseNonNegativeNumber(event.target.value, prev.injectedKwh),
                }))
              }}
            />
            <Input
              label="Base tariff (BRL/kWh)"
              type="number"
              min={0}
              step={0.01}
              value={String(formInput.tariffPerKwh)}
              onChange={(event) => {
                setActiveScenarioId(null)
                setFormInput((prev) => ({
                  ...prev,
                  tariffPerKwh: parseNonNegativeNumber(event.target.value, prev.tariffPerKwh),
                }))
              }}
            />
            <Select
              label="Tariff Flag"
              options={TARIFF_FLAG_OPTIONS}
              value={formInput.tariffFlag}
              onValueChange={(value) => {
                if (!value) return
                setActiveScenarioId(null)
                setFormInput((prev) => ({ ...prev, tariffFlag: value as TariffFlag }))
              }}
            />
            <Select
              label="Inverter State"
              options={INVERTER_STATE_OPTIONS}
              value={formInput.inverterState}
              onValueChange={(value) => {
                if (!value) return
                setActiveScenarioId(null)
                setFormInput((prev) => ({ ...prev, inverterState: value as SolarInverterState }))
              }}
            />
          </Grid>
        </Card>

        <Card
          as="article"
          variant="outlined"
          className="border-am-primary/30 bg-am-surface p-4 sm:p-5"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <Stack space={1.5}>
              <Inline space={2} verticalSpace={2} align="center">
                <Badge
                  tone={
                    guidance.tone === 'warning'
                      ? 'warning'
                      : guidance.tone === 'success'
                        ? 'success'
                        : 'primary'
                  }
                >
                  <SparklesIcon aria-hidden="true" className="size-3.5 shrink-0" />
                  Smart Grid Guidance
                </Badge>
                <Text variant="caption" color="muted">
                  {guidance.sourceCitation}
                </Text>
              </Inline>
              <Heading level={3} variant="body" className="font-semibold">
                {guidance.title}
              </Heading>
              <Text variant="body-small" color="muted">
                {guidance.recommendation}
              </Text>
            </Stack>

            <Button
              variant={loadShiftApplied ? 'secondary' : 'primary'}
              size="md"
              className="min-h-9 shrink-0"
              startIcon={
                loadShiftApplied ? (
                  <CheckCircleIcon aria-hidden="true" className="size-4 text-am-success" />
                ) : (
                  <LightbulbIcon aria-hidden="true" className="size-4" />
                )
              }
              onClick={handleToggleLoadShift}
            >
              {loadShiftApplied ? 'Undo Load-Shift Plan' : 'Apply Load-Shift Plan'}
            </Button>
          </div>
        </Card>

        <Tabs items={tabItems} label="Solar generation details" defaultValue="flow" />
      </Stack>
    </Region>
  )
}

/**
 * Real-time smart meter fleet telemetry monitor with search, status filters,
 * power factor gauge, copyable field alert notice, and reversible dispatch workflow.
 */
export function SmartMeterTelemetryMonitor({
  readings,
  timelineEvents,
  title = 'Smart Meter Telemetry & Diagnostics',
  subtitle = 'Real-time 15-minute interval metering, power factor health, and field dispatch alerts.',
  defaultStatusFilter = 'all',
  onRunDiagnostic,
  onDispatchFieldTeam,
  onCancelDispatch,
  className,
}: SmartMeterTelemetryMonitorProps) {
  const headingId = useId()
  const [statusFilter, setStatusFilter] = useState<SmartMeterStatus | 'all'>(defaultStatusFilter)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSerial, setSelectedSerial] = useState<string | null>(null)
  const [dispatchedSerials, setDispatchedSerials] = useState<Record<string, boolean>>({})
  const [diagnosticFeedback, setDiagnosticFeedback] = useState<string>('')

  const payloads = useMemo(
    () => readings.map((reading) => buildSmartMeterTelemetryPayload(reading)),
    [readings],
  )

  const statusCounts = useMemo(() => {
    const counts: Record<SmartMeterStatus, number> = {
      online: 0,
      degraded: 0,
      offline: 0,
      'tamper-alert': 0,
      maintenance: 0,
    }
    for (const item of payloads) {
      counts[item.status] += 1
    }
    return counts
  }, [payloads])

  const filteredMeters = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()
    return payloads.filter((meter) => {
      if (statusFilter !== 'all' && meter.status !== statusFilter) return false
      if (!normalizedQuery) return true
      return (
        meter.meterSerial.toLowerCase().includes(normalizedQuery) ||
        meter.consumerUnit.toLowerCase().includes(normalizedQuery) ||
        meter.statusLabel.toLowerCase().includes(normalizedQuery)
      )
    })
  }, [payloads, searchQuery, statusFilter])

  const activeMeter = useMemo(() => {
    if (filteredMeters.length === 0) return null
    if (selectedSerial) {
      const matched = filteredMeters.find((item) => item.meterSerial === selectedSerial)
      if (matched) return matched
    }
    return filteredMeters[0]
  }, [filteredMeters, selectedSerial])

  const actionRequiredCount = payloads.filter((item) => item.requiresAction).length
  const peakFleetDemandKw = payloads.reduce((max, item) => Math.max(max, item.peakDemandKw), 0)

  const activeNoticeMessage = useMemo(() => {
    if (!activeMeter) return ''
    return buildEnergyAlertMessage({
      consumerUnit: activeMeter.consumerUnit,
      meterSerial: activeMeter.meterSerial,
      status: activeMeter.status,
      readingDate: activeMeter.timestampIso,
    })
  }, [activeMeter])

  const resolvedTimeline = useMemo<TimelineItem[]>(() => {
    if (timelineEvents && timelineEvents.length > 0) {
      return [...timelineEvents]
    }
    return payloads.slice(0, 4).map((meter) => ({
      id: `evt-${meter.meterSerial}`,
      title: `${meter.meterSerial} — ${meter.statusLabel}`,
      description: `UC ${meter.consumerUnit} • Imported ${formatEnergyKwh(meter.importedKwh)} • Peak ${formatDemandKw(meter.peakDemandKw)}`,
      timestamp: meter.timestampIso,
      dateTime: meter.timestampIso,
      status:
        meter.status === 'tamper-alert' || meter.status === 'offline'
          ? 'error'
          : meter.status === 'degraded' || meter.status === 'maintenance'
            ? 'current'
            : 'completed',
    }))
  }, [payloads, timelineEvents])

  const handleClearFilters = () => {
    setStatusFilter('all')
    setSearchQuery('')
    setDiagnosticFeedback('Cleared meter search and status filters.')
  }

  const handleRunPing = (meter: SmartMeterTelemetryPayload) => {
    setDiagnosticFeedback(
      `Remote ping completed for ${meter.meterSerial} (${meter.statusLabel}, PF ${Math.round(meter.powerFactor * 100)}%).`,
    )
    onRunDiagnostic?.(meter)
  }

  const handleToggleDispatch = (meter: SmartMeterTelemetryPayload) => {
    const isDispatched = Boolean(dispatchedSerials[meter.meterSerial])
    if (isDispatched) {
      setDispatchedSerials((prev) => ({ ...prev, [meter.meterSerial]: false }))
      setDiagnosticFeedback(`Field dispatch cancelled for ${meter.meterSerial}.`)
      onCancelDispatch?.(meter)
      return
    }

    setDispatchedSerials((prev) => ({ ...prev, [meter.meterSerial]: true }))
    setDiagnosticFeedback(
      `Field verification ticket created for ${meter.meterSerial} (UC ${meter.consumerUnit}).`,
    )
    onDispatchFieldTeam?.(meter, activeNoticeMessage)
  }

  return (
    <Region
      aria-labelledby={headingId}
      className={cn(
        'rounded-am-xl border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-3 border-b border-am-border pb-5 lg:flex-row lg:items-end lg:justify-between">
          <Stack space={1.5}>
            <Inline space={2} align="center">
              <Badge tone="primary">
                <WifiIcon aria-hidden="true" className="size-3.5 shrink-0" />
                AMI Telemetry Fleet
              </Badge>
              <Badge tone={actionRequiredCount > 0 ? 'danger' : 'success'}>
                {actionRequiredCount > 0 ? (
                  <ShieldAlertIcon aria-hidden="true" className="size-3.5 shrink-0" />
                ) : (
                  <ShieldCheckIcon aria-hidden="true" className="size-3.5 shrink-0" />
                )}
                {actionRequiredCount} Action Required
              </Badge>
            </Inline>
            <Heading id={headingId} level={2} variant="title-2">
              {title}
            </Heading>
            <Text variant="body-small" color="muted" className="max-w-2xl">
              {subtitle}
            </Text>
          </Stack>
        </LandmarkHeader>

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
          <DataCard
            title="Monitored Meters"
            value={payloads.length}
            description="Active AMI endpoints"
            icon={<GaugeIcon aria-hidden="true" className="size-5 text-am-primary" />}
            headingLevel="h3"
          />
          <DataCard
            title="Healthy Online"
            value={statusCounts.online}
            description="Reporting 15-min intervals"
            icon={<CheckCircleIcon aria-hidden="true" className="size-5 text-am-success" />}
            headingLevel="h3"
          />
          <DataCard
            title="Action Required"
            value={actionRequiredCount}
            description="Offline or tamper alerts"
            icon={<ShieldAlertIcon aria-hidden="true" className="size-5 text-am-danger" />}
            headingLevel="h3"
          />
          <DataCard
            title="Peak Fleet Demand"
            value={formatDemandKw(peakFleetDemandKw)}
            description="Highest recorded interval load"
            icon={<ZapIcon aria-hidden="true" className="size-5 text-am-warning" />}
            headingLevel="h3"
          />
        </Grid>

        <Stack space={3}>
          <Grid columns={{ mobile: 1, desktop: 3 }} space={4} className="items-end">
            <Input
              label="Search meter serial or consumer unit"
              placeholder="e.g. MTR-9041 or 4021.8890-12"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              prefix={<SearchIcon aria-hidden="true" className="size-4" />}
            />
            <div className="lg:col-span-2">
              <Inline space={2} verticalSpace={2} align="center">
                <Button
                  variant={statusFilter === 'all' ? 'primary' : 'tertiary'}
                  size="sm"
                  className="min-h-9"
                  aria-pressed={statusFilter === 'all'}
                  onClick={() => setStatusFilter('all')}
                >
                  All ({payloads.length})
                </Button>
                {METER_STATUS_ORDER.map((statusKey) => {
                  const meta = smartMeterStatusMeta[statusKey]
                  const isActive = statusFilter === statusKey
                  return (
                    <Button
                      key={statusKey}
                      variant={isActive ? 'primary' : 'tertiary'}
                      size="sm"
                      className="min-h-9"
                      aria-pressed={isActive}
                      onClick={() => setStatusFilter(statusKey)}
                    >
                      {meta.label} ({statusCounts[statusKey]})
                    </Button>
                  )
                })}
              </Inline>
            </div>
          </Grid>

          <Box className="min-h-6" role="status" aria-live="polite">
            {diagnosticFeedback ? (
              <Text variant="caption" className="font-medium text-am-primary">
                {diagnosticFeedback}
              </Text>
            ) : (
              <Text variant="caption" color="muted">
                Showing {filteredMeters.length} of {payloads.length} smart meters.
              </Text>
            )}
          </Box>
        </Stack>

        {filteredMeters.length === 0 ? (
          <EmptyState
            icon={<SearchIcon aria-hidden="true" className="size-6" />}
            title="No smart meters match this filter"
            description="Adjust the meter serial query or reset status filters to inspect your fleet."
            action={
              <Button
                variant="secondary"
                size="md"
                className="min-h-9"
                onClick={handleClearFilters}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <Grid columns={{ mobile: 1, desktop: 12 }} space={6} className="items-start">
            <Stack space={3} className="lg:col-span-7">
              {filteredMeters.map((meter) => {
                const isSelected = activeMeter?.meterSerial === meter.meterSerial
                const isDispatched = Boolean(dispatchedSerials[meter.meterSerial])
                return (
                  <Card
                    key={meter.meterSerial}
                    as="article"
                    variant={isSelected ? 'elevated' : 'outlined'}
                    className={cn(
                      'p-4 motion-safe:transition-colors',
                      isSelected && 'border-am-primary ring-1 ring-am-primary/25',
                    )}
                  >
                    <Stack space={3}>
                      <Inline space={3} verticalSpace={2} align="start" className="justify-between">
                        <Stack space={1}>
                          <Inline space={2} verticalSpace={2} align="center">
                            <Heading
                              level={3}
                              variant="body"
                              className="font-semibold tabular-nums"
                            >
                              {meter.meterSerial}
                            </Heading>
                            <Badge tone={meter.tone}>
                              {renderToneIcon(meter.tone)}
                              {meter.statusLabel}
                            </Badge>
                            {isDispatched ? <Badge tone="primary">Field Dispatched</Badge> : null}
                          </Inline>
                          <Text variant="caption" color="muted" className="tabular-nums">
                            Consumer Unit {meter.consumerUnit} •{' '}
                            <Time dateTime={meter.timestampIso}>{meter.timestampIso}</Time>
                          </Text>
                        </Stack>

                        <Button
                          variant={isSelected ? 'primary' : 'secondary'}
                          size="sm"
                          className="min-h-9"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedSerial(meter.meterSerial)}
                        >
                          {isSelected ? 'Inspecting' : `Inspect ${meter.meterSerial}`}
                        </Button>
                      </Inline>

                      <Grid columns={{ mobile: 2, tablet: 4 }} space={3}>
                        <Box className="rounded-am-md bg-am-surface-muted p-2.5">
                          <Text variant="caption" color="muted">
                            Imported
                          </Text>
                          <Text variant="body-small" className="font-semibold tabular-nums">
                            {formatEnergyKwh(meter.importedKwh)}
                          </Text>
                        </Box>
                        <Box className="rounded-am-md bg-am-surface-muted p-2.5">
                          <Text variant="caption" color="muted">
                            Exported
                          </Text>
                          <Text variant="body-small" className="font-semibold tabular-nums">
                            {formatEnergyKwh(meter.exportedKwh)}
                          </Text>
                        </Box>
                        <Box className="rounded-am-md bg-am-surface-muted p-2.5">
                          <Text variant="caption" color="muted">
                            Peak Demand
                          </Text>
                          <Text variant="body-small" className="font-semibold tabular-nums">
                            {formatDemandKw(meter.peakDemandKw)}
                          </Text>
                        </Box>
                        <Box className="rounded-am-md bg-am-surface-muted p-2.5">
                          <Text variant="caption" color="muted">
                            Power Factor
                          </Text>
                          <Text variant="body-small" className="font-semibold tabular-nums">
                            {Math.round(meter.powerFactor * 100)}%
                          </Text>
                        </Box>
                      </Grid>
                    </Stack>
                  </Card>
                )
              })}
            </Stack>

            {activeMeter ? (
              <Stack space={4} className="lg:col-span-5">
                <Card as="article" variant="outlined" className="p-5">
                  <Stack space={4}>
                    <Inline space={2} verticalSpace={2} align="center" className="justify-between">
                      <Stack space={0.5}>
                        <Text variant="eyebrow">Active Diagnostic</Text>
                        <Heading level={3} variant="title-3" className="tabular-nums">
                          {activeMeter.meterSerial}
                        </Heading>
                      </Stack>
                      <Badge tone={activeMeter.tone}>
                        {renderToneIcon(activeMeter.tone)}
                        {activeMeter.statusLabel}
                      </Badge>
                    </Inline>

                    <Text variant="body-small" color="muted">
                      {smartMeterStatusMeta[activeMeter.status].description}
                    </Text>

                    <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-3">
                      <GaugeMeter
                        variant="linear"
                        value={Math.round(activeMeter.powerFactor * 100)}
                        min={0}
                        max={100}
                        tone="auto"
                        label="Power factor efficiency"
                        unit="%"
                        description={`Net energy balance: ${formatEnergyKwh(activeMeter.netKwh)}`}
                      />
                    </Box>

                    <Stack space={2}>
                      <Inline
                        space={2}
                        verticalSpace={2}
                        align="center"
                        className="justify-between"
                      >
                        <Heading level={4} variant="body-small" className="font-semibold">
                          Operations Notice
                        </Heading>
                        <CopyButton
                          value={activeNoticeMessage}
                          label="Copy notice"
                          copiedLabel="Notice copied"
                          className="min-h-9"
                        />
                      </Inline>
                      <pre className="overflow-x-auto rounded-am-md border border-am-border bg-am-surface-muted p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap text-am-foreground">
                        {activeNoticeMessage}
                      </pre>
                    </Stack>

                    <Inline space={2} verticalSpace={2} align="center">
                      <Button
                        variant="secondary"
                        size="md"
                        className="min-h-9"
                        startIcon={<ActivityIcon aria-hidden="true" className="size-4" />}
                        onClick={() => handleRunPing(activeMeter)}
                      >
                        Run Remote Ping
                      </Button>
                      <Button
                        variant={
                          dispatchedSerials[activeMeter.meterSerial]
                            ? 'tertiary'
                            : activeMeter.requiresAction
                              ? 'danger'
                              : 'primary'
                        }
                        size="md"
                        className="min-h-9"
                        startIcon={<SendIcon aria-hidden="true" className="size-4" />}
                        onClick={() => handleToggleDispatch(activeMeter)}
                      >
                        {dispatchedSerials[activeMeter.meterSerial]
                          ? 'Cancel Dispatch'
                          : 'Dispatch Field Team'}
                      </Button>
                    </Inline>
                  </Stack>
                </Card>

                <Card variant="outlined" className="p-5">
                  <Stack space={3}>
                    <Heading level={3} variant="body" className="font-semibold">
                      Recent Telemetry Log
                    </Heading>
                    <Timeline
                      items={resolvedTimeline}
                      variant="compact"
                      ariaLabel="Recent smart meter telemetry events"
                    />
                  </Stack>
                </Card>
              </Stack>
            ) : null}
          </Grid>
        )}
      </Stack>
    </Region>
  )
}

/**
 * Utility billing and solar net-metering credit ledger with status filtering,
 * copyable payment codes, settlement actions, and reversible review requests.
 */
export function UtilityBillingAndCreditsPanel({
  invoices,
  title = 'Utility Billing & Solar Credit Ledger',
  subtitle = 'Track monthly utility invoices, net-metering compensation, and tariff flag surcharges.',
  onPayInvoice,
  onDisputeInvoice,
  onWithdrawDispute,
  className,
}: UtilityBillingAndCreditsPanelProps) {
  const headingId = useId()
  const [statusFilter, setStatusFilter] = useState<EnergyInvoiceStatus | 'all'>('all')
  const [statusOverrides, setStatusOverrides] = useState<Record<string, EnergyInvoiceStatus>>({})
  const [feedback, setFeedback] = useState<string>('')

  const resolvedInvoices = useMemo(
    () =>
      invoices.map((invoice) => ({
        ...invoice,
        status: statusOverrides[invoice.id] ?? invoice.status,
      })),
    [invoices, statusOverrides],
  )

  const filteredInvoices = useMemo(() => {
    if (statusFilter === 'all') return resolvedInvoices
    return resolvedInvoices.filter((invoice) => invoice.status === statusFilter)
  }, [resolvedInvoices, statusFilter])

  const openBalanceBrl = resolvedInvoices
    .filter((invoice) => invoice.status === 'open' || invoice.status === 'overdue')
    .reduce((sum, invoice) => sum + invoice.amountBrl, 0)

  const totalCompensatedKwh = resolvedInvoices.reduce(
    (sum, invoice) => sum + invoice.compensatedKwh,
    0,
  )

  const settledTotalBrl = resolvedInvoices
    .filter((invoice) => invoice.status === 'paid' || invoice.status === 'compensated')
    .reduce((sum, invoice) => sum + invoice.amountBrl, 0)

  const handlePay = (invoice: EnergyInvoiceItem) => {
    setStatusOverrides((prev) => ({ ...prev, [invoice.id]: 'paid' }))
    setFeedback(
      `Invoice for ${invoice.billingPeriod} (${formatConsumerUnitCode(invoice.consumerUnit)}) marked as paid.`,
    )
    onPayInvoice?.(invoice)
  }

  const handleToggleDispute = (invoice: EnergyInvoiceItem) => {
    if (invoice.status === 'disputed') {
      setStatusOverrides((prev) => ({ ...prev, [invoice.id]: 'open' }))
      setFeedback(
        `Withdrew tariff review for ${invoice.billingPeriod} (${formatConsumerUnitCode(invoice.consumerUnit)}).`,
      )
      onWithdrawDispute?.(invoice)
      return
    }

    setStatusOverrides((prev) => ({ ...prev, [invoice.id]: 'disputed' }))
    setFeedback(
      `Tariff review requested for ${invoice.billingPeriod} (${formatConsumerUnitCode(invoice.consumerUnit)}).`,
    )
    onDisputeInvoice?.(invoice)
  }

  return (
    <Region
      aria-labelledby={headingId}
      className={cn(
        'rounded-am-xl border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6',
        className,
      )}
    >
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-3 border-b border-am-border pb-5 lg:flex-row lg:items-end lg:justify-between">
          <Stack space={1.5}>
            <Inline space={2} align="center">
              <Badge tone="primary">
                <ReceiptIcon aria-hidden="true" className="size-3.5 shrink-0" />
                Utility Billing & Net-Metering
              </Badge>
            </Inline>
            <Heading id={headingId} level={2} variant="title-2">
              {title}
            </Heading>
            <Text variant="body-small" color="muted" className="max-w-2xl">
              {subtitle}
            </Text>
          </Stack>
        </LandmarkHeader>

        <Grid columns={{ mobile: 1, tablet: 3 }} space={4}>
          <DataCard
            title="Open & Overdue Balance"
            value={formatEnergyCurrency(openBalanceBrl)}
            description="Pending utility settlements"
            icon={<ClockIcon aria-hidden="true" className="size-5 text-am-warning" />}
            headingLevel="h3"
          />
          <DataCard
            title="Solar Credits Applied"
            value={formatEnergyKwh(totalCompensatedKwh)}
            description="Compensated across active cycles"
            icon={<SunIcon aria-hidden="true" className="size-5 text-am-success" />}
            headingLevel="h3"
          />
          <DataCard
            title="Settled Invoices"
            value={formatEnergyCurrency(settledTotalBrl)}
            description="Paid or fully compensated cycles"
            icon={<CheckCircleIcon aria-hidden="true" className="size-5 text-am-primary" />}
            headingLevel="h3"
          />
        </Grid>

        <Stack space={3}>
          <Inline space={2} verticalSpace={2} align="center">
            <Button
              variant={statusFilter === 'all' ? 'primary' : 'tertiary'}
              size="sm"
              className="min-h-9"
              aria-pressed={statusFilter === 'all'}
              onClick={() => setStatusFilter('all')}
            >
              All Invoices ({resolvedInvoices.length})
            </Button>
            {INVOICE_STATUS_ORDER.map((statusKey) => {
              const meta = energyInvoiceStatusMeta[statusKey]
              const count = resolvedInvoices.filter((inv) => inv.status === statusKey).length
              const isActive = statusFilter === statusKey
              return (
                <Button
                  key={statusKey}
                  variant={isActive ? 'primary' : 'tertiary'}
                  size="sm"
                  className="min-h-9"
                  aria-pressed={isActive}
                  onClick={() => setStatusFilter(statusKey)}
                >
                  {meta.label} ({count})
                </Button>
              )
            })}
          </Inline>

          <Box className="min-h-6" role="status" aria-live="polite">
            {feedback ? (
              <Alert title="Billing Update" tone="info">
                {feedback}
              </Alert>
            ) : null}
          </Box>
        </Stack>

        {filteredInvoices.length === 0 ? (
          <EmptyState
            icon={<ReceiptIcon aria-hidden="true" className="size-6" />}
            title="No invoices in this status"
            description="Select another invoice status filter to view billing history."
            action={
              <Button
                variant="secondary"
                size="md"
                className="min-h-9"
                onClick={() => setStatusFilter('all')}
              >
                Show all invoices
              </Button>
            }
          />
        ) : (
          <Stack space={4}>
            {filteredInvoices.map((invoice) => {
              const statusMeta = energyInvoiceStatusMeta[invoice.status]
              const flagMeta = tariffFlagMeta[invoice.tariffFlag]
              const serviceMeta = utilityServiceMeta[invoice.serviceType]
              const ServiceIcon = SERVICE_ICONS[invoice.serviceType]
              const formattedUc = formatConsumerUnitCode(invoice.consumerUnit)
              const canPay = invoice.status === 'open' || invoice.status === 'overdue'
              const canDispute = invoice.status !== 'paid' && invoice.status !== 'compensated'

              return (
                <Card key={invoice.id} as="article" variant="outlined" className="p-4 sm:p-5">
                  <Stack space={4}>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <Stack space={1}>
                        <Inline space={2} verticalSpace={2} align="center">
                          <ServiceIcon aria-hidden="true" className="size-4 text-am-primary" />
                          <Heading level={3} variant="body" className="font-semibold">
                            {invoice.installationName} — {invoice.billingPeriod}
                          </Heading>
                          <Badge tone={statusMeta.tone}>
                            {renderToneIcon(statusMeta.tone)}
                            {statusMeta.label}
                          </Badge>
                          <Badge tone={flagMeta.tone}>
                            <FlagIcon aria-hidden="true" className="size-3.5 shrink-0" />
                            {flagMeta.label}
                          </Badge>
                        </Inline>
                        <Text variant="caption" color="muted" className="tabular-nums">
                          {serviceMeta.label} • UC {formattedUc} • Due{' '}
                          <Time dateTime={invoice.dueDateIso}>{invoice.dueDate}</Time>
                        </Text>
                      </Stack>

                      <Stack space={0.5} className="sm:items-end">
                        <Text variant="caption" color="muted">
                          Invoice Total
                        </Text>
                        <Text variant="body" className="font-bold tabular-nums">
                          {formatEnergyCurrency(invoice.amountBrl)}
                        </Text>
                      </Stack>
                    </div>

                    <Grid columns={{ mobile: 1, tablet: 3 }} space={3}>
                      <Box className="rounded-am-md bg-am-surface-muted p-3">
                        <Text variant="caption" color="muted">
                          Metered Consumption
                        </Text>
                        <Text variant="body-small" className="font-semibold tabular-nums">
                          {formatEnergyKwh(invoice.consumedKwh)}
                        </Text>
                      </Box>
                      <Box className="rounded-am-md bg-am-surface-muted p-3">
                        <Text variant="caption" color="muted">
                          Solar Credits Applied
                        </Text>
                        <Text
                          variant="body-small"
                          className="font-semibold text-am-success tabular-nums"
                        >
                          {formatEnergyKwh(invoice.compensatedKwh)}
                        </Text>
                      </Box>
                      <Box className="rounded-am-md bg-am-surface-muted p-3">
                        <Text variant="caption" color="muted">
                          Payment Reference
                        </Text>
                        <Text variant="body-small" className="truncate font-mono text-xs">
                          {invoice.paymentCode}
                        </Text>
                      </Box>
                    </Grid>

                    <Inline space={3} verticalSpace={2} align="center" className="justify-between">
                      <CopyButton
                        value={invoice.paymentCode}
                        label={`Copy code for ${invoice.billingPeriod}`}
                        copiedLabel="Payment code copied"
                        className="min-h-9"
                      />

                      <Inline space={2} verticalSpace={2} align="center">
                        {canDispute ? (
                          <Button
                            variant="tertiary"
                            size="sm"
                            className="min-h-9"
                            onClick={() => handleToggleDispute(invoice)}
                          >
                            {invoice.status === 'disputed'
                              ? `Withdraw review (${invoice.billingPeriod})`
                              : `Request review (${invoice.billingPeriod})`}
                          </Button>
                        ) : null}
                        {canPay ? (
                          <Button
                            variant="primary"
                            size="sm"
                            className="min-h-9"
                            onClick={() => handlePay(invoice)}
                          >
                            {`Mark paid (${invoice.billingPeriod})`}
                          </Button>
                        ) : null}
                      </Inline>
                    </Inline>
                  </Stack>
                </Card>
              )
            })}
          </Stack>
        )}
      </Stack>
    </Region>
  )
}
