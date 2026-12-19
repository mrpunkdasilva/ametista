import { Calendar, CheckCircle2, Download, FileText, QrCode } from 'lucide-react'
import { useMemo } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { EmptyState } from '../../components/empty-state/empty-state'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import {
  Article,
  Box,
  Grid,
  Heading,
  Inline,
  Region,
  Span,
  Stack,
  Text,
  Time,
} from '../../primitives'
import {
  formatAccountingCurrency,
  taxObligationStatusMeta,
  type TaxObligationStatus,
  type TaxObligationType,
} from './accounting-meta'

export interface TaxObligationItem {
  /** Unique identifier for the tax obligation guide. */
  id: string
  /** Tax obligation category (e.g. DAS, DARF, FGTS, INSS, IPTU). */
  taxType: TaxObligationType
  /** Display title of the guide. */
  title: string
  /** Tax competence period (e.g. "11/2026"). */
  competence: string
  /** Human-readable due date (e.g. "20/12/2026"). */
  dueDate: string
  /** Optional ISO date string for `<Time dateTime>`. */
  dueDateTime?: string
  /** Monetary amount (formatted if numeric). */
  amount: number | string
  /** Payment status of the obligation. */
  status: TaxObligationStatus
  /** Digitable barcode line for bank payment. */
  barcode?: string
  /** Pix copy-and-paste payload. */
  pixCode?: string
  /** Optional PDF URL for direct download. */
  pdfUrl?: string
}

export interface GuiaCardProps extends TaxObligationItem {
  /** Callback triggered when the PDF download button is clicked. */
  onDownloadPdf?: (id: string) => void
  /** Optional callback triggered to mark a pending/overdue guide as paid. */
  onMarkAsPaid?: (id: string) => void
  className?: string
}

/**
 * Individual tax guide card displaying obligation type, due date, payment status,
 * copyable barcode / Pix payload, and PDF download trigger.
 */
export function GuiaCard({
  id,
  taxType,
  title,
  competence,
  dueDate,
  dueDateTime,
  amount,
  status,
  barcode,
  pixCode,
  pdfUrl,
  onDownloadPdf,
  onMarkAsPaid,
  className,
}: GuiaCardProps) {
  const statusInfo = taxObligationStatusMeta[status]
  const formattedAmount = typeof amount === 'number' ? formatAccountingCurrency(amount) : amount

  return (
    <Article className={cn('h-full min-w-0', className)}>
      <Card className="h-full justify-between">
        <Card.Content className="flex flex-1 flex-col justify-between gap-4 p-5">
          <Stack space={3}>
            <Inline space={2} align="center" className="justify-between">
              <Badge tone="neutral">{taxType}</Badge>
              <Badge tone={statusInfo.tone}>{statusInfo.label}</Badge>
            </Inline>

            <Stack space={1}>
              <Heading level={3} className="text-base font-semibold text-am-foreground">
                {title}
              </Heading>
              <Inline space={3} className="text-xs text-am-muted">
                <Span>Competence: {competence}</Span>
                <Inline space={1} align="center">
                  <Calendar aria-hidden="true" className="size-3.5" />
                  <Span>Due:</Span>
                  <Time dateTime={dueDateTime}>{dueDate}</Time>
                </Inline>
              </Inline>
            </Stack>

            <Box className="rounded-am-md border border-am-border bg-am-surface-muted px-3.5 py-2.5">
              <Text variant="caption" className="text-am-muted">
                Amount due
              </Text>
              <Text className="text-xl font-bold text-am-foreground">{formattedAmount}</Text>
            </Box>

            {barcode || pixCode ? (
              <Stack space={2}>
                {barcode ? (
                  <Box className="rounded-am-md border border-am-border bg-am-surface p-2.5">
                    <Inline space={2} align="center" className="justify-between">
                      <Stack space={0} className="min-w-0 flex-1">
                        <Text variant="caption" className="font-medium text-am-muted">
                          Digitable barcode
                        </Text>
                        <Text className="truncate font-mono text-xs text-am-foreground">
                          {barcode}
                        </Text>
                      </Stack>
                      <CopyButton
                        value={barcode}
                        label="Copy barcode"
                        copiedLabel="Copied"
                        size="sm"
                        variant="secondary"
                      />
                    </Inline>
                  </Box>
                ) : null}

                {pixCode ? (
                  <Box className="rounded-am-md border border-am-border bg-am-surface p-2.5">
                    <Inline space={2} align="center" className="justify-between">
                      <Stack space={0} className="min-w-0 flex-1">
                        <Inline space={1} align="center">
                          <QrCode aria-hidden="true" className="size-3.5 text-am-muted" />
                          <Text variant="caption" className="font-medium text-am-muted">
                            Pix copy & paste
                          </Text>
                        </Inline>
                        <Text className="truncate font-mono text-xs text-am-foreground">
                          {pixCode}
                        </Text>
                      </Stack>
                      <CopyButton
                        value={pixCode}
                        label="Copy Pix"
                        copiedLabel="Copied"
                        size="sm"
                        variant="secondary"
                      />
                    </Inline>
                  </Box>
                ) : null}
              </Stack>
            ) : null}
          </Stack>

          <Inline
            space={2}
            align="center"
            className="justify-between border-t border-am-border pt-4"
          >
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                onDownloadPdf?.(id)
                if (!onDownloadPdf && pdfUrl && typeof window !== 'undefined') {
                  window.open(pdfUrl, '_blank', 'noopener,noreferrer')
                }
              }}
              startIcon={<Download aria-hidden="true" className="size-4" />}
              aria-label={`Download PDF for ${title}`}
            >
              Download PDF
            </Button>

            {status !== 'paid' && onMarkAsPaid ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => onMarkAsPaid(id)}
                startIcon={<CheckCircle2 aria-hidden="true" className="size-4" />}
              >
                Mark as paid
              </Button>
            ) : null}
          </Inline>
        </Card.Content>
      </Card>
    </Article>
  )
}

