import { useId, useMemo, useState, type FormEvent } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { DataCard } from '../../components/data-card/data-card'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  AwardIcon,
  BuildingIcon,
  CalendarIcon,
  CheckCircleIcon,
  DollarSignIcon,
  FileCheckIcon,
  GlobeIcon,
  HeartIcon,
  Icon,
  MapPinIcon,
  ReceiptIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TrendingUpIcon,
  UsersIcon,
  WhatsAppIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Progress } from '../../components/progress/progress'
import { Select, type SelectOption } from '../../components/select/select'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import {
  buildCampaignImpactSummary,
  buildDonationReceiptPayload,
  buildDonorOutreachUrl,
  calculateCampaignProgress,
  campaignStatusMeta,
  donationFrequencyMeta,
  donationStatusMeta,
  formatCharityTaxId,
  formatDonorReceiptCode,
  formatNonprofitCurrency,
  grantComplianceMeta,
  impactCauseMeta,
  type CampaignStatus,
  type CharityTaxIdScheme,
  type DonationFrequency,
  type DonationStatus,
  type GrantComplianceStatus,
  type ImpactCauseCategory,
} from '../../domains/nonprofit'
import { cn } from '../../lib/cn'
import {
  Article,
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

const CAUSE_KEYS = Object.keys(impactCauseMeta) as ImpactCauseCategory[]
const FREQUENCY_KEYS = Object.keys(donationFrequencyMeta) as DonationFrequency[]
const GRANT_STATUS_KEYS = Object.keys(grantComplianceMeta) as GrantComplianceStatus[]
const DONATION_STATUS_KEYS = Object.keys(donationStatusMeta) as DonationStatus[]

const CAUSE_SELECT_OPTIONS: readonly SelectOption[] = CAUSE_KEYS.map((cause) => ({
  value: cause,
  label: impactCauseMeta[cause].label,
}))

const GRANT_STATUS_FILTER_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'All grant statuses' },
  ...GRANT_STATUS_KEYS.map((status) => ({
    value: status,
    label: grantComplianceMeta[status].label,
  })),
]

const DONATION_STATUS_FILTER_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'All receipt statuses' },
  ...DONATION_STATUS_KEYS.map((status) => ({
    value: status,
    label: donationStatusMeta[status].label,
  })),
]

const TAX_SCHEME_OPTIONS: readonly SelectOption[] = [
  { value: 'ein', label: 'US 501(c)(3) EIN' },
  { value: 'cnpj', label: 'Brazil CNPJ' },
]

/** Fundraising campaign record displayed in {@link ImpactCampaignExplorer}. */
export interface NonprofitCampaignItem {
  id: string
  title: string
  organizationName: string
  cause: ImpactCauseCategory
  status: CampaignStatus
  raisedAmount: number
  goalAmount: number
  donorCount: number
  beneficiariesReached: number
  summary: string
  location?: string
  deadlineLabel?: string
  featured?: boolean
}

/** Props for {@link ImpactCampaignExplorer}. */
export interface ImpactCampaignExplorerProps {
  campaigns: readonly NonprofitCampaignItem[]
  selectedCampaignId?: string
  title?: string
  subtitle?: string
  locale?: string
  currency?: string
  outreachPhone?: string
  onSelectCampaign?: (campaign: NonprofitCampaignItem) => void
  onDonateToCampaign?: (campaign: NonprofitCampaignItem) => void
  className?: string
}

/** Submitted gift payload produced by {@link DonationPledgeStudio}. */
export interface DonationPledgeSubmission {
  receiptCode: string
  donorName: string
  donorEmail: string
  donorPhone?: string
  organizationName: string
  taxId: string
  taxIdScheme: CharityTaxIdScheme
  cause: ImpactCauseCategory
  frequency: DonationFrequency
  status: DonationStatus
  amount: number
  donatedAt: string
  receiptPayload: string
  campaignId?: string
  campaignTitle?: string
}

/** Props for {@link DonationPledgeStudio}. */
export interface DonationPledgeStudioProps {
  organizationName: string
  taxId: string
  taxIdScheme?: CharityTaxIdScheme
  campaigns?: readonly NonprofitCampaignItem[]
  selectedCampaignId?: string
  defaultCause?: ImpactCauseCategory
  defaultFrequency?: DonationFrequency
  defaultAmount?: number
  presetAmounts?: readonly number[]
  locale?: string
  currency?: string
  outreachPhone?: string
  receiptPrefix?: string
  receiptSequenceStart?: number
  title?: string
  subtitle?: string
  onSubmitPledge?: (submission: DonationPledgeSubmission) => void
  className?: string
}

/** Institutional grant stewardship entry rendered in {@link GrantComplianceHub}. */
export interface NonprofitGrantRecord {
  id: string
  grantCode: string
  title: string
  funderName: string
  cause: ImpactCauseCategory
  complianceStatus: GrantComplianceStatus
  awardedAmount: number
  disbursedAmount: number
  nextAuditDate: string
  stewardName: string
  milestones: readonly TimelineItem[]
}

/** Donation ledger entry rendered for receipt verification in {@link GrantComplianceHub}. */
export interface DonationLedgerRecord {
  id: string
  receiptCode: string
  donorName: string
  organizationName: string
  taxId: string
  taxIdScheme?: CharityTaxIdScheme
  cause: ImpactCauseCategory
  frequency: DonationFrequency
  status: DonationStatus
  amount: number
  donatedAt: string
}

/** Props for {@link GrantComplianceHub}. */
export interface GrantComplianceHubProps {
  grants: readonly NonprofitGrantRecord[]
  donations: readonly DonationLedgerRecord[]
  title?: string
  subtitle?: string
  locale?: string
  currency?: string
  onStatusChange?: (grantId: string, nextStatus: GrantComplianceStatus) => void
  className?: string
}

