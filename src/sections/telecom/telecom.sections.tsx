import { useId, useMemo, useState, type FormEvent } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { DataCard } from '../../components/data-card/data-card'
import {
  DescriptionList,
  type DescriptionListItemData,
} from '../../components/description-list/description-list'
import { Divider } from '../../components/divider/divider'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  ActivityIcon,
  BarcodeIcon,
  BuildingIcon,
  CheckCircleIcon,
  CreditCardIcon,
  DownloadIcon,
  GlobeIcon,
  Icon,
  PhoneCallIcon,
  PixIcon,
  QrCodeIcon,
  ReceiptIcon,
  RefreshCwIcon,
  SearchIcon,
  ShieldCheckIcon,
  SlidersIcon,
  SmartphoneIcon,
  WifiIcon,
  ZapIcon,
  type IconComponent,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Progress } from '../../components/progress/progress'
import { QrDisplay } from '../../components/qr-display/qr-display'
import { Select, type SelectOption } from '../../components/select/select'
import { StatusDot, type StatusDotStatus } from '../../components/status-dot/status-dot'
import { Switch } from '../../components/switch/switch'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { Textarea } from '../../components/textarea/textarea'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import {
  buildEsimActivationPayload,
  buildEsimLpaUri,
  buildTelecomInvoiceSummary,
  buildTelecomUsageSummary,
  esimStatusMeta,
  formatDataAllowance,
  formatMsisdn,
  formatTelecomAccountNumber,
  formatTelecomCurrency,
  lineStatusMeta,
  normalizeEid,
  telecomInvoiceStatusMeta,
  telecomPlanCategoryMeta,
  type EsimProfileStatus,
  type LineConnectivityStatus,
  type TelecomInvoiceSummary,
  type TelecomInvoiceSummaryInput,
  type TelecomPlanCategory,
} from '../../domains/telecom/telecom.domain'
import { cn } from '../../lib/cn'
import {
  Box,
  Grid,
  Heading,
  Inline,
  List,
  ListItem,
  Region,
  Stack,
  Text,
  Time,
} from '../../primitives'

const categoryIconMap: Record<TelecomPlanCategory, IconComponent> = {
  'mobile-postpaid': SmartphoneIcon,
  'mobile-prepaid': PhoneCallIcon,
  'fiber-broadband': WifiIcon,
  'esim-travel': GlobeIcon,
  'corporate-trunk': BuildingIcon,
}

const lineStatusDotMap: Record<LineConnectivityStatus, StatusDotStatus> = {
  connected: 'online',
  roaming: 'busy',
  throttled: 'degraded',
  suspended: 'offline',
  offline: 'idle',
}

const planSortOptions: readonly SelectOption[] = [
  { value: 'recommended', label: 'Recommended first' },
  { value: 'price-asc', label: 'Lowest monthly fee' },
  { value: 'price-desc', label: 'Highest monthly fee' },
  { value: 'data-desc', label: 'Largest data allowance' },
]

const disputeReasonOptions: readonly SelectOption[] = [
  { value: 'unrecognized-roaming', label: 'Unrecognized international roaming charge' },
  { value: 'duplicate-addon', label: 'Duplicate add-on or VAS subscription' },
  { value: 'plan-discount-missing', label: 'Contracted loyalty discount not applied' },
  { value: 'service-outage', label: 'SLA outage credit adjustment' },
]

const esimLifecycleStages: readonly EsimProfileStatus[] = [
  'available',
  'pending-download',
  'installed',
  'active',
]

export interface TelecomPlanOption {
  id: string
  name: string
  category: TelecomPlanCategory
  monthlyFee: number
  /** Data allowance in GB; use `-1` for unlimited data. */
  dataAllowanceGb: number
  /** Included voice minutes; `null` indicates unlimited voice calls. */
  includedMinutes: number | null
  esimReady: boolean
  speedLabel?: string
  roamingRegions?: string
  perks: readonly string[]
  recommended?: boolean
}

export interface SelectedTelecomPlanPayload {
  plan: TelecomPlanOption
  autoDebitEnabled: boolean
  effectiveMonthlyFee: number
}

export interface TelecomPlanCatalogProps {
  plans: readonly TelecomPlanOption[]
  title?: string
  subtitle?: string
  defaultCategory?: TelecomPlanCategory | 'all'
  defaultAutoDebit?: boolean
  autoDebitDiscountPercent?: number
  selectedPlanId?: string | null
  onSelectPlan?: (payload: SelectedTelecomPlanPayload) => void
  className?: string
}

function getEffectivePlanFee(
  monthlyFee: number,
  autoDebitEnabled: boolean,
  discountPercent: number,
): number {
  if (!autoDebitEnabled || discountPercent <= 0) return monthlyFee
  const safeDiscount = Math.min(50, Math.max(0, discountPercent))
  return Number((monthlyFee * (1 - safeDiscount / 100)).toFixed(2))
}

/**
 * Interactive telecom plan catalog with category filtering, search, sorting,
 * eSIM compatibility filter, and auto-debit discount simulation.
 */
