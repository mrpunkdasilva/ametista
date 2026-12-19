import { useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Divider } from '../../components/divider/divider'
import {
  AwardIcon,
  CheckCircleIcon,
  DownloadIcon,
  ReceiptIcon,
  SearchIcon,
  ShieldCheckIcon,
  XCircleIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { MaskedInput } from '../../components/masked-input/masked-input'
import { Textarea } from '../../components/textarea/textarea'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import { cn } from '../../lib/cn'
import {
  Article,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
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

export type BenchStageStatus =
  | 'received'
  | 'diagnostics'
  | 'awaiting-approval'
  | 'in-repair'
  | 'completed'

export interface QuoteLineItem {
  id: string
  description: string
  kind: 'part' | 'labor'
  quantity: number
  unitPrice: number
}

export type QuoteDecision = 'pending' | 'approved' | 'rejected'

export interface WarrantyCertificate {
  certificateCode: string
  issuedAt: string
  validUntil: string
  coverageMonths: number
  terms: string
}

export interface RepairOrderRecord {
  osNumber: string
  cpfDigits: string
  customerName: string
  equipmentLabel: string
  serialNumber: string
  stage: BenchStageStatus
  technicianName: string
  timeline: TimelineItem[]
  quoteItems: QuoteLineItem[]
  quoteDecision: QuoteDecision
  warranty?: WarrantyCertificate
}

export interface QuoteApprovalProps {
  osNumber: string
  items: readonly QuoteLineItem[]
  decision: QuoteDecision
  onApprove?: (osNumber: string) => void
  onReject?: (osNumber: string, reason: string) => void
  className?: string
}

export interface RepairBenchTimelineProps {
  orders: readonly RepairOrderRecord[]
  defaultOsNumber?: string
  defaultCpf?: string
  onApproveQuote?: (osNumber: string) => void
  onRejectQuote?: (osNumber: string, reason: string) => void
  onDownloadWarranty?: (order: RepairOrderRecord) => void
  className?: string
}

const STAGE_BADGE_MAP: Record<
  BenchStageStatus,
  { label: string; tone: 'neutral' | 'warning' | 'primary' | 'success' }
> = {
  received: { label: 'Received', tone: 'neutral' },
  diagnostics: { label: 'Diagnostics', tone: 'primary' },
  'awaiting-approval': { label: 'Awaiting Approval', tone: 'warning' },
  'in-repair': { label: 'In Repair', tone: 'primary' },
  completed: { label: 'Completed', tone: 'success' },
}

function formatBrl(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/**
 * Displays itemized parts and labor quote with approve/reject controls.
 */
export function QuoteApproval({
  osNumber,
  items,
  decision,
  onApprove,
  onReject,
  className,
}: QuoteApprovalProps) {
  const [rejecting, setRejecting] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')

  const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

  return (
    <Card className={className}>
      <Card.Content className="p-6">
        <Stack space={4}>
          <Inline align="center" wrap className="justify-between">
            <Inline space={2} align="center">
              <ReceiptIcon size="sm" className="text-am-primary" aria-hidden="true" />
              <Heading level={3} className="text-base font-semibold">
                Parts &amp; Labor Quote
              </Heading>
            </Inline>
            <Badge
              tone={
                decision === 'approved' ? 'success' : decision === 'rejected' ? 'danger' : 'warning'
              }
            >
              {decision === 'approved'
                ? 'Approved'
                : decision === 'rejected'
                  ? 'Rejected'
                  : 'Pending Approval'}
            </Badge>
          </Inline>

          <List className="space-y-2">
            {items.map((item) => (
              <ListItem key={item.id}>
                <Inline align="center" wrap className="w-full justify-between py-1">
                  <Stack space={0}>
                    <Text variant="body-small" className="font-medium">
                      {item.description}
                    </Text>
                    <Text variant="caption" color="muted">
                      {item.kind === 'part' ? 'Replacement part' : 'Technical labor'} &bull; Qty{' '}
                      {item.quantity} &times; {formatBrl(item.unitPrice)}
                    </Text>
                  </Stack>
                  <Span className="text-sm font-semibold">
                    {formatBrl(item.quantity * item.unitPrice)}
                  </Span>
                </Inline>
              </ListItem>
            ))}
          </List>

          <Divider />

          <Inline align="center" className="justify-between">
            <Text variant="body-small" className="font-semibold">
              Quote Total
            </Text>
            <Text className="text-lg font-bold">{formatBrl(total)}</Text>
          </Inline>

          {decision === 'pending' && (
            <Stack space={3}>
              {rejecting && (
                <Textarea
                  label="Reason for rejection (optional)"
                  placeholder="e.g. Proceed with diagnostics only or defer repair..."
                  rows={2}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                />
              )}
              <Inline space={2} wrap className="justify-end">
                {rejecting ? (
                  <>
                    <Button
                      type="button"
                      variant="tertiary"
                      size="sm"
                      onClick={() => setRejecting(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        onReject?.(osNumber, rejectionReason.trim())
                        setRejecting(false)
                      }}
                    >
                      Confirm rejection
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setRejecting(true)}
                    >
                      <XCircleIcon size="sm" aria-hidden="true" />
                      Reject quote
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => onApprove?.(osNumber)}
                    >
                      <CheckCircleIcon size="sm" aria-hidden="true" />
                      Approve quote
                    </Button>
                  </>
                )}
              </Inline>
            </Stack>
          )}
        </Stack>
      </Card.Content>
    </Card>
  )
}

/**
 * Public repair bench tracking by OS number + CPF `MaskedInput`,
 * bench `Timeline`, `QuoteApproval`, and digital warranty certificate issuance.
 */
export function RepairBenchTimeline({
  orders,
  defaultOsNumber = '',
  defaultCpf = '',
  onApproveQuote,
  onRejectQuote,
  onDownloadWarranty,
  className,
}: RepairBenchTimelineProps) {
  const [osQuery, setOsQuery] = useState(defaultOsNumber)
  const [cpfQuery, setCpfQuery] = useState(defaultCpf)
  const [cpfRaw, setCpfRaw] = useState(defaultCpf.replace(/\D/g, ''))
  const [localDecisions, setLocalDecisions] = useState<Record<string, QuoteDecision>>({})
  const [lookupError, setLookupError] = useState<string | null>(null)
  const [activeOrderOs, setActiveOrderOs] = useState<string | null>(
    defaultOsNumber && defaultCpf ? defaultOsNumber : null,
  )

  const handleLookup = () => {
    const normalizedOs = osQuery.trim().toUpperCase()
    const normalizedCpf = cpfRaw.replace(/\D/g, '')

    const match = orders.find(
      (order) => order.osNumber.toUpperCase() === normalizedOs && order.cpfDigits === normalizedCpf,
    )

    if (!match) {
      setActiveOrderOs(null)
      setLookupError('No repair order matched the provided OS number and CPF.')
      return
    }

    setLookupError(null)
    setActiveOrderOs(match.osNumber)
  }

  const activeOrder = activeOrderOs
    ? orders.find((order) => order.osNumber.toUpperCase() === activeOrderOs.toUpperCase())
    : undefined

  const effectiveDecision = activeOrder
    ? (localDecisions[activeOrder.osNumber] ?? activeOrder.quoteDecision)
    : 'pending'

  const handleApprove = (osNumber: string) => {
    setLocalDecisions((prev) => ({ ...prev, [osNumber]: 'approved' }))
    onApproveQuote?.(osNumber)
  }

  const handleReject = (osNumber: string, reason: string) => {
    setLocalDecisions((prev) => ({ ...prev, [osNumber]: 'rejected' }))
    onRejectQuote?.(osNumber, reason)
  }

  return (
    <Region aria-label="Repair bench public tracking" className={cn('w-full', className)}>
      <Stack space={6}>
        <Card>
          <Card.Content className="p-6">
            <Stack space={4}>
              <Stack space={1}>
                <Heading level={2} className="text-xl font-semibold">
                  Track Repair Order &amp; Quote
                </Heading>
                <Text variant="body-small" color="muted">
                  Enter your OS number and CPF to check repair bench progress, approve quotes, or
                  download your warranty certificate.
                </Text>
              </Stack>

              <Grid columns={{ mobile: 1, tablet: 3 }} space={4} className="items-end">
                <Input
                  label="OS Number"
                  placeholder="e.g. OS-2026-1042"
                  required
                  value={osQuery}
                  onChange={(e) => setOsQuery(e.target.value)}
                />
                <MaskedInput
                  label="Customer CPF"
                  mask="cpf"
                  required
                  value={cpfQuery}
                  onValueChange={(masked, raw) => {
                    setCpfQuery(masked)
                    setCpfRaw(raw)
                  }}
                />
                <Button type="button" variant="primary" onClick={handleLookup}>
                  <SearchIcon size="sm" aria-hidden="true" />
                  Track order
                </Button>
              </Grid>

              {lookupError && (
                <Alert tone="danger" title="Order not found">
                  {lookupError}
                </Alert>
              )}
            </Stack>
          </Card.Content>
        </Card>

        {activeOrder && (
          <Article aria-label={`Repair order ${activeOrder.osNumber}`}>
            <Stack space={4}>
              <Card>
                <Card.Content className="p-6">
                  <Stack space={4}>
                    <Inline align="center" wrap className="justify-between">
                      <Stack space={1}>
                        <Inline space={2} align="center">
                          <Heading level={3} className="text-lg font-semibold">
                            {activeOrder.osNumber}
                          </Heading>
                          <Badge tone={STAGE_BADGE_MAP[activeOrder.stage].tone}>
                            {STAGE_BADGE_MAP[activeOrder.stage].label}
                          </Badge>
                        </Inline>
                        <Text variant="body-small" color="muted">
                          {activeOrder.equipmentLabel} &bull; SN: {activeOrder.serialNumber}
                        </Text>
                      </Stack>
                      <Stack space={0} className="text-right">
                        <Text variant="caption" color="muted">
                          Assigned technician
                        </Text>
                        <Text variant="body-small" className="font-medium">
                          {activeOrder.technicianName}
                        </Text>
                      </Stack>
                    </Inline>

                    <Timeline
                      items={activeOrder.timeline}
                      ariaLabel="Repair bench progress timeline"
                    />
                  </Stack>
                </Card.Content>
              </Card>

              <QuoteApproval
                osNumber={activeOrder.osNumber}
                items={activeOrder.quoteItems}
                decision={effectiveDecision}
                onApprove={handleApprove}
                onReject={handleReject}
              />

              {activeOrder.stage === 'completed' && activeOrder.warranty && (
                <Card>
                  <Card.Content className="p-6">
                    <Stack space={4}>
                      <Inline align="center" wrap className="justify-between">
                        <Inline space={2} align="center">
                          <ShieldCheckIcon
                            size="md"
                            className="text-am-success"
                            aria-hidden="true"
                          />
                          <Heading level={3} className="text-base font-semibold">
                            Digital Warranty Certificate
                          </Heading>
                        </Inline>
                        <Badge tone="success">
                          <AwardIcon size="xs" aria-hidden="true" />
                          {activeOrder.warranty.certificateCode}
                        </Badge>
                      </Inline>

                      <DescriptionList className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <DescriptionTerm>Issued on</DescriptionTerm>
                        <DescriptionDetails>{activeOrder.warranty.issuedAt}</DescriptionDetails>
                        <DescriptionTerm>Valid until</DescriptionTerm>
                        <DescriptionDetails>{activeOrder.warranty.validUntil}</DescriptionDetails>
                        <DescriptionTerm>Coverage</DescriptionTerm>
                        <DescriptionDetails>
                          {activeOrder.warranty.coverageMonths} months
                        </DescriptionDetails>
                      </DescriptionList>

                      <Text variant="body-small" color="muted">
                        {activeOrder.warranty.terms}
                      </Text>

                      <Inline className="justify-end">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => onDownloadWarranty?.(activeOrder)}
                        >
                          <DownloadIcon size="sm" aria-hidden="true" />
                          Download certificate
                        </Button>
                      </Inline>
                    </Stack>
                  </Card.Content>
                </Card>
              )}
            </Stack>
          </Article>
        )}
      </Stack>
    </Region>
  )
}