function getSuggestedImpactNote(
  frequency: DonationFrequency,
  amount: number,
  cause: ImpactCauseCategory,
  locale: string,
  currency: string,
): string {
  const safeAmount = Number.isFinite(amount) && amount > 0 ? amount : 0
  const meta = donationFrequencyMeta[frequency]
  const causeLabel = impactCauseMeta[cause].label

  if (meta.intervalMonths === 0) {
    return `Direct one-time contribution of ${formatNonprofitCurrency(safeAmount, locale, currency)} allocated to ${causeLabel}.`
  }

  const cyclesPerYear = Math.round(12 / meta.intervalMonths)
  const annualTotal = safeAmount * cyclesPerYear
  return `${meta.label} (${cyclesPerYear}x/year): ${formatNonprofitCurrency(annualTotal, locale, currency)} projected annual funding for ${causeLabel}.`
}

/**
 * Campaign discovery and social impact explorer with KPI cards, cause filters,
 * search, live funding progress bars, and copyable impact briefs.
 */
export function ImpactCampaignExplorer({
  campaigns,
  selectedCampaignId,
  title = 'Active Social Impact Campaigns',
  subtitle = 'Explore verified initiatives, monitor live funding progress, and share transparent impact briefs.',
  locale = 'en-US',
  currency = 'USD',
  outreachPhone,
  onSelectCampaign,
  onDonateToCampaign,
  className,
}: ImpactCampaignExplorerProps) {
  const headingId = useId()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCause, setActiveCause] = useState<ImpactCauseCategory | 'all'>('all')
  const [internalSelectedId, setInternalSelectedId] = useState<string | undefined>(
    selectedCampaignId,
  )

  const currentSelectedId = selectedCampaignId ?? internalSelectedId

  const portfolioStats = useMemo(() => {
    const totalRaised = campaigns.reduce((sum, item) => sum + item.raisedAmount, 0)
    const activeCount = campaigns.filter(
      (item) => item.status === 'active' || item.status === 'goal-reached',
    ).length
    const totalBeneficiaries = campaigns.reduce((sum, item) => sum + item.beneficiariesReached, 0)
    const totalDonors = campaigns.reduce((sum, item) => sum + item.donorCount, 0)

    return {
      totalRaised,
      activeCount,
      totalBeneficiaries,
      totalDonors,
    }
  }, [campaigns])

  const filteredCampaigns = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return campaigns.filter((campaign) => {
      if (activeCause !== 'all' && campaign.cause !== activeCause) {
        return false
      }
      if (!normalizedQuery) {
        return true
      }

      const causeLabel = impactCauseMeta[campaign.cause].label.toLowerCase()
      return (
        campaign.title.toLowerCase().includes(normalizedQuery) ||
        campaign.organizationName.toLowerCase().includes(normalizedQuery) ||
        campaign.summary.toLowerCase().includes(normalizedQuery) ||
        (campaign.location?.toLowerCase().includes(normalizedQuery) ?? false) ||
        causeLabel.includes(normalizedQuery)
      )
    })
  }, [campaigns, activeCause, searchQuery])

  function handleChooseCampaign(campaign: NonprofitCampaignItem) {
    setInternalSelectedId(campaign.id)
    onSelectCampaign?.(campaign)
    onDonateToCampaign?.(campaign)
  }

  function handleResetFilters() {
    setSearchQuery('')
    setActiveCause('all')
  }

  return (
    <Region aria-labelledby={headingId} className={cn('w-full', className)}>
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <Stack space={1.5}>
            <Inline space={2} align="center">
              <Badge tone="primary">
                <Icon icon={GlobeIcon} size="xs" />
                Social Impact Portfolio
              </Badge>
              <Badge tone="success">
                <Icon icon={ShieldCheckIcon} size="xs" />
                Verified Nonprofits
              </Badge>
            </Inline>
            <Heading id={headingId} level={2} variant="title-2">
              {title}
            </Heading>
            <Text variant="body-small" color="muted" className="max-w-2xl">
              {subtitle}
            </Text>
          </Stack>

          <Box
            role="status"
            aria-live="polite"
            background="muted"
            radius="md"
            paddingX={3}
            paddingY={2}
            className="shrink-0"
          >
            <Text variant="caption" color="foreground" className="font-semibold tabular-nums">
              Showing {filteredCampaigns.length} of {campaigns.length} campaigns
            </Text>
          </Box>
        </LandmarkHeader>

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
          <DataCard
            title="Total Raised"
            value={portfolioStats.totalRaised}
            formatValue={(val) => formatNonprofitCurrency(val, locale, currency)}
            description={`Across ${campaigns.length} initiatives`}
            icon={<Icon icon={DollarSignIcon} size="sm" />}
            headingLevel="h3"
            optimizeOffscreen
          />
          <DataCard
            title="Active & Funded"
            value={portfolioStats.activeCount}
            description="Campaigns currently receiving gifts"
            icon={<Icon icon={TrendingUpIcon} size="sm" />}
            headingLevel="h3"
            optimizeOffscreen
          />
          <DataCard
            title="Beneficiaries Reached"
            value={portfolioStats.totalBeneficiaries.toLocaleString(locale)}
            description="Direct community members served"
            icon={<Icon icon={UsersIcon} size="sm" />}
            headingLevel="h3"
            optimizeOffscreen
          />
          <DataCard
            title="Community Donors"
            value={portfolioStats.totalDonors.toLocaleString(locale)}
            description="Verified individual & partner gifts"
            icon={<Icon icon={HeartIcon} size="sm" />}
            headingLevel="h3"
            optimizeOffscreen
          />
        </Grid>

        <Box background="muted" radius="lg" border padding={4}>
          <Stack space={4}>
            <Grid columns={{ mobile: 1, tablet: 2 }} space={4} className="items-end">
              <Input
                label="Search campaigns"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by cause, city, or organization..."
                prefix={<Icon icon={SearchIcon} size="sm" />}
              />

              <Stack space={1.5}>
                <Text variant="body-small" className="font-medium text-am-foreground">
                  Filter by cause
                </Text>
                <Inline space={2} verticalSpace={2}>
                  <Button
                    variant={activeCause === 'all' ? 'primary' : 'secondary'}
                    size="sm"
                    className="min-h-9"
                    aria-pressed={activeCause === 'all'}
                    onClick={() => setActiveCause('all')}
                  >
                    All Causes
                  </Button>
                  {CAUSE_KEYS.map((causeKey) => {
                    const isActive = activeCause === causeKey
                    return (
                      <Button
                        key={causeKey}
                        variant={isActive ? 'primary' : 'secondary'}
                        size="sm"
                        className="min-h-9"
                        aria-pressed={isActive}
                        onClick={() => setActiveCause(causeKey)}
                      >
                        {impactCauseMeta[causeKey].label}
                      </Button>
                    )
                  })}
                </Inline>
              </Stack>
            </Grid>
          </Stack>
        </Box>

        {filteredCampaigns.length === 0 ? (
          <EmptyState
            icon={<Icon icon={SearchIcon} size="lg" />}
            title="No matching campaigns found"
            description="Adjust your search query or clear the selected cause filter to see all active initiatives."
            action={
              <Button variant="primary" className="min-h-9" onClick={handleResetFilters}>
                Reset campaign filters
              </Button>
            }
          />
        ) : (
          <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
            {filteredCampaigns.map((campaign) => {
              const causeInfo = impactCauseMeta[campaign.cause]
              const statusInfo = campaignStatusMeta[campaign.status]
              const progress = calculateCampaignProgress(campaign.raisedAmount, campaign.goalAmount)
              const impactBrief = buildCampaignImpactSummary({
                campaignTitle: campaign.title,
                organizationName: campaign.organizationName,
                cause: campaign.cause,
                status: campaign.status,
                raisedAmount: campaign.raisedAmount,
                goalAmount: campaign.goalAmount,
                donorCount: campaign.donorCount,
                beneficiariesReached: campaign.beneficiariesReached,
              })
              const isSelected = currentSelectedId === campaign.id

              return (
                <Card
                  key={campaign.id}
                  as="article"
                  variant="elevated"
                  className={cn(
                    'motion-safe:transition-colors',
                    isSelected && 'border-am-primary ring-2 ring-am-primary/20',
                  )}
                >
                  <Card.Header>
                    <Inline space={2} verticalSpace={1.5}>
                      <Badge tone={causeInfo.tone}>{causeInfo.label}</Badge>
                      <Badge tone={statusInfo.tone}>{statusInfo.label}</Badge>
                      {campaign.featured ? (
                        <Badge tone="primary" appearance="outline">
                          <Icon icon={SparklesIcon} size="xs" />
                          Featured
                        </Badge>
                      ) : null}
                    </Inline>
                    <Card.Eyebrow className="mt-1">{campaign.organizationName}</Card.Eyebrow>
                    <Card.Title as="h3">{campaign.title}</Card.Title>
                    <Card.Description>{campaign.summary}</Card.Description>
                  </Card.Header>

                  <Card.Content>
                    <Stack space={4}>
                      <Stack space={2}>
                        <Inline space={2} className="justify-between">
                          <Text variant="body-small" className="font-semibold tabular-nums">
                            {formatNonprofitCurrency(progress.raisedAmount, locale, currency)}{' '}
                            raised
                          </Text>
                          <Text variant="caption" color="muted" className="tabular-nums">
                            Goal: {formatNonprofitCurrency(progress.goalAmount, locale, currency)} (
                            {progress.percentFunded}%)
                          </Text>
                        </Inline>
                        <Progress
                          label={`Funding progress for ${campaign.title}`}
                          value={Math.min(100, progress.percentFunded)}
                          max={100}
                        />
                        <Text variant="caption" color="muted" className="tabular-nums">
                          {progress.isGoalReached
                            ? 'Funding goal reached — surplus supports expanded outreach.'
                            : `${formatNonprofitCurrency(progress.remainingAmount, locale, currency)} remaining to reach goal`}
                        </Text>
                      </Stack>

                      <Inline space={4} verticalSpace={2} className="text-xs text-am-muted">
                        <Span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Icon icon={HeartIcon} size="xs" tone="primary" />
                          {campaign.donorCount.toLocaleString(locale)} donors
                        </Span>
                        <Span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Icon icon={UsersIcon} size="xs" tone="success" />
                          {campaign.beneficiariesReached.toLocaleString(locale)} beneficiaries
                        </Span>
                        {campaign.location ? (
                          <Span className="inline-flex items-center gap-1.5">
                            <Icon icon={MapPinIcon} size="xs" />
                            {campaign.location}
                          </Span>
                        ) : null}
                        {campaign.deadlineLabel ? (
                          <Span className="inline-flex items-center gap-1.5">
                            <Icon icon={CalendarIcon} size="xs" />
                            {campaign.deadlineLabel}
                          </Span>
                        ) : null}
                      </Inline>
                    </Stack>
                  </Card.Content>

                  <Card.Footer className="flex-wrap justify-between">
                    <Inline space={2} verticalSpace={2}>
                      <Button
                        variant={isSelected ? 'secondary' : 'primary'}
                        size="sm"
                        className="min-h-9"
                        aria-pressed={isSelected}
                        onClick={() => handleChooseCampaign(campaign)}
                        startIcon={
                          isSelected ? (
                            <Icon icon={CheckCircleIcon} size="xs" />
                          ) : (
                            <Icon icon={HeartIcon} size="xs" />
                          )
                        }
                      >
                        {isSelected ? 'Selected for Gift' : 'Donate to Campaign'}
                      </Button>

                      <CopyButton
                        value={impactBrief}
                        label="Copy Impact Brief"
                        copiedLabel="Brief Copied"
                        variant="tertiary"
                        size="sm"
                        className="min-h-9"
                      />
                    </Inline>

                    {outreachPhone ? (
                      <a
                        href={buildDonorOutreachUrl(
                          outreachPhone,
                          `Hello! I would like to learn more about "${campaign.title}" (${campaign.organizationName}).`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-am-md border border-am-border px-3 py-1.5 text-xs font-semibold text-am-foreground motion-safe:transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                      >
                        <Icon icon={WhatsAppIcon} size="xs" tone="success" />
                        Ask Coordinator
                      </a>
                    ) : null}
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

/**
 * Interactive donation pledge and tax-deductible receipt generator supporting
 * one-time and recurring gifts, EIN/CNPJ verification, and audit JSON payloads.
 */
export function DonationPledgeStudio({
  organizationName,
  taxId,
  taxIdScheme = 'ein',
  campaigns = [],
  selectedCampaignId,
  defaultCause = 'education',
  defaultFrequency = 'monthly',
  defaultAmount = 50,
  presetAmounts = [25, 50, 100, 250],
  locale = 'en-US',
  currency = 'USD',
  outreachPhone,
  receiptPrefix = 'NP',
  receiptSequenceStart = 124,
  title = 'Make a Verifiable Gift',
  subtitle = 'Choose your giving cadence, designate a social impact cause, and receive an instant tax-ready receipt.',
  onSubmitPledge,
  className,
}: DonationPledgeStudioProps) {
  const headingId = useId()
  const activeCampaign = useMemo(
    () => campaigns.find((item) => item.id === selectedCampaignId),
    [campaigns, selectedCampaignId],
  )

  const [frequency, setFrequency] = useState<DonationFrequency>(defaultFrequency)
  const [cause, setCause] = useState<ImpactCauseCategory>(activeCampaign?.cause ?? defaultCause)
  const [amountInput, setAmountInput] = useState<string>(String(defaultAmount))
  const [donorName, setDonorName] = useState('')
  const [donorEmail, setDonorEmail] = useState('')
  const [donorPhone, setDonorPhone] = useState('')
  const [selectedScheme, setSelectedScheme] = useState<CharityTaxIdScheme>(taxIdScheme)
  const [sequenceCounter, setSequenceCounter] = useState(receiptSequenceStart)
  const [errors, setErrors] = useState<{
    amount?: string
    donorName?: string
    donorEmail?: string
  }>({})
  const [lastSubmission, setLastSubmission] = useState<DonationPledgeSubmission | null>(null)

  const resolvedCause = activeCampaign?.cause ?? cause
  const numericAmount = Number(amountInput)
  const formattedTaxId = formatCharityTaxId(taxId, selectedScheme)

  const frequencyTabs: TabItem[] = useMemo(
    () =>
      FREQUENCY_KEYS.map((freqKey) => {
        const meta = donationFrequencyMeta[freqKey]
        return {
          value: freqKey,
          label: meta.label,
          content: (
            <Box background="muted" radius="md" border padding={3} className="min-h-[4.5rem]">
              <Stack space={1}>
                <Inline space={2} align="center">
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                  <Text variant="caption" color="muted">
                    {meta.intervalMonths === 0
                      ? 'Single immediate disbursement'
                      : `Recurring every ${meta.intervalMonths} month(s)`}
                  </Text>
                </Inline>
                <Text variant="body-small" color="foreground" className="tabular-nums">
                  {getSuggestedImpactNote(freqKey, numericAmount, resolvedCause, locale, currency)}
                </Text>
              </Stack>
            </Box>
          ),
        }
      }),
    [numericAmount, resolvedCause, locale, currency],
  )

  function handlePresetSelect(amount: number) {
    setAmountInput(String(amount))
    setErrors((prev) => ({ ...prev, amount: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: { amount?: string; donorName?: string; donorEmail?: string } = {}
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Enter a valid donation amount greater than zero.'
    }
    if (!donorName.trim()) {
      nextErrors.donorName = 'Please enter the donor name for the official receipt.'
    }
    if (!donorEmail.trim() || !donorEmail.includes('@')) {
      nextErrors.donorEmail = 'Please enter a valid email address for receipt delivery.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const donatedAt = new Date().toISOString().slice(0, 10)
    const year = Number(donatedAt.slice(0, 4)) || 2026
    const receiptCode = formatDonorReceiptCode(receiptPrefix, year, sequenceCounter)
    const status: DonationStatus = 'receipt-issued'

    const receiptPayload = buildDonationReceiptPayload({
      receiptCode,
      donorName: donorName.trim(),
      organizationName,
      taxId,
      taxIdScheme: selectedScheme,
      cause: resolvedCause,
      frequency,
      status,
      amount: numericAmount,
      donatedAt,
    })

    const submission: DonationPledgeSubmission = {
      receiptCode,
      donorName: donorName.trim(),
      donorEmail: donorEmail.trim(),
      donorPhone: donorPhone.trim() || undefined,
      organizationName,
      taxId: formattedTaxId,
      taxIdScheme: selectedScheme,
      cause: resolvedCause,
      frequency,
      status,
      amount: Number(numericAmount.toFixed(2)),
      donatedAt,
      receiptPayload,
      campaignId: activeCampaign?.id,
      campaignTitle: activeCampaign?.title,
    }

    setErrors({})
    setSequenceCounter((prev) => prev + 1)
    setLastSubmission(submission)
    onSubmitPledge?.(submission)
  }

  function handleResetPledge() {
    setLastSubmission(null)
    setErrors({})
  }

  return (
    <Region aria-labelledby={headingId} className={cn('w-full', className)}>
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-2">
          <Inline space={2} align="center">
            <Badge tone="success">
              <Icon icon={ShieldCheckIcon} size="xs" />
              Tax ID Verified: {formattedTaxId}
            </Badge>
            {activeCampaign ? <Badge tone="primary">Campaign: {activeCampaign.title}</Badge> : null}
          </Inline>
          <Heading id={headingId} level={2} variant="title-2">
            {title}
          </Heading>
          <Text variant="body-small" color="muted" className="max-w-2xl">
            {subtitle}
          </Text>
        </LandmarkHeader>

        <Grid columns={{ mobile: 1, desktop: 12 }} space={5}>
          <Box className="lg:col-span-7">
            <Card as="article" variant="elevated">
              <Card.Header>
                <Card.Title as="h3">Configure Your Gift</Card.Title>
                <Card.Description>
                  Select a giving frequency, choose or customize an amount, and generate your
                  verifiable donation receipt.
                </Card.Description>
              </Card.Header>

              <Card.Content>
                <form onSubmit={handleSubmit} noValidate>
                  <Stack space={5}>
                    <Stack space={2}>
                      <Text variant="body-small" className="font-medium text-am-foreground">
                        Giving frequency
                      </Text>
                      <Tabs
                        label="Donation frequency options"
                        value={frequency}
                        onValueChange={(val) => setFrequency(val as DonationFrequency)}
                        items={frequencyTabs}
                      />
                    </Stack>

                    <Stack space={2.5}>
                      <Text variant="body-small" className="font-medium text-am-foreground">
                        Quick gift presets
                      </Text>
                      <Inline space={2} verticalSpace={2}>
                        {presetAmounts.map((preset) => {
                          const isSelected = numericAmount === preset
                          return (
                            <Button
                              key={preset}
                              variant={isSelected ? 'primary' : 'secondary'}
                              size="sm"
                              className="min-h-9 tabular-nums"
                              aria-pressed={isSelected}
                              onClick={() => handlePresetSelect(preset)}
                            >
                              {formatNonprofitCurrency(preset, locale, currency)}
                            </Button>
                          )
                        })}
                      </Inline>

                      <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                        <Input
                          label={`Gift amount (${currency})`}
                          type="number"
                          min={1}
                          step="any"
                          required
                          value={amountInput}
                          onChange={(event) => {
                            setAmountInput(event.target.value)
                            setErrors((prev) => ({ ...prev, amount: undefined }))
                          }}
                          error={errors.amount}
                          hint="100% directed to the designated impact program."
                        />

                        <Select
                          label="Designated cause"
                          options={CAUSE_SELECT_OPTIONS}
                          value={resolvedCause}
                          disabled={Boolean(activeCampaign)}
                          hint={
                            activeCampaign
                              ? `Locked to campaign "${activeCampaign.title}"`
                              : impactCauseMeta[resolvedCause].description
                          }
                          onValueChange={(value) => {
                            if (value) {
                              setCause(value as ImpactCauseCategory)
                            }
                          }}
                        />
                      </Grid>
                    </Stack>

                    <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                      <Input
                        label="Donor full name"
                        required
                        autoComplete="name"
                        value={donorName}
                        placeholder="e.g. Clara Mendes"
                        onChange={(event) => {
                          setDonorName(event.target.value)
                          setErrors((prev) => ({ ...prev, donorName: undefined }))
                        }}
                        error={errors.donorName}
                      />

                      <Input
                        label="Receipt email"
                        type="email"
                        required
                        autoComplete="email"
                        value={donorEmail}
                        placeholder="clara@example.org"
                        onChange={(event) => {
                          setDonorEmail(event.target.value)
                          setErrors((prev) => ({ ...prev, donorEmail: undefined }))
                        }}
                        error={errors.donorEmail}
                      />
                    </Grid>

                    <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                      <Input
                        label="WhatsApp or phone (optional)"
                        type="tel"
                        autoComplete="tel"
                        value={donorPhone}
                        placeholder="+1 (212) 555-0144"
                        onChange={(event) => setDonorPhone(event.target.value)}
                      />

                      <Select
                        label="Tax ID format"
                        options={TAX_SCHEME_OPTIONS}
                        value={selectedScheme}
                        onValueChange={(value) => {
                          if (value === 'ein' || value === 'cnpj') {
                            setSelectedScheme(value)
                          }
                        }}
                        hint={`Formatted identifier: ${formattedTaxId}`}
                      />
                    </Grid>

                    <Inline space={3} className="justify-between pt-1">
                      <Button
                        type="submit"
                        variant="primary"
                        size="md"
                        className="min-h-9"
                        startIcon={<Icon icon={HeartIcon} size="sm" />}
                      >
                        Issue Pledge & Receipt
                      </Button>

                      {lastSubmission ? (
                        <Button
                          variant="tertiary"
                          size="md"
                          className="min-h-9"
                          onClick={handleResetPledge}
                        >
                          Edit or New Gift
                        </Button>
                      ) : null}
                    </Inline>
                  </Stack>
                </form>
              </Card.Content>
            </Card>
          </Box>

          <Box className="lg:col-span-5">
            <Card as="article" variant="filled" className="h-full">
              <Card.Header>
                <Inline space={2} align="center">
                  <Icon icon={ReceiptIcon} size="sm" tone="primary" />
                  <Card.Title as="h3">Receipt & Audit Preview</Card.Title>
                </Inline>
                <Card.Description>
                  {lastSubmission
                    ? 'Verifiable receipt issued and ready for donor records.'
                    : 'Live preview updates immediately as you configure your gift.'}
                </Card.Description>
              </Card.Header>

              <Card.Content>
                <Stack space={4}>
                  {lastSubmission ? (
                    <Alert title={`Receipt ${lastSubmission.receiptCode} issued`} tone="success">
                      Thank you, {lastSubmission.donorName}. Your{' '}
                      {donationFrequencyMeta[lastSubmission.frequency].label.toLowerCase()} gift of{' '}
                      {formatNonprofitCurrency(lastSubmission.amount, locale, currency)} has been
                      recorded.
                    </Alert>
                  ) : (
                    <Alert title="Pending confirmation" tone="info">
                      Complete the donor details and submit to lock in an immutable receipt code.
                    </Alert>
                  )}

                  <Box background="surface" radius="md" border padding={4}>
                    <Stack space={3}>
                      <Inline space={2} className="justify-between">
                        <Text variant="caption" color="muted">
                          Organization
                        </Text>
                        <Text variant="body-small" className="font-semibold">
                          {organizationName}
                        </Text>
                      </Inline>
                      <Inline space={2} className="justify-between">
                        <Text variant="caption" color="muted">
                          Charity Tax ID ({selectedScheme.toUpperCase()})
                        </Text>
                        <Text variant="body-small" className="font-mono tabular-nums">
                          {formattedTaxId}
                        </Text>
                      </Inline>
                      <Inline space={2} className="justify-between">
                        <Text variant="caption" color="muted">
                          Cause
                        </Text>
                        <Badge tone={impactCauseMeta[resolvedCause].tone}>
                          {impactCauseMeta[resolvedCause].label}
                        </Badge>
                      </Inline>
                      <Inline space={2} className="justify-between">
                        <Text variant="caption" color="muted">
                          Cadence
                        </Text>
                        <Badge tone={donationFrequencyMeta[frequency].tone}>
                          {donationFrequencyMeta[frequency].label}
                        </Badge>
                      </Inline>
                      <Inline space={2} className="justify-between">
                        <Text variant="caption" color="muted">
                          Gift Amount
                        </Text>
                        <Text variant="body" className="font-bold text-am-primary tabular-nums">
                          {formatNonprofitCurrency(
                            Number.isFinite(numericAmount) && numericAmount > 0 ? numericAmount : 0,
                            locale,
                            currency,
                          )}
                        </Text>
                      </Inline>
                      {lastSubmission ? (
                        <Inline space={2} className="justify-between">
                          <Text variant="caption" color="muted">
                            Receipt Status
                          </Text>
                          <Badge tone={donationStatusMeta[lastSubmission.status].tone}>
                            {donationStatusMeta[lastSubmission.status].label}
                          </Badge>
                        </Inline>
                      ) : null}
                    </Stack>
                  </Box>

                  {lastSubmission ? (
                    <Stack space={3}>
                      <Inline space={2} verticalSpace={2}>
                        <CopyButton
                          value={lastSubmission.receiptCode}
                          label="Copy Receipt Code"
                          copiedLabel="Code Copied"
                          variant="secondary"
                          size="sm"
                          className="min-h-9"
                        />
                        <CopyButton
                          value={lastSubmission.receiptPayload}
                          label="Copy Audit JSON"
                          copiedLabel="JSON Copied"
                          variant="tertiary"
                          size="sm"
                          className="min-h-9"
                        />
                      </Inline>

                      {outreachPhone ? (
                        <a
                          href={buildDonorOutreachUrl(
                            outreachPhone,
                            `Receipt ${lastSubmission.receiptCode}: ${formatNonprofitCurrency(lastSubmission.amount, locale, currency)} gift to ${organizationName} (${impactCauseMeta[lastSubmission.cause].label}).`,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-am-md border border-am-border bg-am-surface px-4 py-2 text-sm font-semibold text-am-foreground motion-safe:transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                        >
                          <Icon icon={WhatsAppIcon} size="sm" tone="success" />
                          Share Receipt via WhatsApp
                        </a>
                      ) : null}
                    </Stack>
                  ) : null}
                </Stack>
              </Card.Content>
            </Card>
          </Box>
        </Grid>
      </Stack>
    </Region>
  )
}

/**
 * Institutional grant compliance workspace and verifiable donor receipt audit ledger,
 * combining KPI summaries, compliance filtering, milestone timelines, and JSON receipt export.
 */
export function GrantComplianceHub({
  grants,
  donations,
  title = 'Grant Stewardship & Donor Receipt Ledger',
  subtitle = 'Monitor institutional grant compliance, inspect disbursement milestones, and audit verified donor receipts.',
  locale = 'en-US',
  currency = 'USD',
  onStatusChange,
  className,
}: GrantComplianceHubProps) {
  const headingId = useId()
  const [grantItems, setGrantItems] = useState<readonly NonprofitGrantRecord[]>(grants)
  const [selectedGrantId, setSelectedGrantId] = useState<string>(grants[0]?.id ?? '')
  const [grantFilter, setGrantFilter] = useState<GrantComplianceStatus | 'all'>('all')
  const [ledgerFilter, setLedgerFilter] = useState<DonationStatus | 'all'>('all')
  const [ledgerQuery, setLedgerQuery] = useState('')
  const [statusNotice, setStatusNotice] = useState<string | null>(null)

  const resolvedGrants = onStatusChange ? grants : grantItems

  const stats = useMemo(() => {
    const totalAwarded = resolvedGrants.reduce((sum, item) => sum + item.awardedAmount, 0)
    const compliantCount = resolvedGrants.filter(
      (item) => item.complianceStatus === 'compliant',
    ).length
    const attentionCount = resolvedGrants.filter(
      (item) => item.complianceStatus === 'review-due' || item.complianceStatus === 'at-risk',
    ).length
    const issuedReceiptsCount = donations.filter((item) => item.status === 'receipt-issued').length

    return {
      totalAwarded,
      compliantCount,
      attentionCount,
      issuedReceiptsCount,
    }
  }, [resolvedGrants, donations])

  const filteredGrants = useMemo(
    () =>
      resolvedGrants.filter((grant) =>
        grantFilter === 'all' ? true : grant.complianceStatus === grantFilter,
      ),
    [resolvedGrants, grantFilter],
  )

  const activeGrant = useMemo(
    () =>
      filteredGrants.find((grant) => grant.id === selectedGrantId) ??
      filteredGrants[0] ??
      resolvedGrants[0],
    [filteredGrants, selectedGrantId, resolvedGrants],
  )

  const filteredDonations = useMemo(() => {
    const q = ledgerQuery.trim().toLowerCase()
    return donations.filter((entry) => {
      if (ledgerFilter !== 'all' && entry.status !== ledgerFilter) {
        return false
      }
      if (!q) return true
      return (
        entry.donorName.toLowerCase().includes(q) ||
        entry.receiptCode.toLowerCase().includes(q) ||
        entry.organizationName.toLowerCase().includes(q)
      )
    })
  }, [donations, ledgerFilter, ledgerQuery])

  function handleGrantStatusUpdate(grant: NonprofitGrantRecord, nextStatus: GrantComplianceStatus) {
    setGrantItems((prev) =>
      prev.map((item) => (item.id === grant.id ? { ...item, complianceStatus: nextStatus } : item)),
    )
    setStatusNotice(
      `Grant ${grant.grantCode} status updated to ${grantComplianceMeta[nextStatus].label}.`,
    )
    onStatusChange?.(grant.id, nextStatus)
  }

  const tabs: TabItem[] = [
    {
      value: 'grants',
      label: `Grants & Milestones (${filteredGrants.length})`,
      content: (
        <Stack space={4}>
          <Grid columns={{ mobile: 1, tablet: 2 }} space={4} className="items-end">
            <Select
              label="Filter grants by compliance"
              options={GRANT_STATUS_FILTER_OPTIONS}
              value={grantFilter}
              onValueChange={(value) => {
                if (value) setGrantFilter(value as GrantComplianceStatus | 'all')
              }}
            />
            {statusNotice ? (
              <Alert title="Compliance updated" tone="success">
                {statusNotice}
              </Alert>
            ) : null}
          </Grid>

          {filteredGrants.length === 0 ? (
            <EmptyState
              icon={<Icon icon={AwardIcon} size="lg" />}
              title="No grants match the selected status"
              description="Reset the compliance filter to inspect all institutional grant agreements."
              action={
                <Button variant="primary" className="min-h-9" onClick={() => setGrantFilter('all')}>
                  Show all grants
                </Button>
              }
            />
          ) : (
            <Grid columns={{ mobile: 1, desktop: 12 }} space={5}>
              <Stack space={4} className="lg:col-span-7">
                {filteredGrants.map((grant) => {
                  const statusMeta = grantComplianceMeta[grant.complianceStatus]
                  const causeMeta = impactCauseMeta[grant.cause]
                  const disbursement = calculateCampaignProgress(
                    grant.disbursedAmount,
                    grant.awardedAmount,
                  )
                  const isActive = activeGrant?.id === grant.id

                  return (
                    <Card
                      key={grant.id}
                      as="article"
                      variant="elevated"
                      className={cn(
                        'motion-safe:transition-colors',
                        isActive && 'border-am-primary ring-2 ring-am-primary/20',
                      )}
                    >
                      <Card.Header>
                        <Inline space={2} verticalSpace={1.5}>
                          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                          <Badge tone={causeMeta.tone}>{causeMeta.label}</Badge>
                          <Badge tone="neutral">{grant.grantCode}</Badge>
                        </Inline>
                        <Card.Title as="h3" className="mt-1">
                          {grant.title}
                        </Card.Title>
                        <Card.Description>
                          Funder: {grant.funderName} · Steward: {grant.stewardName}
                        </Card.Description>
                      </Card.Header>

                      <Card.Content>
                        <Stack space={3}>
                          <Inline space={2} className="justify-between">
                            <Text variant="body-small" className="font-semibold tabular-nums">
                              {formatNonprofitCurrency(grant.disbursedAmount, locale, currency)}{' '}
                              disbursed
                            </Text>
                            <Text variant="caption" color="muted" className="tabular-nums">
                              Awarded:{' '}
                              {formatNonprofitCurrency(grant.awardedAmount, locale, currency)} (
                              {disbursement.percentFunded}%)
                            </Text>
                          </Inline>
                          <Progress
                            label={`Disbursement progress for ${grant.title}`}
                            value={Math.min(100, disbursement.percentFunded)}
                            max={100}
                          />
                          <Inline space={3} className="justify-between text-xs text-am-muted">
                            <Span className="inline-flex items-center gap-1.5">
                              <Icon icon={CalendarIcon} size="xs" />
                              Next audit: {grant.nextAuditDate}
                            </Span>
                            <Span className="inline-flex items-center gap-1.5">
                              <Icon icon={BuildingIcon} size="xs" />
                              {grant.milestones.length} milestone(s)
                            </Span>
                          </Inline>
                        </Stack>
                      </Card.Content>

                      <Card.Footer className="flex-wrap justify-between">
                        <Button
                          variant={isActive ? 'primary' : 'secondary'}
                          size="sm"
                          className="min-h-9"
                          aria-pressed={isActive}
                          onClick={() => setSelectedGrantId(grant.id)}
                        >
                          {isActive ? 'Inspecting Milestones' : 'Inspect Milestones'}
                        </Button>

                        <Box className="w-full sm:w-48">
                          <Select
                            label={`Compliance status for ${grant.grantCode}`}
                            options={GRANT_STATUS_KEYS.map((key) => ({
                              value: key,
                              label: grantComplianceMeta[key].label,
                            }))}
                            value={grant.complianceStatus}
                            onValueChange={(value) => {
                              if (value) {
                                handleGrantStatusUpdate(grant, value as GrantComplianceStatus)
                              }
                            }}
                          />
                        </Box>
                      </Card.Footer>
                    </Card>
                  )
                })}
              </Stack>

              <Article className="lg:col-span-5">
                {activeGrant ? (
                  <Card as="div" variant="filled">
                    <Card.Header>
                      <Inline space={2} align="center">
                        <Icon icon={FileCheckIcon} size="sm" tone="primary" />
                        <Card.Title as="h3">Milestones — {activeGrant.grantCode}</Card.Title>
                      </Inline>
                      <Card.Description>
                        Disbursement checkpoints and audit deliverables for {activeGrant.title}.
                      </Card.Description>
                    </Card.Header>
                    <Card.Content>
                      <Timeline
                        items={activeGrant.milestones}
                        ariaLabel={`Milestones for ${activeGrant.title}`}
                      />
                    </Card.Content>
                  </Card>
                ) : null}
              </Article>
            </Grid>
          )}
        </Stack>
      ),
    },
    {
      value: 'ledger',
      label: `Donor Ledger (${filteredDonations.length})`,
      content: (
        <Stack space={4}>
          <Grid columns={{ mobile: 1, tablet: 2 }} space={4} className="items-end">
            <Input
              label="Search donor receipts"
              type="search"
              value={ledgerQuery}
              onChange={(event) => setLedgerQuery(event.target.value)}
              placeholder="Search by donor name or receipt code..."
              prefix={<Icon icon={SearchIcon} size="sm" />}
            />
            <Select
              label="Filter receipts by status"
              options={DONATION_STATUS_FILTER_OPTIONS}
              value={ledgerFilter}
              onValueChange={(value) => {
                if (value) setLedgerFilter(value as DonationStatus | 'all')
              }}
            />
          </Grid>

          {filteredDonations.length === 0 ? (
            <EmptyState
              icon={<Icon icon={ReceiptIcon} size="lg" />}
              title="No donor receipts match your filter"
              description="Try clearing the search input or selecting all receipt statuses."
              action={
                <Button
                  variant="primary"
                  className="min-h-9"
                  onClick={() => {
                    setLedgerQuery('')
                    setLedgerFilter('all')
                  }}
                >
                  Clear ledger filters
                </Button>
              }
            />
          ) : (
            <Stack space={3}>
              {filteredDonations.map((entry) => {
                const statusMeta = donationStatusMeta[entry.status]
                const freqMeta = donationFrequencyMeta[entry.frequency]
                const causeMeta = impactCauseMeta[entry.cause]
                const scheme = entry.taxIdScheme ?? 'ein'
                const formattedId = formatCharityTaxId(entry.taxId, scheme)
                const payload = buildDonationReceiptPayload({
                  receiptCode: entry.receiptCode,
                  donorName: entry.donorName,
                  organizationName: entry.organizationName,
                  taxId: entry.taxId,
                  taxIdScheme: scheme,
                  cause: entry.cause,
                  frequency: entry.frequency,
                  status: entry.status,
                  amount: entry.amount,
                  donatedAt: entry.donatedAt,
                })

                return (
                  <Card key={entry.id} as="article" variant="outlined">
                    <Card.Header className="pb-3">
                      <Inline space={2} className="justify-between">
                        <Inline space={2} verticalSpace={1.5}>
                          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                          <Badge tone={freqMeta.tone}>{freqMeta.label}</Badge>
                          <Badge tone={causeMeta.tone}>{causeMeta.label}</Badge>
                        </Inline>
                        <Text variant="body" className="font-bold text-am-primary tabular-nums">
                          {formatNonprofitCurrency(entry.amount, locale, currency)}
                        </Text>
                      </Inline>
                      <Card.Title as="h3" className="mt-1">
                        {entry.donorName} — {entry.receiptCode}
                      </Card.Title>
                      <Card.Description>
                        {entry.organizationName} ({scheme.toUpperCase()} {formattedId}) ·{' '}
                        <Time dateTime={entry.donatedAt}>{entry.donatedAt}</Time>
                      </Card.Description>
                    </Card.Header>
                    <Card.Footer className="justify-between">
                      <Text variant="caption" color="muted">
                        Deterministic audit JSON ready for ledger verification.
                      </Text>
                      <CopyButton
                        value={payload}
                        label="Copy Audit JSON"
                        copiedLabel="JSON Copied"
                        variant="secondary"
                        size="sm"
                        className="min-h-9"
                      />
                    </Card.Footer>
                  </Card>
                )
              })}
            </Stack>
          )}
        </Stack>
      ),
    },
  ]

  return (
    <Region aria-labelledby={headingId} className={cn('w-full', className)}>
      <Stack space={6}>
        <LandmarkHeader className="flex flex-col gap-2">
          <Inline space={2} align="center">
            <Badge tone="primary">
              <Icon icon={AwardIcon} size="xs" />
              Accountability & Grants
            </Badge>
            <Badge tone="success">
              <Icon icon={ShieldCheckIcon} size="xs" />
              Audit-Ready Ledger
            </Badge>
          </Inline>
          <Heading id={headingId} level={2} variant="title-2">
            {title}
          </Heading>
          <Text variant="body-small" color="muted" className="max-w-2xl">
            {subtitle}
          </Text>
        </LandmarkHeader>

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
          <DataCard
            title="Grant Portfolio"
            value={stats.totalAwarded}
            formatValue={(val) => formatNonprofitCurrency(val, locale, currency)}
            description={`${resolvedGrants.length} institutional grants`}
            icon={<Icon icon={AwardIcon} size="sm" />}
            headingLevel="h3"
            optimizeOffscreen
          />
          <DataCard
            title="Compliant Grants"
            value={`${stats.compliantCount} / ${resolvedGrants.length}`}
            description="Passing active stewardship checks"
            icon={<Icon icon={ShieldCheckIcon} size="sm" />}
            headingLevel="h3"
            optimizeOffscreen
          />
          <DataCard
            title="Reviews & At Risk"
            value={stats.attentionCount}
            description="Grants requiring follow-up"
            icon={<Icon icon={FileCheckIcon} size="sm" />}
            headingLevel="h3"
            optimizeOffscreen
          />
          <DataCard
            title="Issued Receipts"
            value={stats.issuedReceiptsCount}
            description={`Out of ${donations.length} logged gifts`}
            icon={<Icon icon={ReceiptIcon} size="sm" />}
            headingLevel="h3"
            optimizeOffscreen
          />
        </Grid>

        <Tabs label="Grant compliance and donor ledger views" items={tabs} />
      </Stack>
    </Region>
  )
}