export function TelecomPlanCatalog({
  plans,
  title = 'Telecom Plans & Connectivity',
  subtitle = 'Compare 5G mobile, fiber broadband, travel eSIM, and corporate SIP bundles with transparent monthly pricing.',
  defaultCategory = 'all',
  defaultAutoDebit = true,
  autoDebitDiscountPercent = 5,
  selectedPlanId,
  onSelectPlan,
  className,
}: TelecomPlanCatalogProps) {
  const headingId = useId()
  const [activeCategory, setActiveCategory] = useState<TelecomPlanCategory | 'all'>(defaultCategory)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<string>('recommended')
  const [esimOnly, setEsimOnly] = useState(false)
  const [autoDebitEnabled, setAutoDebitEnabled] = useState(defaultAutoDebit)
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    selectedPlanId ?? null,
  )

  const effectiveSelectedId = selectedPlanId !== undefined ? selectedPlanId : internalSelectedId

  const filteredPlans = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const matching = plans.filter((plan) => {
      if (activeCategory !== 'all' && plan.category !== activeCategory) return false
      if (esimOnly && !plan.esimReady) return false
      if (!query) return true

      const categoryLabel = telecomPlanCategoryMeta[plan.category].label.toLowerCase()
      const haystack = [
        plan.name,
        categoryLabel,
        plan.speedLabel ?? '',
        plan.roamingRegions ?? '',
        ...plan.perks,
      ]
        .join(' ')
        .toLowerCase()

      return haystack.includes(query)
    })

    return [...matching].sort((a, b) => {
      if (sortBy === 'price-asc') return a.monthlyFee - b.monthlyFee
      if (sortBy === 'price-desc') return b.monthlyFee - a.monthlyFee
      if (sortBy === 'data-desc') {
        const scoreA = a.dataAllowanceGb < 0 ? Number.MAX_SAFE_INTEGER : a.dataAllowanceGb
        const scoreB = b.dataAllowanceGb < 0 ? Number.MAX_SAFE_INTEGER : b.dataAllowanceGb
        return scoreB - scoreA
      }
      if (a.recommended === b.recommended) return a.monthlyFee - b.monthlyFee
      return a.recommended ? -1 : 1
    })
  }, [activeCategory, esimOnly, plans, searchQuery, sortBy])

  const selectedPlan = useMemo(
    () => plans.find((plan) => plan.id === effectiveSelectedId) ?? null,
    [effectiveSelectedId, plans],
  )

  const handleSelectPlan = (plan: TelecomPlanOption) => {
    if (selectedPlanId === undefined) {
      setInternalSelectedId(plan.id)
    }
    onSelectPlan?.({
      plan,
      autoDebitEnabled,
      effectiveMonthlyFee: getEffectivePlanFee(
        plan.monthlyFee,
        autoDebitEnabled,
        autoDebitDiscountPercent,
      ),
    })
  }

  const handleResetFilters = () => {
    setActiveCategory('all')
    setSearchQuery('')
    setEsimOnly(false)
    setSortBy('recommended')
  }

  return (
    <Region aria-labelledby={headingId} className={cn('w-full', className)}>
      <Stack space={6}>
        <header className="flex flex-col gap-4 border-b border-am-border pb-5 lg:flex-row lg:items-end lg:justify-between">
          <Stack space={1.5}>
            <Inline space={2} align="center">
              <Badge tone="primary">Plans &amp; Offers</Badge>
              <Badge tone="neutral">{plans.length} plans</Badge>
            </Inline>
            <Heading level={2} id={headingId} className="text-xl font-bold text-am-foreground">
              {title}
            </Heading>
            {subtitle ? (
              <Text variant="body-small" className="max-w-2xl text-am-muted">
                {subtitle}
              </Text>
            ) : null}
          </Stack>

          <Box className="rounded-am-md border border-am-border bg-am-surface-muted px-4 py-3">
            <Switch
              label={`Auto-debit discount (${autoDebitDiscountPercent}% off)`}
              hint="Applies recurring invoice discount"
              checked={autoDebitEnabled}
              onChange={(event) => setAutoDebitEnabled(event.currentTarget.checked)}
            />
          </Box>
        </header>

        <Stack space={4}>
          <div
            role="group"
            aria-label="Filter plans by category"
            className="flex flex-wrap items-center gap-2"
          >
            <Button
              size="sm"
              variant={activeCategory === 'all' ? 'primary' : 'tertiary'}
              aria-pressed={activeCategory === 'all'}
              className="min-h-9"
              onClick={() => setActiveCategory('all')}
            >
              All plans
            </Button>
            {(Object.keys(telecomPlanCategoryMeta) as TelecomPlanCategory[]).map((category) => {
              const meta = telecomPlanCategoryMeta[category]
              const CategoryIcon = categoryIconMap[category]
              const active = activeCategory === category
              return (
                <Button
                  key={category}
                  size="sm"
                  variant={active ? 'primary' : 'tertiary'}
                  aria-pressed={active}
                  className="min-h-9"
                  startIcon={<Icon icon={CategoryIcon} size="xs" />}
                  onClick={() => setActiveCategory(category)}
                >
                  {meta.label}
                </Button>
              )
            })}
          </div>

          <Grid columns={{ mobile: 1, tablet: 2, desktop: 12 }} space={4} className="items-end">
            <Box className="lg:col-span-5">
              <Input
                label="Search plans"
                placeholder="Search by plan, speed, or perk..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.currentTarget.value)}
                prefix={<Icon icon={SearchIcon} size="sm" />}
              />
            </Box>
            <Box className="lg:col-span-4">
              <Select
                label="Sort plans"
                options={planSortOptions}
                value={sortBy}
                onValueChange={(value) => {
                  if (value) setSortBy(value)
                }}
              />
            </Box>
            <Box className="flex items-center lg:col-span-3">
              <Box className="w-full rounded-am-md border border-am-border bg-am-surface px-3.5 py-1.5">
                <Switch
                  label="eSIM compatible only"
                  checked={esimOnly}
                  onChange={(event) => setEsimOnly(event.currentTarget.checked)}
                />
              </Box>
            </Box>
          </Grid>

          <p role="status" aria-live="polite" className="min-h-5 text-xs font-medium text-am-muted">
            {filteredPlans.length} plan{filteredPlans.length === 1 ? '' : 's'} shown
            {selectedPlan ? ` · Selected: ${selectedPlan.name}` : ''}
          </p>
        </Stack>

        {filteredPlans.length === 0 ? (
          <EmptyState
            icon={<Icon icon={WifiIcon} size="lg" />}
            title="No plans match your filters"
            description="Adjust the category, search keyword, or eSIM compatibility toggle to explore available plans."
            action={
              <Button variant="secondary" className="min-h-9" onClick={handleResetFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={5}>
            {filteredPlans.map((plan) => {
              const meta = telecomPlanCategoryMeta[plan.category]
              const CategoryIcon = categoryIconMap[plan.category]
              const isSelected = plan.id === effectiveSelectedId
              const effectiveFee = getEffectivePlanFee(
                plan.monthlyFee,
                autoDebitEnabled,
                autoDebitDiscountPercent,
              )

              return (
                <Card
                  key={plan.id}
                  as="article"
                  variant={isSelected ? 'elevated' : 'interactive'}
                  className={cn(
                    'h-full motion-safe:transition-[border-color,box-shadow,transform]',
                    isSelected && 'border-am-primary ring-2 ring-am-primary/20',
                  )}
                >
                  <Card.Header className="gap-3">
                    <Inline space={2} align="center" className="justify-between">
                      <Badge tone={meta.tone}>
                        <Icon icon={CategoryIcon} size="xs" />
                        <span>{meta.label}</span>
                      </Badge>
                      <Inline space={1.5} align="center">
                        {plan.esimReady ? (
                          <Badge tone="neutral">
                            <Icon icon={QrCodeIcon} size="xs" />
                            <span>eSIM</span>
                          </Badge>
                        ) : null}
                        {plan.recommended ? <Badge tone="success">Best value</Badge> : null}
                      </Inline>
                    </Inline>
                    <Stack space={1}>
                      <Card.Title as="h3">{plan.name}</Card.Title>
                      <Card.Description>{meta.description}</Card.Description>
                    </Stack>
                  </Card.Header>

                  <Card.Content className="flex flex-col gap-4">
                    <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-3.5">
                      <Inline space={2} align="baseline" className="justify-between">
                        <Stack space={0}>
                          <Text variant="caption" className="text-am-muted">
                            Monthly fee
                          </Text>
                          <Text className="text-2xl font-bold text-am-foreground tabular-nums">
                            {formatTelecomCurrency(effectiveFee)}
                          </Text>
                        </Stack>
                        {autoDebitEnabled && effectiveFee < plan.monthlyFee ? (
                          <Text
                            variant="caption"
                            className="text-am-muted line-through tabular-nums"
                          >
                            {formatTelecomCurrency(plan.monthlyFee)}
                          </Text>
                        ) : null}
                      </Inline>
                    </Box>

                    <Grid columns={{ mobile: 2 }} space={3}>
                      <Box className="rounded-am-sm border border-am-border p-2.5">
                        <Text variant="caption" className="text-am-muted">
                          Data allowance
                        </Text>
                        <Text variant="body-small" className="font-semibold text-am-foreground">
                          {formatDataAllowance(plan.dataAllowanceGb)}
                        </Text>
                      </Box>
                      <Box className="rounded-am-sm border border-am-border p-2.5">
                        <Text variant="caption" className="text-am-muted">
                          Voice calls
                        </Text>
                        <Text variant="body-small" className="font-semibold text-am-foreground">
                          {plan.includedMinutes === null
                            ? 'Unlimited'
                            : `${plan.includedMinutes} min`}
                        </Text>
                      </Box>
                    </Grid>

                    {plan.speedLabel || plan.roamingRegions ? (
                      <Inline space={2} align="center" className="text-xs text-am-muted">
                        <Icon icon={ZapIcon} size="xs" tone="primary" />
                        <span>{plan.speedLabel ?? plan.roamingRegions}</span>
                      </Inline>
                    ) : null}

                    <List className="flex flex-col gap-2 text-xs text-am-foreground">
                      {plan.perks.map((perk) => (
                        <ListItem key={perk} className="flex items-start gap-2">
                          <Icon
                            icon={CheckCircleIcon}
                            size="xs"
                            tone="success"
                            className="mt-0.5 shrink-0"
                          />
                          <span>{perk}</span>
                        </ListItem>
                      ))}
                    </List>
                  </Card.Content>

                  <Card.Footer>
                    <Button
                      fullWidth
                      variant={isSelected ? 'primary' : 'secondary'}
                      aria-pressed={isSelected}
                      className="min-h-9"
                      onClick={() => handleSelectPlan(plan)}
                    >
                      {isSelected ? 'Selected plan' : 'Select plan'}
                    </Button>
                  </Card.Footer>
                </Card>
              )
            })}
          </Grid>
        )}
      </Stack>
    </Region>
  )
}

export interface TelecomSubscriberLine {
  id: string
  subscriberName: string
  msisdn: string
  iccid: string
  eid: string
  smdpAddress: string
  activationCode: string
  planName: string
  category: TelecomPlanCategory
  monthlyFee: number
  dataAllowanceGb: number
  dataUsedGb: number
  includedMinutes: number | null
  billingCycleEnd: string
  esimStatus: EsimProfileStatus
  lineStatus: LineConnectivityStatus
  roamingEnabled?: boolean
  fiveGPriority?: boolean
}

export interface EsimProvisioningPanelProps {
  lines: readonly TelecomSubscriberLine[]
  title?: string
  subtitle?: string
  defaultLineId?: string
  onUpdateEid?: (payload: { lineId: string; eidNormalized: string; lpaUri: string }) => void
  onRefreshQr?: (payload: { lineId: string; activationCode: string; lpaUri: string }) => void
  onToggleLineSetting?: (payload: {
    lineId: string
    setting: 'roaming' | 'fiveGPriority'
    enabled: boolean
  }) => void
  onChangeEsimStatus?: (payload: { lineId: string; nextStatus: EsimProfileStatus }) => void
  className?: string
}

/**
 * Digital eSIM provisioning, GSMA SGP.22 QR activation, device EID binding,
 * and line data consumption monitor.
 */
export function EsimProvisioningPanel({
  lines,
  title = 'eSIM Provisioning & Line Monitor',
  subtitle = 'Manage digital SIM activation, inspect live data consumption, and verify handset EID bindings.',
  defaultLineId,
  onUpdateEid,
  onRefreshQr,
  onToggleLineSetting,
  onChangeEsimStatus,
  className,
}: EsimProvisioningPanelProps) {
  const headingId = useId()
  const [selectedLineId, setSelectedLineId] = useState<string>(defaultLineId ?? lines[0]?.id ?? '')
  const [lineOverrides, setLineOverrides] = useState<
    Record<string, Partial<TelecomSubscriberLine>>
  >({})
  const [eidDraft, setEidDraft] = useState('')
  const [eidError, setEidError] = useState<string | undefined>(undefined)
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null)

  const baseLine = useMemo(
    () => lines.find((line) => line.id === selectedLineId) ?? lines[0],
    [lines, selectedLineId],
  )

  const activeLine = useMemo(() => {
    if (!baseLine) return undefined
    const override = lineOverrides[baseLine.id]
    return override ? { ...baseLine, ...override } : baseLine
  }, [baseLine, lineOverrides])

  const payload = useMemo(() => {
    if (!activeLine) return null
    return buildEsimActivationPayload({
      subscriberName: activeLine.subscriberName,
      iccid: activeLine.iccid,
      eid: activeLine.eid,
      smdpAddress: activeLine.smdpAddress,
      activationCode: activeLine.activationCode,
      msisdn: activeLine.msisdn,
      planName: activeLine.planName,
      status: activeLine.esimStatus,
    })
  }, [activeLine])

  const usageSummary = useMemo(() => {
    if (!activeLine) return null
    return buildTelecomUsageSummary({
      planName: activeLine.planName,
      category: activeLine.category,
      monthlyFee: activeLine.monthlyFee,
      dataAllowanceGb: activeLine.dataAllowanceGb,
      dataUsedGb: activeLine.dataUsedGb,
      includedMinutes: activeLine.includedMinutes,
      esimEnabled: true,
      billingCycleEnd: activeLine.billingCycleEnd,
    })
  }, [activeLine])

  const timelineItems = useMemo<TimelineItem[]>(() => {
    if (!activeLine) return []
    const currentStep = esimStatusMeta[activeLine.esimStatus].stepOrder
    const isTerminalWarning =
      activeLine.esimStatus === 'suspended' || activeLine.esimStatus === 'revoked'

    const baseSteps: TimelineItem[] = esimLifecycleStages.map((stage) => {
      const meta = esimStatusMeta[stage]
      let status: TimelineItem['status'] = 'upcoming'

      if (meta.stepOrder < currentStep) {
        status = 'completed'
      } else if (meta.stepOrder === currentStep && !isTerminalWarning) {
        status = stage === 'active' ? 'completed' : 'current'
      }

      return {
        id: stage,
        title: meta.label,
        description: meta.description,
        status,
        timestamp: `Step ${meta.stepOrder}`,
      }
    })

    if (isTerminalWarning) {
      const terminalMeta = esimStatusMeta[activeLine.esimStatus]
      baseSteps.push({
        id: activeLine.esimStatus,
        title: terminalMeta.label,
        description: terminalMeta.description,
        status: activeLine.esimStatus === 'revoked' ? 'error' : 'current',
        timestamp: `Step ${terminalMeta.stepOrder}`,
      })
    }

    return baseSteps
  }, [activeLine])

  if (!activeLine || !payload || !usageSummary) {
    return (
      <Region aria-labelledby={headingId} className={cn('w-full', className)}>
        <EmptyState
          icon={<Icon icon={QrCodeIcon} size="lg" />}
          title="No subscriber lines available"
          description="Provision a mobile or travel eSIM line to inspect activation status and data usage."
        />
      </Region>
    )
  }

  const lineMeta = lineStatusMeta[activeLine.lineStatus]
  const esimMeta = esimStatusMeta[activeLine.esimStatus]

  const lineOptions: SelectOption[] = lines.map((line) => ({
    value: line.id,
    label: `${line.subscriberName} — ${formatMsisdn(line.msisdn)}`,
  }))

  const descriptionItems: DescriptionListItemData[] = [
    {
      id: 'iccid',
      term: 'ICCID',
      details: payload.iccidFormatted,
      copyable: true,
      copyValue: payload.iccidFormatted,
      copyLabel: 'Copy ICCID',
    },
    {
      id: 'eid',
      term: 'Device EID',
      details: payload.eidNormalized,
      copyable: true,
      copyValue: payload.eidNormalized,
      copyLabel: 'Copy EID',
    },
    {
      id: 'msisdn',
      term: 'MSISDN',
      details: payload.msisdnFormatted,
    },
    {
      id: 'smdp',
      term: 'SM-DP+ Host',
      details: activeLine.smdpAddress,
    },
  ]

  const updateActiveLine = (patch: Partial<TelecomSubscriberLine>) => {
    setLineOverrides((prev) => ({
      ...prev,
      [activeLine.id]: { ...prev[activeLine.id], ...patch },
    }))
  }

  const handleEidSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalized = normalizeEid(eidDraft)
    if (normalized.length !== 32) {
      setEidError('Enter a valid 32-character hexadecimal EID.')
      return
    }
    setEidError(undefined)
    updateActiveLine({ eid: normalized })
    setEidDraft('')
    setStatusFeedback(`Device EID updated to ${normalized}.`)
    onUpdateEid?.({
      lineId: activeLine.id,
      eidNormalized: normalized,
      lpaUri: payload.lpaUri,
    })
  }

  const handleRefreshQr = () => {
    const nextCode = `ACT-${Math.random().toString(36).slice(2, 6).toUpperCase()}-2026`
    const nextLpa = buildEsimLpaUri(activeLine.smdpAddress, nextCode)
    updateActiveLine({
      activationCode: nextCode,
      esimStatus: 'pending-download',
    })
    setStatusFeedback(`Fresh eSIM activation code generated: ${nextCode}.`)
    onRefreshQr?.({
      lineId: activeLine.id,
      activationCode: nextCode,
      lpaUri: nextLpa,
    })
  }

  const handleStatusChange = (nextStatus: EsimProfileStatus) => {
    updateActiveLine({ esimStatus: nextStatus })
    setStatusFeedback(`eSIM status updated to ${esimStatusMeta[nextStatus].label}.`)
    onChangeEsimStatus?.({ lineId: activeLine.id, nextStatus })
  }

  const handleToggleSetting = (setting: 'roaming' | 'fiveGPriority', enabled: boolean) => {
    if (setting === 'roaming') {
      updateActiveLine({
        roamingEnabled: enabled,
        lineStatus: enabled ? 'roaming' : 'connected',
      })
    } else {
      updateActiveLine({ fiveGPriority: enabled })
    }
    setStatusFeedback(
      `${setting === 'roaming' ? 'International roaming' : '5G Standalone priority'} ${enabled ? 'enabled' : 'disabled'}.`,
    )
    onToggleLineSetting?.({ lineId: activeLine.id, setting, enabled })
  }

  const tabs: TabItem[] = [
    {
      value: 'activation',
      label: 'Activation & QR',
      content: (
        <Grid columns={{ mobile: 1, desktop: 12 }} space={5}>
          <Box className="lg:col-span-5">
            <QrDisplay
              value={payload.lpaUri}
              title="Scan eSIM QR Code"
              description="Scan with your handset camera or copy the GSMA SGP.22 LPA URI below."
              valueLabel="GSMA SGP.22 LPA URI"
              copyLabel="Copy LPA URI"
              copiedLabel="LPA URI copied"
              refreshLabel="Regenerate QR"
              status={activeLine.esimStatus === 'revoked' ? 'expired' : 'active'}
              onRefresh={handleRefreshQr}
              headingLevel="h3"
            />
          </Box>

          <Box className="lg:col-span-7">
            <Card as="article" className="h-full">
              <Card.Header>
                <Card.Title as="h3">SIM &amp; Handset Identifiers</Card.Title>
                <Card.Description>
                  Verify the embedded UICC EID before issuing or transferring an eSIM profile.
                </Card.Description>
              </Card.Header>
              <Card.Content className="flex flex-col gap-5">
                <DescriptionList items={descriptionItems} layout="horizontal" bordered size="sm" />

                <Divider />

                <form onSubmit={handleEidSubmit} noValidate className="flex flex-col gap-3">
                  <Input
                    label="Bind new device EID"
                    placeholder="890490320010088826000123456789AB"
                    hint="32 hexadecimal characters; separators are stripped automatically."
                    value={eidDraft}
                    error={eidError}
                    required
                    onChange={(event) => {
                      setEidDraft(event.currentTarget.value)
                      if (eidError) setEidError(undefined)
                    }}
                  />
                  <Inline space={2} align="center">
                    <Button type="submit" size="sm" className="min-h-9">
                      Verify &amp; bind EID
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="min-h-9"
                      startIcon={<Icon icon={RefreshCwIcon} size="xs" />}
                      onClick={handleRefreshQr}
                    >
                      Issue new QR
                    </Button>
                  </Inline>
                </form>
              </Card.Content>
            </Card>
          </Box>
        </Grid>
      ),
    },
    {
      value: 'timeline',
      label: 'Provisioning Steps',
      content: (
        <Card as="article">
          <Card.Header>
            <Card.Title as="h3">eSIM Lifecycle Timeline</Card.Title>
            <Card.Description>
              Track SM-DP+ profile allocation, device download, and network attach status.
            </Card.Description>
          </Card.Header>
          <Card.Content className="flex flex-col gap-5">
            <Timeline
              items={timelineItems}
              variant="cards"
              ariaLabel="eSIM provisioning lifecycle"
            />
            <Inline space={2} align="center" className="flex-wrap">
              <Button
                size="sm"
                variant="primary"
                className="min-h-9"
                disabled={activeLine.esimStatus === 'active'}
                onClick={() => handleStatusChange('active')}
              >
                Activate eSIM
              </Button>
              <Button
                size="sm"
                variant="secondary"
                className="min-h-9"
                disabled={activeLine.esimStatus === 'suspended'}
                onClick={() => handleStatusChange('suspended')}
              >
                Suspend profile
              </Button>
            </Inline>
          </Card.Content>
        </Card>
      ),
    },
    {
      value: 'controls',
      label: 'Line & Data Controls',
      content: (
        <Card as="article">
          <Card.Header>
            <Card.Title as="h3">Network &amp; Roaming Preferences</Card.Title>
            <Card.Description>
              Toggle real-time carrier features for {payload.msisdnFormatted}.
            </Card.Description>
          </Card.Header>
          <Card.Content className="flex flex-col gap-4">
            <Box className="rounded-am-md border border-am-border p-4">
              <Switch
                label="International roaming"
                hint="Allow data and voice registration on partner networks abroad."
                checked={Boolean(activeLine.roamingEnabled)}
                onChange={(event) => handleToggleSetting('roaming', event.currentTarget.checked)}
              />
            </Box>
            <Box className="rounded-am-md border border-am-border p-4">
              <Switch
                label="5G Standalone priority"
                hint="Prioritize low-latency 5G SA slices when available in coverage area."
                checked={Boolean(activeLine.fiveGPriority)}
                onChange={(event) =>
                  handleToggleSetting('fiveGPriority', event.currentTarget.checked)
                }
              />
            </Box>
          </Card.Content>
        </Card>
      ),
    },
  ]

  return (
    <Region aria-labelledby={headingId} className={cn('w-full', className)}>
      <Stack space={5}>
        <header className="flex flex-col gap-4 border-b border-am-border pb-5 lg:flex-row lg:items-end lg:justify-between">
          <Stack space={1.5}>
            <Inline space={2} align="center" className="flex-wrap">
              <Badge tone={payload.tone}>{payload.statusLabel}</Badge>
              <StatusDot
                status={lineStatusDotMap[activeLine.lineStatus]}
                label={lineMeta.label}
                appearance="pill"
                size="sm"
              />
            </Inline>
            <Heading level={2} id={headingId} className="text-xl font-bold text-am-foreground">
              {title}
            </Heading>
            {subtitle ? (
              <Text variant="body-small" className="max-w-2xl text-am-muted">
                {subtitle}
              </Text>
            ) : null}
          </Stack>

          {lines.length > 1 ? (
            <Box className="w-full lg:w-80">
              <Select
                label="Subscriber line"
                options={lineOptions}
                value={activeLine.id}
                onValueChange={(value) => {
                  if (value) {
                    setSelectedLineId(value)
                    setEidError(undefined)
                    setStatusFeedback(null)
                  }
                }}
              />
            </Box>
          ) : null}
        </header>

        {statusFeedback ? (
          <Alert tone="success" title="Line update confirmed">
            {statusFeedback}
          </Alert>
        ) : null}

        {usageSummary.isOverLimit ? (
          <Alert tone="danger" title="Monthly high-speed data quota exceeded">
            {usageSummary.accessibleSummary}
          </Alert>
        ) : usageSummary.isNearLimit ? (
          <Alert tone="warning" title="Approaching monthly data cap">
            {usageSummary.usagePercent}% of your {formatDataAllowance(usageSummary.dataAllowanceGb)}{' '}
            allowance has been consumed.
          </Alert>
        ) : null}

        <Grid columns={{ mobile: 1, tablet: 3 }} space={4}>
          <DataCard
            title="Data Consumption"
            value={`${formatDataAllowance(usageSummary.dataUsedGb)} / ${formatDataAllowance(usageSummary.dataAllowanceGb)}`}
            badge={<Badge tone={usageSummary.tone}>{usageSummary.usagePercent}%</Badge>}
            description={`Remaining ${formatDataAllowance(usageSummary.remainingDataGb)} · Ends ${usageSummary.billingCycleEnd}`}
            icon={<Icon icon={ActivityIcon} size="sm" />}
            footer={
              <Progress
                value={usageSummary.dataUsedGb}
                max={usageSummary.dataAllowanceGb > 0 ? usageSummary.dataAllowanceGb : 1}
                label="Monthly data allowance usage"
                showValue
              />
            }
          />
          <DataCard
            title="Connectivity State"
            value={lineMeta.label}
            description={lineMeta.description}
            icon={<Icon icon={WifiIcon} size="sm" />}
            footer={<span>Line {payload.msisdnFormatted}</span>}
          />
          <DataCard
            title="eSIM Profile Stage"
            value={payload.statusLabel}
            badge={<Badge tone={payload.tone}>Step {payload.stepOrder}/5</Badge>}
            description={esimMeta.description}
            icon={<Icon icon={ShieldCheckIcon} size="sm" />}
            footer={<span>Plan: {activeLine.planName}</span>}
          />
        </Grid>

        <Tabs items={tabs} label="eSIM and line management" defaultValue="activation" />
      </Stack>
    </Region>
  )
}

