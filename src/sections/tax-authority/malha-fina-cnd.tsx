import { useMemo, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { CopyButton } from '../../components/copy-button/copy-button'
import { Divider } from '../../components/divider/divider'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  FileUpload,
  type UploadedFileItem,
} from '../../components/file-upload/file-upload'
import {
  CheckCircleIcon,
  DownloadIcon,
  FileCheckIcon,
  Icon,
  RefreshCwIcon,
  SendIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
} from '../../components/icon'
import { cn } from '../../lib/cn'
import {
  Article,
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
  Time,
} from '../../primitives'
import {
  cndStatusMeta,
  discrepancySeverityMeta,
  formatTaxCurrency,
  type CndStatus,
  type DiscrepancySeverity,
} from './tax-authority-meta'

export interface MalhaFinaDiscrepancyItem {
  /** Unique identifier for the discrepancy item. */
  id: string
  /** Short title of the divergence or pending check. */
  title: string
  /** Detailed explanation of the divergence. */
  description?: string
  /** Data source flagged by Receita Federal (e.g. "DMED", "DIRF", "e-Financeira"). */
  source: string
  /** Severity level of the discrepancy. */
  severity: DiscrepancySeverity
  /** Monetary difference flagged, if applicable. */
  discrepancyAmount?: number
  /** Whether the taxpayer has attached proof / resolved the item. */
  resolved: boolean
}

export interface FederalCndCertificate {
  /** Certificate clearance status. */
  status: CndStatus
  /** Official CND certificate code. */
  certificateNumber: string
  /** Taxpayer name or company name. */
  taxpayerName: string
  /** Masked CPF or CNPJ. */
  taxpayerDocument: string
  /** Human-readable issuance timestamp. */
  issuedAt: string
  /** Optional ISO date string for issuance `<Time>`. */
  issuedDateTime?: string
  /** Human-readable expiration date. */
  validUntil: string
  /** Optional ISO date string for expiration `<Time>`. */
  validUntilDateTime?: string
  /** Verification hash / authentication code for Receita Federal portal. */
  verificationCode: string
}

export interface MalhaFinaAndCndPanelProps {
  /** Section heading. */
  title?: string
  /** Supporting subtitle below the heading. */
  subtitle?: string
  /** List of Malha Fina discrepancies or pending items. */
  discrepancies: readonly MalhaFinaDiscrepancyItem[]
  /** Callback fired when a discrepancy item is toggled. */
  onToggleDiscrepancy?: (id: string, resolved: boolean) => void
  /** Controlled uploaded supporting documents. */
  files?: UploadedFileItem[]
  /** Initial uploaded supporting documents when uncontrolled. */
  defaultFiles?: UploadedFileItem[]
  /** Callback fired when supporting documents change. */
  onFilesChange?: (files: UploadedFileItem[]) => void
  /** Callback fired when dropped/selected files fail validation. */
  onReject?: (reasons: string[]) => void
  /** Accepted file extensions or MIME types. */
  accept?: string
  /** Maximum size per file in bytes. */
  maxSizeBytes?: number
  /** Maximum number of files allowed. */
  maxFiles?: number
  /** Callback triggered when submitting supporting documentation to e-CAC. */
  onSubmitDefense?: () => void
  /** Federal CND certificate preview data. */
  cndCertificate: FederalCndCertificate
  /** Callback triggered to issue or refresh the Federal CND. */
  onIssueCnd?: () => void
  /** Callback triggered to download the CND PDF. */
  onDownloadCnd?: () => void
  className?: string
}

/**
 * Combines a Malha Fina discrepancy checklist with supporting document `FileUpload`
 * and a Federal CND (Certidão Negativa de Débitos) certificate preview.
 */
