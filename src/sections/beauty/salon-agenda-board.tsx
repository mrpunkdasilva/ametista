import {
  AlertTriangle,
  Calendar,
  Clock,
  Coffee,
  DollarSign,
  PackageMinus,
  Plus,
} from 'lucide-react'
import { useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Chart, type ChartDatum } from '../../components/chart/chart'
import { Checkbox } from '../../components/checkbox/checkbox'
import { Divider } from '../../components/divider/divider'
import { Input } from '../../components/input/input'
import { Select, type SelectOption } from '../../components/select/select'
import { Tabs } from '../../components/tabs/tabs'
import { Textarea } from '../../components/textarea/textarea'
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
import { MetricStrip } from '../data/metric-strip'
import type { StatCardProps } from '../data/stat-card'

export type AgendaViewRange = 'day' | 'week' | 'month'
export type AgendaGrouping = 'specialist' | 'room'
export type AgendaAppointmentStatus =
  'confirmed' | 'arrived' | 'in-service' | 'completed' | 'no-show'

export interface AgendaBlock {
  id: string
  columnId: string
  timeRange: string
  title: string
  clientName?: string
  status?: AgendaAppointmentStatus
  isBreak?: boolean
  hasConflict?: boolean
}

export interface AgendaColumn {
  id: string
  label: string
  subtitle?: string
}

export interface CheckoutStockItem {
  id: string
  name: string
  quantityUsed: number
  remainingStock: number
  lowStockThreshold: number
  unitPrice: number
}

export interface SalonAgendaBoardProps {
  /** Columns when grouped by specialist. */
  specialistColumns: readonly AgendaColumn[]
  /** Columns when grouped by room / cabin / equipment. */
  roomColumns: readonly AgendaColumn[]
  /** Scheduled blocks & break blocks. */
  blocks: readonly AgendaBlock[]
  /** Stock items linked to the active checkout (comanda). */
  checkoutStockItems: readonly CheckoutStockItem[]
  /** Operational KPIs rendered in MetricStrip. */
  metrics: readonly (StatCardProps & { id?: string })[]
  /** Chart data for occupancy / revenue trend. */
  chartData: readonly ChartDatum[]
  /** Callback when a quick appointment slot is created (with optional double-booking override). */
  onCreateAppointment?: (payload: {
    columnId: string
    timeRange: string
    clientName: string
    doubleBookingOverride: boolean
  }) => void
  /** Callback when checkout (comanda) is finalized. */
  onCloseCheckout?: (payload: {
    technicalNotes: string
    tipAmount: number
    commissionPercent: number
  }) => void
  className?: string
}