export interface TelecomInvoiceItem extends TelecomInvoiceSummaryInput {
  billingPeriod: string
  pixCode?: string
  boletoBarcode?: string
}

export interface TelecomBillingCenterProps {
  invoices: readonly TelecomInvoiceItem[]
  accountNumber: string
  customerName: string
  defaultAutoDebit?: boolean
  title?: string
  subtitle?: string
  onToggleAutoDebit?: (enabled: boolean) => void
  onPayInvoice?: (summary: TelecomInvoiceSummary) => void
  onDownloadInvoice?: (summary: TelecomInvoiceSummary) => void
  onContestInvoice?: (payload: {
    summary: TelecomInvoiceSummary
    reason: string
    details: string
  }) => void
  className?: string
}

/**
 * Telecom billing center with account KPIs, itemized invoice inspection,
 * Pix/Boleto copy actions, auto-debit toggle, and inline charge dispute workflow.
 */
export function TelecomBillingCenter({
  invoices,
  accountNumber,
  customerName,
  defaultAutoDebit = true,
  title = 'Telecom Billing & Invoices',
  subtitle = 'Review monthly charges, copy Pix or barcode lines, manage auto-debit, and submit itemized charge disputes.',
  onToggleAutoDebit,
  onPayInvoice,
  onDownloadInvoice,
  onContestInvoice,
  className,
}: TelecomBillingCenterProps) {
  const headingId = useId()
  const [autoDebitEnabled, setAutoDebitEnabled] = useState(defaultAutoDebit)
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>(invoices[0]?.invoiceId ?? '')
  const [statusOverrides, setStatusOverrides] = useState<
    Record<string, TelecomInvoiceItem['status']>
  >({})
  const [disputeOpen, setDisputeOpen] = useState(false)
  const [disputeReason, setDisputeReason] = useState<string>(disputeReasonOptions[0].value)
  const [disputeDetails, setDisputeDetails] = useState('')
  const [disputeError, setDisputeError] = useState<string | undefined>(undefined)
  const [billingFeedback, setBillingFeedback] = useState<{
    tone: 'success' | 'warning' | 'info'
    title: string
    message: string
  } | null>(null)

  const formattedAccount = useMemo(() => formatTelecomAccountNumber(accountNumber), [accountNumber])

  const resolvedInvoices = useMemo(
    () =>
      invoices.map((invoice) => {
        const overriddenStatus = statusOverrides[invoice.invoiceId] ?? invoice.status
        const resolvedItem: TelecomInvoiceItem = { ...invoice, status: overriddenStatus }
        return {
          item: resolvedItem,
          summary: buildTelecomInvoiceSummary(resolvedItem),
        }
      }),
    [invoices, statusOverrides],
  )

  const activeEntry = useMemo(
    () =>
      resolvedInvoices.find((entry) => entry.item.invoiceId === selectedInvoiceId) ??
      resolvedInvoices[0] ??
      null,
    [resolvedInvoices, selectedInvoiceId],
  )

  const openBalanceTotal = useMemo(
    () =>
      resolvedInvoices.reduce((total, entry) => {
        if (entry.summary.status === 'pending' || entry.summary.status === 'overdue') {
          return total + entry.summary.totalAmount
        }
        return total
      }, 0),
    [resolvedInvoices],
  )

  const overdueCount = useMemo(
    () => resolvedInvoices.filter((entry) => entry.summary.status === 'overdue').length,
    [resolvedInvoices],
  )

  const handleAutoDebitToggle = (checked: boolean) => {
    setAutoDebitEnabled(checked)
    setBillingFeedback({
      tone: 'info',
      title: checked ? 'Auto-debit enabled' : 'Auto-debit paused',
      message: checked
        ? 'Future invoices will be collected automatically on their due dates.'
        : 'Invoices will remain open for manual Pix or Boleto settlement.',
    })
    onToggleAutoDebit?.(checked)
  }

  const handlePayInvoice = (summary: TelecomInvoiceSummary) => {
    setStatusOverrides((prev) => ({ ...prev, [summary.invoiceId]: 'paid' }))
    setBillingFeedback({
      tone: 'success',
      title: 'Payment recorded',
      message: `Invoice ${summary.invoiceId} (${summary.totalFormatted}) marked as paid.`,
    })
    onPayInvoice?.(summary)
  }

  const handleSubmitDispute = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!activeEntry) return
    const trimmed = disputeDetails.trim()
    if (trimmed.length < 10) {
      setDisputeError('Describe the disputed charge with at least 10 characters.')
      return
    }
    setDisputeError(undefined)
    setStatusOverrides((prev) => ({ ...prev, [activeEntry.item.invoiceId]: 'contested' }))
    setDisputeOpen(false)
    setDisputeDetails('')
    setBillingFeedback({
      tone: 'warning',
      title: 'Dispute registered',
      message: `Invoice ${activeEntry.item.invoiceId} placed under dispute for audit.`,
    })
    onContestInvoice?.({
      summary: {
        ...activeEntry.summary,
        status: 'contested',
        statusLabel: telecomInvoiceStatusMeta.contested.label,
        tone: telecomInvoiceStatusMeta.contested.tone,
      },
      reason: disputeReason,
      details: trimmed,
    })
  }

  if (!activeEntry) {
    return (
      <Region aria-labelledby={headingId} className={cn('w-full', className)}>
        <EmptyState
          icon={<Icon icon={ReceiptIcon} size="lg" />}
          title="No telecom invoices available"
          description="Monthly billing statements will appear here once your first billing cycle closes."
        />
      </Region>
    )
  }

  const { item: activeInvoice, summary: activeSummary } = activeEntry

  const breakdownItems: DescriptionListItemData[] = [
    { id: 'invoice-id', term: 'Invoice ID', details: activeSummary.invoiceId },
    { id: 'account', term: 'Billing account', details: activeSummary.accountNumberFormatted },
    {
      id: 'base-plan',
      term: 'Base plan fee',
      details: formatTelecomCurrency(activeInvoice.basePlanAmount),
    },
    {
      id: 'roaming',
      term: 'Roaming charges',
      details: formatTelecomCurrency(activeInvoice.roamingCharges),
    },
    {
      id: 'addons',
      term: 'Add-on services',
      details: formatTelecomCurrency(activeInvoice.addOnCharges),
    },
    {
      id: 'discounts',
      term: 'Discounts applied',
      details: `- ${formatTelecomCurrency(activeSummary.discountAmount)}`,
    },
    {
      id: 'total',
      term: 'Total due',
      details: activeSummary.totalFormatted,
    },
  ]

  return (
    <Region aria-labelledby={headingId} className={cn('w-full', className)}>
      <Stack space={5}>
        <header className="flex flex-col gap-4 border-b border-am-border pb-5 lg:flex-row lg:items-end lg:justify-between">
          <Stack space={1.5}>
            <Inline space={2} align="center" className="flex-wrap">
              <Badge tone="primary">{formattedAccount}</Badge>
              <Badge tone="neutral">{customerName}</Badge>
            </Inline>
            <Heading level={2} id={headingId} className="text-xl font-bold text-am-foreground">
              {title}
            </Heading>
            {subtitle ? (
              <Text variant="body-small" className="max-w-2xl text-am-muted">
                {subtitle}
              </Text>
            ) : null}
          </Stack>

          <Box className="rounded-am-md border border-am-border bg-am-surface-muted px-4 py-3">
            <Switch
              label="Auto-debit active"
              hint="Automatic recurring billing settlement"
              checked={autoDebitEnabled}
              onChange={(event) => handleAutoDebitToggle(event.currentTarget.checked)}
            />
          </Box>
        </header>

        {billingFeedback ? (
          <Alert tone={billingFeedback.tone} title={billingFeedback.title}>
            {billingFeedback.message}
          </Alert>
        ) : null}

        <Grid columns={{ mobile: 1, tablet: 3 }} space={4}>
          <DataCard
            title="Open & Overdue Balance"
            value={formatTelecomCurrency(openBalanceTotal)}
            badge={
              overdueCount > 0 ? (
                <Badge tone="danger">{overdueCount} overdue</Badge>
              ) : (
                <Badge tone="success">Up to date</Badge>
              )
            }
            description="Total pending settlement across active cycles"
            icon={<Icon icon={CreditCardIcon} size="sm" />}
          />
          <DataCard
            title="Invoices Tracked"
            value={resolvedInvoices.length}
            description={`Selected: ${activeInvoice.billingPeriod}`}
            icon={<Icon icon={ReceiptIcon} size="sm" />}
          />
          <DataCard
            title="Settlement Method"
            value={autoDebitEnabled ? 'Auto-Debit' : 'Pix / Boleto'}
            description={
              autoDebitEnabled
                ? 'Scheduled debit on invoice due date'
                : 'Manual payment via Pix or barcode'
            }
            icon={<Icon icon={SlidersIcon} size="sm" />}
          />
        </Grid>

        <Grid columns={{ mobile: 1, desktop: 12 }} space={5}>
          <Box className="lg:col-span-7">
            <Stack space={3}>
              {resolvedInvoices.map(({ item, summary }) => {
                const isSelected = item.invoiceId === activeInvoice.invoiceId
                const canPay = summary.status === 'pending' || summary.status === 'overdue'

                return (
                  <Card
                    key={item.invoiceId}
                    as="article"
                    variant={isSelected ? 'elevated' : 'outlined'}
                    className={cn(
                      'motion-safe:transition-[border-color,box-shadow]',
                      isSelected && 'border-am-primary ring-2 ring-am-primary/20',
                    )}
                  >
                    <Card.Content className="flex flex-col gap-4 p-4 sm:p-5">
                      <Inline space={3} align="start" className="justify-between">
                        <Stack space={1}>
                          <Inline space={2} align="center" className="flex-wrap">
                            <Heading
                              level={3}
                              className="text-base font-semibold text-am-foreground"
                            >
                              {item.billingPeriod}
                            </Heading>
                            <Badge tone={summary.tone}>{summary.statusLabel}</Badge>
                          </Inline>
                          <Text variant="caption" className="text-am-muted">
                            Invoice {summary.invoiceId} · Due{' '}
                            <Time dateTime={item.dueDate}>{item.dueDate}</Time>
                          </Text>
                        </Stack>

                        <Text className="text-lg font-bold text-am-foreground tabular-nums">
                          {summary.totalFormatted}
                        </Text>
                      </Inline>

                      <Inline space={2} align="center" className="flex-wrap">
                        <Button
                          size="sm"
                          variant={isSelected ? 'primary' : 'secondary'}
                          aria-pressed={isSelected}
                          className="min-h-9"
                          onClick={() => {
                            setSelectedInvoiceId(item.invoiceId)
                            setDisputeOpen(false)
                            setDisputeError(undefined)
                          }}
                        >
                          {isSelected ? 'Viewing breakdown' : 'View breakdown'}
                        </Button>
                        {canPay ? (
                          <Button
                            size="sm"
                            variant="primary"
                            className="min-h-9"
                            onClick={() => handlePayInvoice(summary)}
                          >
                            Pay invoice
                          </Button>
                        ) : null}
                        {onDownloadInvoice ? (
                          <Button
                            size="sm"
                            variant="tertiary"
                            className="min-h-9"
                            startIcon={<Icon icon={DownloadIcon} size="xs" />}
                            onClick={() => onDownloadInvoice(summary)}
                          >
                            Download PDF
                          </Button>
                        ) : null}
                      </Inline>
                    </Card.Content>
                  </Card>
                )
              })}
            </Stack>
          </Box>

          <Box className="lg:col-span-5">
            <Card as="article" className="h-full">
              <Card.Header>
                <Inline space={2} align="center" className="justify-between">
                  <Card.Title as="h3">Invoice Breakdown</Card.Title>
                  <Badge tone={activeSummary.tone}>{activeSummary.statusLabel}</Badge>
                </Inline>
                <Card.Description>
                  {activeInvoice.billingPeriod} · Due {activeSummary.dueDate}
                </Card.Description>
              </Card.Header>

              <Card.Content className="flex flex-col gap-4">
                <DescriptionList items={breakdownItems} layout="horizontal" bordered size="sm" />

                {activeInvoice.pixCode || activeInvoice.boletoBarcode ? (
                  <Stack
                    space={2.5}
                    className="rounded-am-md border border-am-border bg-am-surface-muted p-3.5"
                  >
                    <Text variant="caption" className="font-semibold text-am-foreground">
                      Instant payment codes
                    </Text>
                    <Inline space={2} align="center" className="flex-wrap">
                      {activeInvoice.pixCode ? (
                        <Inline space={2} align="center">
                          <Icon icon={PixIcon} size="sm" tone="primary" />
                          <CopyButton
                            value={activeInvoice.pixCode}
                            label="Copy Pix code"
                            copiedLabel="Pix copied"
                          />
                        </Inline>
                      ) : null}
                      {activeInvoice.boletoBarcode ? (
                        <Inline space={2} align="center">
                          <Icon icon={BarcodeIcon} size="sm" tone="muted" />
                          <CopyButton
                            value={activeInvoice.boletoBarcode}
                            label="Copy barcode"
                            copiedLabel="Barcode copied"
                          />
                        </Inline>
                      ) : null}
                    </Inline>
                  </Stack>
                ) : null}

                {disputeOpen ? (
                  <form
                    onSubmit={handleSubmitDispute}
                    noValidate
                    className="flex flex-col gap-3 rounded-am-md border border-am-border p-3.5"
                  >
                    <Select
                      label="Dispute reason"
                      options={disputeReasonOptions}
                      value={disputeReason}
                      onValueChange={(value) => {
                        if (value) setDisputeReason(value)
                      }}
                    />
                    <Textarea
                      label="Dispute details"
                      placeholder="Explain the charge discrepancy or missing discount..."
                      value={disputeDetails}
                      error={disputeError}
                      required
                      onChange={(event) => {
                        setDisputeDetails(event.currentTarget.value)
                        if (disputeError) setDisputeError(undefined)
                      }}
                    />
                    <Inline space={2} align="center">
                      <Button type="submit" size="sm" className="min-h-9">
                        Submit dispute
                      </Button>
                      <Button
                        type="button"
                        variant="tertiary"
                        size="sm"
                        className="min-h-9"
                        onClick={() => {
                          setDisputeOpen(false)
                          setDisputeError(undefined)
                        }}
                      >
                        Cancel
                      </Button>
                    </Inline>
                  </form>
                ) : (
                  <Inline space={2} align="center" className="flex-wrap">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="min-h-9"
                      disabled={activeSummary.status === 'contested'}
                      onClick={() => setDisputeOpen(true)}
                    >
                      {activeSummary.status === 'contested' ? 'Dispute active' : 'Contest charge'}
                    </Button>
                  </Inline>
                )}
              </Card.Content>
            </Card>
          </Box>
        </Grid>
      </Stack>
    </Region>
  )
}
