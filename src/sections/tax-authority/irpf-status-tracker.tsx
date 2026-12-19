import { useMemo } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { Divider } from '../../components/divider/divider'
import {
  BankIcon,
  CalendarIcon,
  DownloadIcon,
  Icon,
  ReceiptIcon,
  ShieldAlertIcon,
} from '../../components/icon'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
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
  formatTaxCurrency,
  irpfStageMeta,
  type IrpfFilingStage,
  type TaxDeclarationType,
} from './tax-authority-meta'

const STAGE_ORDER: readonly IrpfFilingStage[] = [
  'transmitted',
  'processing',
  'refund-queue',
  'malha-fina',
  'processed',
]

export interface IrpfStatusTrackerProps {
  /** Section heading. */
  title?: string
  /** Supporting subtitle below the heading. */
  subtitle?: string
  /** Declaration regime (IRPF or IRPJ). */
  declarationType: TaxDeclarationType
  /** Fiscal exercise year (e.g. "2026 / Calendar 2025"). */
  exerciseYear: string
  /** Taxpayer full name or corporate name. */
  taxpayerName: string
  /** Masked CPF or CNPJ identifier. */
  taxpayerDocument: string
  /** Current stage in the Receita Federal processing flow. */
  currentStage: IrpfFilingStage
  /** Official declaration receipt / protocol number. */
  receiptNumber: string
  /** Human-readable transmission date. */
  transmittedAt: string
  /** Optional ISO date string for transmission `<Time>`. */
  transmittedDateTime?: string
  /** Refund batch label (e.g. "2nd Batch — 2026"). */
  refundBatch?: string
  /** Scheduled refund credit date. */
  refundDate?: string
  /** Refund amount in BRL (or formatted string). */
  refundAmount?: number | string
  /** Masked destination bank / Pix key for refund credit. */
  refundDestination?: string
  /** Optional custom timeline items overriding the default stage progression. */
  timelineItems?: readonly TimelineItem[]
  /** Optional callback to download the declaration receipt PDF. */
  onDownloadReceipt?: () => void
  /** Optional callback to start a rectification (Declaração Retificadora). */
  onStartRectification?: () => void
  className?: string
}

/**
 * Tracks IRPF/IRPJ filing progress through Receita Federal stages
 * (Transmitted -> Processing -> Refund Queue -> Malha Fina -> Processed)
 * with refund batch details and a copyable receipt number.
 */