const STATUS_META: Record<
  AgendaAppointmentStatus,
  { label: string; tone: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' }
> = {
  confirmed: { label: 'Confirmed', tone: 'primary' },
  arrived: { label: 'Client arrived', tone: 'warning' },
  'in-service': { label: 'In service', tone: 'primary' },
  completed: { label: 'Completed', tone: 'success' },
  'no-show': { label: 'No-show', tone: 'danger' },
}

/**
 * Internal salon & clinic agenda board with specialist/room multi-column views,
 * Day/Week/Month toggle, break blocks, explicit double-booking override,
 * checkout (comanda) with automatic stock deduction, and MetricStrip + Chart KPIs.
 */
export function SalonAgendaBoard({
  specialistColumns,
  roomColumns,
  blocks,
  checkoutStockItems,
  metrics,
  chartData,
  onCreateAppointment,
  onCloseCheckout,
  className,
}: SalonAgendaBoardProps) {
  const [viewRange, setViewRange] = useState<AgendaViewRange>('day')
  const [grouping, setGrouping] = useState<AgendaGrouping>('specialist')
  const [quickClient, setQuickClient] = useState('')
  const [quickTime, setQuickTime] = useState('15:00 - 16:00')
  const [quickColumnId, setQuickColumnId] = useState(specialistColumns[0]?.id ?? '')
  const [doubleBookingOverride, setDoubleBookingOverride] = useState(false)

  // Checkout (Comanda) state
  const [technicalNotes, setTechnicalNotes] = useState(
    'Formula: 7.1 + 20vol OX • Blade #2 • Skin tolerant',
  )
  const [tipInput, setTipInput] = useState('15')
  const [commissionPercent, setCommissionPercent] = useState('45')
  const [stockItems, setStockItems] = useState<readonly CheckoutStockItem[]>(checkoutStockItems)
  const [checkoutClosed, setCheckoutClosed] = useState(false)

  const activeColumns = grouping === 'specialist' ? specialistColumns : roomColumns
  const columnOptions: SelectOption[] = activeColumns.map((col) => ({
    label: col.label,
    value: col.id,
  }))

  const lowStockItems = stockItems.filter((item) => item.remainingStock <= item.lowStockThreshold)
  const itemsSubtotal = stockItems.reduce(
    (sum, item) => sum + item.quantityUsed * item.unitPrice,
    0,
  )
  const parsedTip = Number.parseFloat(tipInput) || 0
  const parsedCommission = Number.parseFloat(commissionPercent) || 0
  const commissionAmount = (itemsSubtotal * parsedCommission) / 100

  const handleQuickCreate = () => {
    if (!quickClient.trim()) return
    onCreateAppointment?.({
      columnId: quickColumnId || (activeColumns[0]?.id ?? ''),
      timeRange: quickTime,
      clientName: quickClient.trim(),
      doubleBookingOverride,
    })
    setQuickClient('')
  }

  const handleFinalizeCheckout = () => {
    setStockItems((prev) =>
      prev.map((item) => ({
        ...item,
        remainingStock: Math.max(0, item.remainingStock - item.quantityUsed),
      })),
    )
    onCloseCheckout?.({
      technicalNotes,
      tipAmount: parsedTip,
      commissionPercent: parsedCommission,
    })
    setCheckoutClosed(true)
  }

  return (
    <Region aria-label="Salon internal agenda and operations" className={cn('w-full', className)}>
      <Stack space={6}>
        <MetricStrip items={metrics} label="Salon operational metrics" />

        <Card variant="elevated">
          <Card.Content className="p-5 sm:p-6">
            <Tabs
              label="Salon management workspace"
              defaultValue="agenda"
              items={[
                {
                  value: 'agenda',
                  label: 'Schedule Board',
                  content: (
                    <Stack space={5} className="pt-5">
                      <Box className="flex flex-wrap items-center justify-between gap-3">
                        <Inline space={2} role="group" aria-label="Grouping mode">
                          <Button
                            size="sm"
                            variant={grouping === 'specialist' ? 'primary' : 'secondary'}
                            aria-pressed={grouping === 'specialist'}
                            onClick={() => setGrouping('specialist')}
                          >
                            By Specialist
                          </Button>
                          <Button
                            size="sm"
                            variant={grouping === 'room' ? 'primary' : 'secondary'}
                            aria-pressed={grouping === 'room'}
                            onClick={() => setGrouping('room')}
                          >
                            By Room / Equipment
                          </Button>
                        </Inline>

                        <Inline space={2} role="group" aria-label="Calendar range">
                          {(['day', 'week', 'month'] as const).map((range) => (
                            <Button
                              key={range}
                              size="sm"
                              variant={viewRange === range ? 'primary' : 'secondary'}
                              aria-pressed={viewRange === range}
                              onClick={() => setViewRange(range)}
                              startIcon={<Calendar aria-hidden="true" className="size-3.5" />}
                            >
                              {range.charAt(0).toUpperCase() + range.slice(1)}
                            </Button>
                          ))}
                        </Inline>
                      </Box>

                      <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
                        {activeColumns.map((column) => {
                          const columnBlocks = blocks.filter(
                            (block) => block.columnId === column.id || grouping === 'room',
                          )
                          return (
                            <Card key={column.id} variant="outlined">
                              <Card.Content className="p-4">
                                <Stack space={3}>
                                  <Stack space={0.5}>
                                    <Heading
                                      level={3}
                                      className="text-sm font-semibold text-am-foreground"
                                    >
                                      {column.label}
                                    </Heading>
                                    {column.subtitle ? (
                                      <Text variant="caption" color="muted">
                                        {column.subtitle}
                                      </Text>
                                    ) : null}
                                  </Stack>

                                  <Stack space={2}>
                                    {columnBlocks.map((block) =>
                                      block.isBreak ? (
                                        <Box
                                          key={`${column.id}-${block.id}`}
                                          className="rounded-am-md border border-dashed border-am-border bg-am-surface-muted p-3"
                                        >
                                          <Inline space={2} align="center">
                                            <Coffee
                                              aria-hidden="true"
                                              className="size-4 text-am-muted"
                                            />
                                            <Stack space={0}>
                                              <Span className="text-xs font-semibold text-am-foreground">
                                                {block.title}
                                              </Span>
                                              <Span className="text-xs text-am-muted">
                                                {block.timeRange}
                                              </Span>
                                            </Stack>
                                          </Inline>
                                        </Box>
                                      ) : (
                                        <Box
                                          key={`${column.id}-${block.id}`}
                                          className="rounded-am-md border border-am-border bg-am-surface p-3"
                                        >
                                          <Stack space={1.5}>
                                            <Inline
                                              space={2}
                                              align="center"
                                              wrap
                                              className="w-full justify-between"
                                            >
                                              <Inline
                                                space={1}
                                                align="center"
                                                className="text-xs text-am-muted"
                                              >
                                                <Clock aria-hidden="true" className="size-3" />
                                                <Span>{block.timeRange}</Span>
                                              </Inline>
                                              {block.status ? (
                                                <Badge tone={STATUS_META[block.status].tone}>
                                                  {STATUS_META[block.status].label}
                                                </Badge>
                                              ) : null}
                                            </Inline>
                                            <Span className="text-sm font-semibold text-am-foreground">
                                              {block.title}
                                            </Span>
                                            {block.clientName ? (
                                              <Span className="text-xs text-am-muted">
                                                Client: {block.clientName}
                                              </Span>
                                            ) : null}
                                            {block.hasConflict ? (
                                              <Badge tone="warning" appearance="solid">
                                                Double-booked override
                                              </Badge>
                                            ) : null}
                                          </Stack>
                                        </Box>
                                      ),
                                    )}
                                  </Stack>
                                </Stack>
                              </Card.Content>
                            </Card>
                          )
                        })}
                      </Grid>

                      <Divider />

                      <Card variant="filled">
                        <Card.Content className="p-4">
                          <Stack space={3}>
                            <Heading level={3} className="text-sm font-semibold text-am-foreground">
                              Quick Slot Booking &amp; Conflict Override
                            </Heading>
                            <Grid columns={{ mobile: 1, tablet: 3 }} space={3}>
                              <Select
                                label="Specialist or room"
                                options={columnOptions}
                                value={quickColumnId}
                                onValueChange={(val) => setQuickColumnId(val ?? '')}
                              />
                              <Input
                                label="Time range"
                                value={quickTime}
                                onChange={(e) => setQuickTime(e.target.value)}
                              />
                              <Input
                                label="Client name"
                                placeholder="e.g. Lucas Mendes"
                                value={quickClient}
                                onChange={(e) => setQuickClient(e.target.value)}
                              />
                            </Grid>

                            <Checkbox
                              label="Explicit double-booking override (allow overlapping slot)"
                              checked={doubleBookingOverride}
                              onChange={(e) => setDoubleBookingOverride(e.target.checked)}
                            />

                            {doubleBookingOverride ? (
                              <Alert tone="warning" title="Double-booking override enabled">
                                This appointment will be flagged as an intentional schedule overlap.
                              </Alert>
                            ) : null}

                            <Inline className="w-full justify-end">
                              <Button
                                size="sm"
                                variant="primary"
                                disabled={!quickClient.trim()}
                                onClick={handleQuickCreate}
                                startIcon={<Plus aria-hidden="true" className="size-4" />}
                              >
                                Add to {viewRange} schedule
                              </Button>
                            </Inline>
                          </Stack>
                        </Card.Content>
                      </Card>
                    </Stack>
                  ),
                },
                {
                  value: 'checkout',
                  label: 'Checkout & Stock',
                  content: (
                    <Stack space={5} className="pt-5">
                      <Heading level={2} className="text-lg font-semibold text-am-foreground">
                        Technical Record &amp; Checkout (Comanda)
                      </Heading>

                      {lowStockItems.length > 0 ? (
                        <Alert tone="warning" title="Low cabin/retail stock alert">
                          {`Restock needed for: ${lowStockItems
                            .map((item) => `${item.name} (${item.remainingStock} left)`)
                            .join(', ')}`}
                        </Alert>
                      ) : null}

                      <Textarea
                        label="Technical procedure record"
                        value={technicalNotes}
                        onChange={(e) => setTechnicalNotes(e.target.value)}
                      />

                      <Stack space={2}>
                        <Inline space={2} align="center">
                          <PackageMinus aria-hidden="true" className="size-4 text-am-primary" />
                          <Heading level={3} className="text-sm font-semibold text-am-foreground">
                            Cabin &amp; Retail Stock Deduction
                          </Heading>
                        </Inline>
                        <List className="space-y-2">
                          {stockItems.map((item) => {
                            const isLow = item.remainingStock <= item.lowStockThreshold
                            return (
                              <ListItem
                                key={item.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-am-md border border-am-border p-3 text-sm"
                              >
                                <Stack space={0}>
                                  <Span className="font-medium text-am-foreground">
                                    {item.name}
                                  </Span>
                                  <Span className="text-xs text-am-muted">
                                    Deduct: {item.quantityUsed} unit(s) • Remaining:{' '}
                                    {item.remainingStock}
                                  </Span>
                                </Stack>
                                <Inline space={2} align="center">
                                  {isLow ? (
                                    <Badge tone="warning" appearance="solid">
                                      <Inline space={1} align="center">
                                        <AlertTriangle aria-hidden="true" className="size-3" />
                                        <Span>Low stock</Span>
                                      </Inline>
                                    </Badge>
                                  ) : null}
                                  <Span className="font-semibold text-am-foreground">
                                    ${(item.quantityUsed * item.unitPrice).toFixed(2)}
                                  </Span>
                                </Inline>
                              </ListItem>
                            )
                          })}
                        </List>
                      </Stack>

                      <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                        <Input
                          label="Tip ($)"
                          type="number"
                          min={0}
                          value={tipInput}
                          onChange={(e) => setTipInput(e.target.value)}
                        />
                        <Input
                          label="Specialist commission (%)"
                          type="number"
                          min={0}
                          max={100}
                          value={commissionPercent}
                          onChange={(e) => setCommissionPercent(e.target.value)}
                        />
                      </Grid>

                      <Box className="rounded-am-md bg-am-surface-muted p-4 text-sm">
                        <Stack space={1}>
                          <Inline space={2} align="center" className="w-full justify-between">
                            <Span className="text-am-muted">Products &amp; cabin usage</Span>
                            <Span className="font-medium">${itemsSubtotal.toFixed(2)}</Span>
                          </Inline>
                          <Inline space={2} align="center" className="w-full justify-between">
                            <Span className="text-am-muted">
                              Specialist commission ({parsedCommission}%)
                            </Span>
                            <Span className="font-medium">${commissionAmount.toFixed(2)}</Span>
                          </Inline>
                          <Inline space={2} align="center" className="w-full justify-between">
                            <Span className="font-semibold text-am-foreground">Total with tip</Span>
                            <Span className="text-base font-bold text-am-primary">
                              ${(itemsSubtotal + parsedTip).toFixed(2)}
                            </Span>
                          </Inline>
                        </Stack>
                      </Box>

                      <Inline className="w-full justify-end">
                        <Button
                          variant="primary"
                          onClick={handleFinalizeCheckout}
                          startIcon={<DollarSign aria-hidden="true" className="size-4" />}
                        >
                          Finalize Checkout &amp; Deduct Stock
                        </Button>
                      </Inline>

                      {checkoutClosed ? (
                        <Alert tone="success" title="Checkout finalized">
                          Stock quantities updated and specialist commission recorded.
                        </Alert>
                      ) : null}
                    </Stack>
                  ),
                },
                {
                  value: 'analytics',
                  label: 'Occupancy Analytics',
                  content: (
                    <Box className="pt-5">
                      <Chart
                        type="bar"
                        title="Weekly Studio Occupancy (%)"
                        subtitle="Utilization across chairs and aesthetic cabins"
                        data={[...chartData]}
                        max={100}
                        formatValue={(val) => `${val}%`}
                      />
                    </Box>
                  ),
                },
              ]}
            />
          </Card.Content>
        </Card>
      </Stack>
    </Region>
  )
}
