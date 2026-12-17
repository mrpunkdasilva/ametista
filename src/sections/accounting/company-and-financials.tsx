import { Building2, Clock, FileCheck2 } from 'lucide-react'
import { Badge } from '../../components/badge/badge'
import { Card } from '../../components/card/card'
import {
  Chart,
  type ChartDatum,
  type ChartSeries,
  type ChartType,
} from '../../components/chart/chart'
import { Stepper, type StepperStep } from '../../components/stepper/stepper'
import { cn } from '../../lib/cn'
import {
  Box,
  Heading,
  Inline,
  Region,
  Span,
  Stack,
  Text,
} from '../../primitives'
import { MetricStrip } from '../data/metric-strip'
import type { StatCardProps } from '../data/stat-card'
import {
  companyProcessTypeMeta,
  formatAccountingCurrency,
  type CompanyProcessType,
} from './accounting-meta'

export interface CompanyOpeningTrackerProps {
  /** Section heading. */
  title?: string
  /** Process category (CNPJ opening, permits, or vehicle transfer). */
  processType: CompanyProcessType
  /** Official protocol or registration number. */
  protocolNumber?: string
  /** Target company name or vehicle identifier. */
  entityName?: string
  /** Ordered workflow steps rendered in the Stepper. */
  steps: readonly StepperStep[]
  /** Zero-based index of the current active step. */
  currentStep: number
  /** Layout orientation of the stepper. */
  orientation?: 'horizontal' | 'vertical'
  /** Optional callback when a step is clicked. */
  onStepClick?: (index: number) => void
  /** Estimated completion date or timeframe. */
  estimatedCompletion?: string
  /** Optional status note or next action guidance. */
  statusNote?: string
  className?: string
}

/**
 * Stepper-based tracker for company opening (CNPJ), municipal permits,
 * or vehicle transfer (despachante) workflows.
 */
export function CompanyOpeningTracker({
  title = 'Process & Registration Tracker',
  processType,
  protocolNumber,
  entityName,
  steps,
  currentStep,
  orientation = 'horizontal',
  onStepClick,
  estimatedCompletion,
  statusNote,
  className,
}: CompanyOpeningTrackerProps) {
  const processInfo = companyProcessTypeMeta[processType]

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Card>
        <Card.Content className="flex flex-col gap-5 p-5">
          <Inline space={4} verticalSpace={2} align="start" className="justify-between">
            <Stack space={1}>
              <Inline space={2} align="center">
                <Building2 aria-hidden="true" className="size-4 text-am-primary" />
                <Heading level={2} className="text-lg font-semibold text-am-foreground">
                  {title}
                </Heading>
                <Badge tone={processInfo.tone}>{processInfo.label}</Badge>
              </Inline>

              {entityName || protocolNumber ? (
                <Inline space={3} className="text-xs text-am-muted">
                  {entityName ? <Span className="font-medium text-am-foreground">{entityName}</Span> : null}
                  {protocolNumber ? <Span>Protocol: {protocolNumber}</Span> : null}
                </Inline>
              ) : null}
            </Stack>

            {estimatedCompletion ? (
              <Badge tone="neutral">
                <Inline space={1.5} align="center">
                  <Clock aria-hidden="true" className="size-3.5" />
                  <Span>ETA: {estimatedCompletion}</Span>
                </Inline>
              </Badge>
            ) : null}
          </Inline>

          <Box className="py-2">
            <Stepper
              steps={steps}
              currentStep={currentStep}
              orientation={orientation}
              onStepClick={onStepClick}
              ariaLabel={title}
            />
          </Box>

          {statusNote ? (
            <Box className="rounded-am-md border border-am-border bg-am-surface-muted px-3.5 py-2.5">
              <Inline space={2} align="center">
                <FileCheck2 aria-hidden="true" className="size-4 shrink-0 text-am-primary" />
                <Text variant="caption" className="text-am-foreground">
                  {statusNote}
                </Text>
              </Inline>
            </Box>
          ) : null}
        </Card.Content>
      </Card>
    </Region>
  )
}

export interface FinancialSnapshotProps {
  /** Section heading. */
  title?: string
  /** Supporting description below the heading. */
  subtitle?: string
  /** Reference period badge (e.g. "Q4 2026" or "11/2026"). */
  periodLabel?: string
  /** Executive KPI cards (Revenue, Expenses, Taxes, Net Result). */
  metrics: readonly (StatCardProps & { id?: string })[]
  /** Number of columns for the MetricStrip. */
  metricColumns?: 2 | 3 | 4
  /** Chart data points. */
  chartData: ChartDatum[]
  /** Optional multi-series data for Revenue x Expenses x Taxes comparison. */
  chartSeries?: ChartSeries[]
  /** Chart visualization type. */
  chartType?: ChartType
  /** Chart heading. */
  chartTitle?: string
  /** Chart supporting subtitle. */
  chartSubtitle?: string
  /** Chart height in pixels. */
  chartHeight?: number
  /** Custom value formatter (defaults to Brazilian Real currency). */
  formatValue?: (value: number) => string
  className?: string
}

/**
 * Executive financial snapshot combining a Revenue x Expenses x Taxes `MetricStrip`
 * with an interactive `Chart`.
 */
export function FinancialSnapshot({
  title = 'Executive Financial Snapshot (DRE)',
  subtitle = 'Consolidated overview of revenues, operating expenses, and tax burden.',
  periodLabel,
  metrics,
  metricColumns,
  chartData,
  chartSeries,
  chartType,
  chartTitle = 'Revenue vs. Expenses vs. Taxes',
  chartSubtitle,
  chartHeight = 260,
  formatValue = formatAccountingCurrency,
  className,
}: FinancialSnapshotProps) {
  const resolvedChartType: ChartType =
    chartType ?? (chartSeries && chartSeries.length > 0 ? 'grouped-bar' : 'bar')

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={5}>
        <Inline space={4} align="end" className="justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Heading level={2} className="text-xl font-semibold text-am-foreground">
                {title}
              </Heading>
              {periodLabel ? <Badge tone="primary">{periodLabel}</Badge> : null}
            </Inline>
            {subtitle ? (
              <Text variant="body-small" className="text-am-muted">
                {subtitle}
              </Text>
            ) : null}
          </Stack>
        </Inline>

        <MetricStrip
          items={metrics}
          columns={metricColumns}
          label="Financial indicators"
        />

        <Card>
          <Card.Content className="p-5">
            <Chart
              data={chartData}
              series={chartSeries}
              type={resolvedChartType}
              title={chartTitle}
              subtitle={chartSubtitle}
              height={chartHeight}
              formatValue={formatValue}
            />
          </Card.Content>
        </Card>
      </Stack>
    </Region>
  )
}