export function IrpfStatusTracker({
  title = 'IRPF / IRPJ Return Status',
  subtitle = 'Real-time tracking of transmission, refund batch scheduling, and Receita Federal processing.',
  declarationType,
  exerciseYear,
  taxpayerName,
  taxpayerDocument,
  currentStage,
  receiptNumber,
  transmittedAt,
  transmittedDateTime,
  refundBatch,
  refundDate,
  refundAmount,
  refundDestination,
  timelineItems,
  onDownloadReceipt,
  onStartRectification,
  className,
}: IrpfStatusTrackerProps) {
  const stageInfo = irpfStageMeta[currentStage]

  const resolvedTimeline = useMemo<TimelineItem[]>(() => {
    if (timelineItems && timelineItems.length > 0) {
      return [...timelineItems]
    }

    const activeIndex = STAGE_ORDER.indexOf(currentStage)

    return STAGE_ORDER.map((stage, index) => {
      const meta = irpfStageMeta[stage]
      let status: TimelineItem['status'] = 'upcoming'

      if (index < activeIndex) {
        status = 'completed'
      } else if (index === activeIndex) {
        status = stage === 'malha-fina' ? 'error' : 'current'
      }

      return {
        id: stage,
        title: meta.label,
        description: meta.description,
        status,
        timestamp: index === 0 ? transmittedAt : undefined,
        dateTime: index === 0 ? transmittedDateTime : undefined,
      }
    })
  }, [currentStage, timelineItems, transmittedAt, transmittedDateTime])

  const formattedRefundAmount =
    typeof refundAmount === 'number' ? formatTaxCurrency(refundAmount) : refundAmount

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={5}>
        <Inline space={4} verticalSpace={3} align="end" className="justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Heading level={2} className="text-xl font-semibold text-am-foreground">
                {title}
              </Heading>
              <Badge tone="primary">{declarationType}</Badge>
              <Badge tone={stageInfo.tone}>{stageInfo.label}</Badge>
            </Inline>
            {subtitle ? (
              <Text variant="body-small" className="text-am-muted">
                {subtitle}
              </Text>
            ) : null}
          </Stack>

          <Inline space={2} align="center">
            {onDownloadReceipt ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={onDownloadReceipt}
                startIcon={<Icon icon={DownloadIcon} size="sm" />}
              >
                Download receipt
              </Button>
            ) : null}
            {onStartRectification ? (
              <Button
                variant={currentStage === 'malha-fina' ? 'primary' : 'secondary'}
                size="sm"
                onClick={onStartRectification}
              >
                File rectification
              </Button>
            ) : null}
          </Inline>
        </Inline>

        {currentStage === 'malha-fina' ? (
          <Alert tone="danger" title="Return held in Malha Fina">
            Receita Federal detected discrepancies in your return. Review the pending items below
            and submit supporting documentation or file a rectification.
          </Alert>
        ) : null}

        <Grid columns={{ mobile: 1, desktop: 12 }} space={5}>
          <Box className="lg:col-span-5">
            <Article className="h-full">
              <Card className="h-full">
                <Card.Content className="flex h-full flex-col justify-between gap-5 p-5">
                  <Stack space={4}>
                    <Inline space={2} align="center" className="justify-between">
                      <Stack space={0}>
                        <Text variant="caption" className="text-am-muted">
                          Taxpayer
                        </Text>
                        <Heading level={3} className="text-base font-semibold text-am-foreground">
                          {taxpayerName}
                        </Heading>
                        <Text variant="caption" className="font-mono text-am-muted">
                          {taxpayerDocument}
                        </Text>
                      </Stack>
                      <Badge tone="neutral">Exercise {exerciseYear}</Badge>
                    </Inline>

                    <Divider />

                    <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-3.5">
                      <Inline space={3} align="center" className="justify-between">
                        <Stack space={0.5} className="min-w-0 flex-1">
                          <Inline space={1.5} align="center">
                            <Icon icon={ReceiptIcon} size="xs" tone="muted" />
                            <Text variant="caption" className="font-medium text-am-muted">
                              Declaration receipt number
                            </Text>
                          </Inline>
                          <Text className="truncate font-mono text-sm font-semibold text-am-foreground">
                            {receiptNumber}
                          </Text>
                        </Stack>
                        <CopyButton
                          value={receiptNumber}
                          label="Copy receipt"
                          copiedLabel="Copied"
                          size="sm"
                          variant="secondary"
                        />
                      </Inline>
                    </Box>

                    <Inline space={2} align="center" className="text-xs text-am-muted">
                      <Icon icon={CalendarIcon} size="xs" tone="muted" />
                      <Span>Transmitted on:</Span>
                      <Time dateTime={transmittedDateTime}>{transmittedAt}</Time>
                    </Inline>

                    {refundBatch || formattedRefundAmount ? (
                      <Box className="rounded-am-md border border-am-border bg-am-surface p-4">
                        <Stack space={2.5}>
                          <Inline space={2} align="center" className="justify-between">
                            <Inline space={1.5} align="center">
                              <Icon icon={BankIcon} size="sm" tone="primary" />
                              <Text className="text-sm font-semibold text-am-foreground">
                                Refund Batch
                              </Text>
                            </Inline>
                            {refundBatch ? <Badge tone="primary">{refundBatch}</Badge> : null}
                          </Inline>

                          {formattedRefundAmount ? (
                            <Stack space={0}>
                              <Text variant="caption" className="text-am-muted">
                                Estimated refund amount
                              </Text>
                              <Text className="text-2xl font-bold text-am-foreground">
                                {formattedRefundAmount}
                              </Text>
                            </Stack>
                          ) : null}

                          <Inline space={4} className="text-xs text-am-muted">
                            {refundDate ? <Span>Credit date: {refundDate}</Span> : null}
                            {refundDestination ? (
                              <Span>Destination: {refundDestination}</Span>
                            ) : null}
                          </Inline>
                        </Stack>
                      </Box>
                    ) : null}
                  </Stack>

                  <Inline
                    space={2}
                    align="center"
                    className="border-t border-am-border pt-3 text-xs text-am-muted"
                  >
                    <Icon icon={ShieldAlertIcon} size="xs" tone="muted" />
                    <Span>Data synchronized with e-CAC / Receita Federal</Span>
                  </Inline>
                </Card.Content>
              </Card>
            </Article>
          </Box>

          <Box className="lg:col-span-7">
            <Card className="h-full">
              <Card.Content className="p-5">
                <Stack space={4}>
                  <Inline space={2} align="center" className="justify-between">
                    <Heading level={3} className="text-base font-semibold text-am-foreground">
                      Processing Timeline
                    </Heading>
                    <Text variant="caption" className="text-am-muted">
                      5-stage federal validation
                    </Text>
                  </Inline>

                  <Timeline
                    items={resolvedTimeline}
                    variant="default"
                    ariaLabel="IRPF processing stages"
                  />
                </Stack>
              </Card.Content>
            </Card>
          </Box>
        </Grid>
      </Stack>
    </Region>
  )
}