export function MalhaFinaAndCndPanel({
  title = 'Malha Fina & Federal CND',
  subtitle = 'Resolve income report discrepancies, attach supporting receipts, and issue your Federal Clearance Certificate.',
  discrepancies,
  onToggleDiscrepancy,
  files,
  defaultFiles,
  onFilesChange,
  onReject,
  accept = '.pdf,.xml,.jpg,.jpeg,.png',
  maxSizeBytes,
  maxFiles = 10,
  onSubmitDefense,
  cndCertificate,
  onIssueCnd,
  onDownloadCnd,
  className,
}: MalhaFinaAndCndPanelProps) {
  const [uncontrolledResolved, setUncontrolledResolved] = useState<Record<string, boolean>>({})

  const resolvedDiscrepancies = useMemo(
    () =>
      discrepancies.map((item) => ({
        ...item,
        resolved: onToggleDiscrepancy
          ? item.resolved
          : (uncontrolledResolved[item.id] ?? item.resolved),
      })),
    [discrepancies, onToggleDiscrepancy, uncontrolledResolved],
  )

  const resolvedCount = useMemo(
    () => resolvedDiscrepancies.filter((item) => item.resolved).length,
    [resolvedDiscrepancies],
  )

  const allResolved =
    resolvedDiscrepancies.length > 0 && resolvedCount === resolvedDiscrepancies.length

  const cndMeta = cndStatusMeta[cndCertificate.status]

  const handleToggle = (id: string, nextResolved: boolean) => {
    if (onToggleDiscrepancy) {
      onToggleDiscrepancy(id, nextResolved)
      return
    }
    setUncontrolledResolved((prev) => ({ ...prev, [id]: nextResolved }))
  }

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={5}>
        <Inline space={4} verticalSpace={3} align="end" className="justify-between">
          <Stack space={1}>
            <Heading level={2} className="text-xl font-semibold text-am-foreground">
              {title}
            </Heading>
            {subtitle ? (
              <Text variant="body-small" className="text-am-muted">
                {subtitle}
              </Text>
            ) : null}
          </Stack>

          <Badge tone={allResolved || discrepancies.length === 0 ? 'success' : 'warning'}>
            <Inline space={1.5} align="center">
              <Icon icon={CheckCircleIcon} size="xs" />
              <Span>
                {resolvedCount} of {resolvedDiscrepancies.length} discrepancies addressed
              </Span>
            </Inline>
          </Badge>
        </Inline>

        <Grid columns={{ mobile: 1, desktop: 12 }} space={5}>
          <Box className="lg:col-span-7">
            <Card className="h-full">
              <Card.Content className="flex flex-col gap-5 p-5">
                <Stack space={3}>
                  <Inline space={2} align="center" className="justify-between">
                    <Inline space={2} align="center">
                      <Icon icon={ShieldAlertIcon} size="sm" tone="warning" />
                      <Heading level={3} className="text-base font-semibold text-am-foreground">
                        Discrepancy Checklist
                      </Heading>
                    </Inline>
                    <Text variant="caption" className="text-am-muted">
                      Cross-checked against DIRF, DMED & e-Financeira
                    </Text>
                  </Inline>

                  {resolvedDiscrepancies.length === 0 ? (
                    <EmptyState
                      icon={<Icon icon={ShieldCheckIcon} size="lg" tone="success" />}
                      title="No discrepancies found"
                      description="Your return has no pending items in Malha Fina."
                    />
                  ) : (
                    <List className="flex flex-col gap-2.5">
                      {resolvedDiscrepancies.map((item) => {
                        const severityInfo = discrepancySeverityMeta[item.severity]
                        return (
                          <ListItem
                            key={item.id}
                            className="rounded-am-md border border-am-border bg-am-surface-muted px-3.5 py-2.5"
                          >
                            <Inline space={3} align="start" className="justify-between">
                              <Box className="min-w-0 flex-1">
                                <Checkbox
                                  label={
                                    <Inline space={2} align="center">
                                      <Span
                                        className={cn(
                                          'font-medium',
                                          item.resolved && 'text-am-muted line-through',
                                        )}
                                      >
                                        {item.title}
                                      </Span>
                                      {typeof item.discrepancyAmount === 'number' ? (
                                        <Badge tone="neutral">
                                          {formatTaxCurrency(item.discrepancyAmount)}
                                        </Badge>
                                      ) : null}
                                    </Inline>
                                  }
                                  hint={item.description}
                                  checked={item.resolved}
                                  onChange={(event) =>
                                    handleToggle(item.id, event.target.checked)
                                  }
                                />
                              </Box>

                              <Inline space={1.5} align="center">
                                <Badge tone="neutral">{item.source}</Badge>
                                <Badge tone={severityInfo.tone}>{severityInfo.label}</Badge>
                              </Inline>
                            </Inline>
                          </ListItem>
                        )
                      })}
                    </List>
                  )}
                </Stack>

                <Divider />

                <Stack space={3}>
                  <FileUpload
                    label="Supporting documentation (Receipts, Informes, Contracts)"
                    hint="Upload PDFs or scanned receipts to substantiate deductions and resolve Malha Fina."
                    files={files}
                    defaultFiles={defaultFiles}
                    onFilesChange={onFilesChange}
                    onReject={onReject}
                    accept={accept}
                    maxSizeBytes={maxSizeBytes}
                    maxFiles={maxFiles}
                    multiple
                  />

                  {onSubmitDefense ? (
                    <Inline space={2} align="center" className="justify-end">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={onSubmitDefense}
                        startIcon={<Icon icon={SendIcon} size="sm" />}
                      >
                        Submit supporting docs
                      </Button>
                    </Inline>
                  ) : null}
                </Stack>
              </Card.Content>
            </Card>
          </Box>

          <Box className="lg:col-span-5">
            <Article className="h-full">
              <Card className="h-full">
                <Card.Content className="flex h-full flex-col justify-between gap-5 p-5">
                  <Stack space={4}>
                    <Inline space={2} align="center" className="justify-between">
                      <Inline space={2} align="center">
                        <Icon icon={FileCheckIcon} size="sm" tone="primary" />
                        <Heading level={3} className="text-base font-semibold text-am-foreground">
                          Federal CND Preview
                        </Heading>
                      </Inline>
                      <Badge tone={cndMeta.tone}>{cndMeta.label}</Badge>
                    </Inline>

                    <Text variant="body-small" className="text-am-muted">
                      {cndMeta.summary}
                    </Text>

                    <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-4">
                      <Stack space={3}>
                        <Stack space={0}>
                          <Text variant="caption" className="text-am-muted">
                            Taxpayer
                          </Text>
                          <Text className="text-sm font-semibold text-am-foreground">
                            {cndCertificate.taxpayerName}
                          </Text>
                          <Text variant="caption" className="font-mono text-am-muted">
                            {cndCertificate.taxpayerDocument}
                          </Text>
                        </Stack>

                        <Divider />

                        <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
                          <Stack space={0}>
                            <Text variant="caption" className="text-am-muted">
                              Certificate No.
                            </Text>
                            <Text className="font-mono text-xs font-semibold text-am-foreground">
                              {cndCertificate.certificateNumber}
                            </Text>
                          </Stack>
                          <Stack space={0}>
                            <Text variant="caption" className="text-am-muted">
                              Issued on
                            </Text>
                            <Time
                              dateTime={cndCertificate.issuedDateTime}
                              className="text-xs font-medium text-am-foreground"
                            >
                              {cndCertificate.issuedAt}
                            </Time>
                          </Stack>
                        </Grid>

                        <Stack space={0}>
                          <Text variant="caption" className="text-am-muted">
                            Valid until
                          </Text>
                          <Time
                            dateTime={cndCertificate.validUntilDateTime}
                            className="text-xs font-semibold text-am-foreground"
                          >
                            {cndCertificate.validUntil}
                          </Time>
                        </Stack>
                      </Stack>
                    </Box>

                    <Box className="rounded-am-md border border-am-border bg-am-surface p-3">
                      <Inline space={2} align="center" className="justify-between">
                        <Stack space={0.5} className="min-w-0 flex-1">
                          <Text variant="caption" className="font-medium text-am-muted">
                            Authenticity verification code
                          </Text>
                          <Text className="truncate font-mono text-xs font-semibold text-am-foreground">
                            {cndCertificate.verificationCode}
                          </Text>
                        </Stack>
                        <CopyButton
                          value={cndCertificate.verificationCode}
                          label="Copy code"
                          copiedLabel="Copied"
                          size="sm"
                          variant="secondary"
                        />
                      </Inline>
                    </Box>
                  </Stack>

                  <Inline
                    space={2}
                    align="center"
                    className="justify-between border-t border-am-border pt-4"
                  >
                    {onDownloadCnd ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={onDownloadCnd}
                        startIcon={<Icon icon={DownloadIcon} size="sm" />}
                      >
                        Download CND PDF
                      </Button>
                    ) : (
                      <Span className="text-xs text-am-muted">
                        Joint RFB / PGFN certificate
                      </Span>
                    )}

                    {onIssueCnd ? (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={onIssueCnd}
                        startIcon={<Icon icon={RefreshCwIcon} size="sm" />}
                      >
                        Issue / Refresh CND
                      </Button>
                    ) : null}
                  </Inline>
                </Card.Content>
              </Card>
            </Article>
          </Box>
        </Grid>
      </Stack>
    </Region>
  )
}