export type TaxObligationFilter = TaxObligationStatus | 'all'

export interface TaxObligationsCalendarProps {
  /** Monthly tax obligations to display. */
  obligations: readonly TaxObligationItem[]
  /** Label for the current reference month (e.g. "December 2026"). */
  monthLabel?: string
  /** Section heading. */
  title?: string
  /** Supporting description below the heading. */
  subtitle?: string
  /** Controlled status filter value. */
  statusFilter?: TaxObligationFilter
  /** Initial status filter when uncontrolled. */
  defaultStatusFilter?: TaxObligationFilter
  /** Callback fired when the active status filter changes. */
  onStatusFilterChange?: (filter: TaxObligationFilter) => void
  /** Callback triggered when a guide PDF download is requested. */
  onDownloadPdf?: (id: string) => void
  /** Optional callback triggered when marking a guide as paid. */
  onMarkAsPaid?: (id: string) => void
  /** Message shown when no obligations match the selected filter. */
  emptyMessage?: string
  className?: string
}

const FILTER_OPTIONS: readonly { value: TaxObligationFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'due', label: 'Due soon' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'paid', label: 'Paid' },
]

/**
 * Monthly tax obligations calendar with status filtering, summary counts,
 * and interactive `GuiaCard` items.
 */
export function TaxObligationsCalendar({
  obligations,
  monthLabel,
  title = 'Tax Obligations Calendar',
  subtitle = 'Track monthly tax guides, copy payment codes, and download official PDFs.',
  statusFilter,
  defaultStatusFilter = 'all',
  onStatusFilterChange,
  onDownloadPdf,
  onMarkAsPaid,
  emptyMessage = 'No tax obligations match the selected status filter.',
  className,
}: TaxObligationsCalendarProps) {
  const [activeFilter, setActiveFilter] = useControllableState<TaxObligationFilter>({
    value: statusFilter,
    defaultValue: defaultStatusFilter,
    onChange: onStatusFilterChange,
  })

  const counts = useMemo(() => {
    const summary: Record<TaxObligationFilter, number> = {
      all: obligations.length,
      due: 0,
      overdue: 0,
      paid: 0,
    }
    for (const item of obligations) {
      summary[item.status] += 1
    }
    return summary
  }, [obligations])

  const filteredObligations = useMemo(() => {
    if (activeFilter === 'all') return obligations
    return obligations.filter((item) => item.status === activeFilter)
  }, [obligations, activeFilter])

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={5}>
        <Inline space={4} verticalSpace={3} align="end" className="justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Heading level={2} className="text-xl font-semibold text-am-foreground">
                {title}
              </Heading>
              {monthLabel ? <Badge tone="primary">{monthLabel}</Badge> : null}
            </Inline>
            {subtitle ? (
              <Text variant="body-small" className="text-am-muted">
                {subtitle}
              </Text>
            ) : null}
          </Stack>

          <Inline
            space={2}
            verticalSpace={2}
            role="group"
            aria-label="Filter obligations by status"
          >
            {FILTER_OPTIONS.map((option) => {
              const isPressed = activeFilter === option.value
              return (
                <Button
                  key={option.value}
                  variant={isPressed ? 'primary' : 'secondary'}
                  size="sm"
                  aria-pressed={isPressed}
                  onClick={() => setActiveFilter(option.value)}
                >
                  {option.label} ({counts[option.value]})
                </Button>
              )
            })}
          </Inline>
        </Inline>

        {filteredObligations.length === 0 ? (
          <EmptyState
            icon={<FileText aria-hidden="true" className="size-6" />}
            title="No guides found"
            description={emptyMessage}
            action={
              activeFilter !== 'all' ? (
                <Button variant="secondary" size="sm" onClick={() => setActiveFilter('all')}>
                  Show all obligations
                </Button>
              ) : undefined
            }
          />
        ) : (
          <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
            {filteredObligations.map((item) => (
              <GuiaCard
                key={item.id}
                {...item}
                onDownloadPdf={onDownloadPdf}
                onMarkAsPaid={onMarkAsPaid}
              />
            ))}
          </Grid>
        )}
      </Stack>
    </Region>
  )
}
