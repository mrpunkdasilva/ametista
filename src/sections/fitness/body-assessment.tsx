import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Chart, type ChartDatum } from '../../components/chart/chart'
import { CopyButton } from '../../components/copy-button/copy-button'
import {
  ActivityIcon,
  AwardIcon,
  CalendarIcon,
  CheckCircleIcon,
  CreditCardIcon,
  HeartPulseIcon,
  Icon,
  MeasureTapeIcon,
  QrCodeIcon,
  ShieldCheckIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'
import { KeyValueList, type KeyValueItem } from '../data/key-value-list'

export interface BodyAssessmentEntry {
  id: string
  date: string
  weightKg: number
  bodyFatPercent: number
  leanMassKg: number
  waistCm: number
  chestCm?: number
  thighCm?: number
  bmi?: number
  evaluatorName?: string
  notes?: string
}

export interface BodyAssessmentProps {
  memberName: string
  assessments: readonly BodyAssessmentEntry[]
  title?: string
  description?: string
  className?: string
}

export type MembershipTier = 'annual' | 'recurring' | 'wellhub' | 'totalpass'

export type PartnerBenefitProvider = 'wellhub' | 'totalpass'

export type MembershipStatus = 'active' | 'paused' | 'pending'

export interface MembershipPlanOption {
  id: MembershipTier
  name: string
  billingCycle: string
  monthlyPrice: number
  perks: readonly string[]
  isPartner?: boolean
}

export interface MembershipPortalProps {
  memberName: string
  memberCode: string
  currentTier: MembershipTier
  status?: MembershipStatus
  nextBillingDate?: string
  plans: readonly MembershipPlanOption[]
  onSelectPlan?: (tier: MembershipTier) => void
  onLinkPartnerPass?: (provider: PartnerBenefitProvider, token: string) => void
  onTogglePause?: (paused: boolean) => void
  title?: string
  description?: string
  className?: string
}

type AssessmentMetricKey = 'all' | 'weightKg' | 'bodyFatPercent' | 'leanMassKg' | 'waistCm'

const METRIC_OPTIONS: readonly { value: AssessmentMetricKey; label: string; unit: string }[] = [
  { value: 'all', label: 'All metrics', unit: '' },
  { value: 'weightKg', label: 'Weight (kg)', unit: 'kg' },
  { value: 'bodyFatPercent', label: 'Body fat (%)', unit: '%' },
  { value: 'leanMassKg', label: 'Lean mass (kg)', unit: 'kg' },
  { value: 'waistCm', label: 'Waist (cm)', unit: 'cm' },
]

function formatDelta(current: number, previous: number | undefined, unit: string): string {
  if (previous === undefined) return `${current.toFixed(1)} ${unit}`
  const diff = current - previous
  const sign = diff > 0 ? '+' : ''
  return `${current.toFixed(1)} ${unit} (${sign}${diff.toFixed(1)} ${unit})`
}

function formatUsd(amount: number): string {
  if (amount === 0) return 'Covered by partner'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

/**
 * Physical assessment & body composition tracker featuring a multi-series `Chart`
 * for weight, body fat, lean mass, and measurements, plus a `KeyValueList` comparison.
 */
export function BodyAssessment({
  memberName,
  assessments,
  title = 'Body Assessment & Composition',
  description = 'Track weight, body fat percentage, lean mass, and circumference measurements over time.',
  className,
}: BodyAssessmentProps) {
  const [selectedMetric, setSelectedMetric] = useState<AssessmentMetricKey>('all')

  const latest = assessments[assessments.length - 1]
  const previous = assessments.length > 1 ? assessments[assessments.length - 2] : undefined

  const chartData = useMemo<ChartDatum[]>(() => {
    return assessments.map((entry) => {
      if (selectedMetric === 'bodyFatPercent') {
        return { label: entry.date, value: entry.bodyFatPercent }
      }
      if (selectedMetric === 'leanMassKg') {
        return { label: entry.date, value: entry.leanMassKg }
      }
      if (selectedMetric === 'waistCm') {
        return { label: entry.date, value: entry.waistCm }
      }
      return { label: entry.date, value: entry.weightKg }
    })
  }, [assessments, selectedMetric])

  const multiSeries = useMemo(
    () => [
      {
        id: 'weight',
        label: 'Weight (kg)',
        values: assessments.map((a) => a.weightKg),
      },
      {
        id: 'lean-mass',
        label: 'Lean mass (kg)',
        values: assessments.map((a) => a.leanMassKg),
      },
      {
        id: 'body-fat',
        label: 'Body fat (%)',
        values: assessments.map((a) => a.bodyFatPercent),
      },
    ],
    [assessments],
  )

  const comparisonItems = useMemo<KeyValueItem[]>(() => {
    if (!latest) return []
    const items: KeyValueItem[] = [
      {
        label: 'Weight',
        value: formatDelta(latest.weightKg, previous?.weightKg, 'kg'),
      },
      {
        label: 'Body Fat',
        value: formatDelta(latest.bodyFatPercent, previous?.bodyFatPercent, '%'),
      },
      {
        label: 'Lean Mass',
        value: formatDelta(latest.leanMassKg, previous?.leanMassKg, 'kg'),
      },
      {
        label: 'Waist',
        value: formatDelta(latest.waistCm, previous?.waistCm, 'cm'),
      },
    ]

    if (latest.bmi !== undefined) {
      items.push({
        label: 'BMI',
        value: formatDelta(latest.bmi, previous?.bmi, 'kg/m²'),
      })
    }
    if (latest.chestCm !== undefined) {
      items.push({
        label: 'Chest',
        value: formatDelta(latest.chestCm, previous?.chestCm, 'cm'),
      })
    }
    if (latest.thighCm !== undefined) {
      items.push({
        label: 'Thigh',
        value: formatDelta(latest.thighCm, previous?.thighCm, 'cm'),
      })
    }
    if (latest.evaluatorName) {
      items.push({
        label: 'Evaluator',
        value: latest.evaluatorName,
      })
    }
    return items
  }, [latest, previous])

  const activeMetricMeta = METRIC_OPTIONS.find((m) => m.value === selectedMetric)

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={6}>
        <Stack
          direction={{ mobile: 'column', tablet: 'row' }}
          align="start"
          justify="between"
          space={4}
        >
          <Stack space={1}>
            <Heading level={2} variant="title-2">
              {title}
            </Heading>
            <Text variant="body-small" color="muted">
              {description}
            </Text>
          </Stack>
          <Badge tone="primary">
            <Icon icon={HeartPulseIcon} size="xs" />
            <Span>{memberName}</Span>
          </Badge>
        </Stack>

        <Card variant="outlined" className="p-4">
          <Stack space={4}>
            <Stack
              direction={{ mobile: 'column', tablet: 'row' }}
              align="start"
              justify="between"
              space={3}
            >
              <Inline align="center" space={2}>
                <Icon icon={ActivityIcon} size="md" tone="primary" />
                <Heading level={3} variant="title-3">
                  Body Composition Trend
                </Heading>
              </Inline>

              <Inline space={1.5} verticalSpace={1.5} wrap aria-label="Select chart metric">
                {METRIC_OPTIONS.map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    size="sm"
                    variant={selectedMetric === option.value ? 'primary' : 'tertiary'}
                    aria-pressed={selectedMetric === option.value}
                    onClick={() => setSelectedMetric(option.value)}
                  >
                    {option.label}
                  </Button>
                ))}
              </Inline>
            </Stack>

            <Chart
              type={selectedMetric === 'all' ? 'multi-line' : 'line'}
              data={chartData}
              series={selectedMetric === 'all' ? multiSeries : undefined}
              title={
                selectedMetric === 'all'
                  ? 'Weight, Lean Mass & Body Fat Evolution'
                  : `${activeMetricMeta?.label ?? 'Metric'} Evolution`
              }
              formatValue={(value) =>
                activeMetricMeta?.unit
                  ? `${value.toFixed(1)} ${activeMetricMeta.unit}`
                  : value.toFixed(1)
              }
              height={240}
            />
          </Stack>
        </Card>

        {latest ? (
          <Stack space={3}>
            <Stack direction="row" align="center" justify="between" space={2} wrap>
              <Inline align="center" space={2}>
                <Icon icon={MeasureTapeIcon} size="md" tone="primary" />
                <Heading level={3} variant="title-3">
                  Assessment Comparison ({latest.date}
                  {previous ? ` vs. ${previous.date}` : ''})
                </Heading>
              </Inline>
              <Badge tone="success">Latest evaluation</Badge>
            </Stack>

            <KeyValueList
              label="Latest vs previous body assessment comparison"
              columns={3}
              items={comparisonItems}
            />

            {latest.notes ? (
              <Box padding={3} background="muted" radius="md">
                <Text variant="body-small" color="muted">
                  Coach notes: {latest.notes}
                </Text>
              </Box>
            ) : null}
          </Stack>
        ) : null}
      </Stack>
    </Region>
  )
}

/**
 * Gym & studio membership management portal supporting Annual, Recurring Monthly,
 * Wellhub (Gympass), and TotalPass plans, partner pass validation, and membership freeze.
 */
export function MembershipPortal({
  memberName,
  memberCode,
  currentTier,
  status = 'active',
  nextBillingDate = 'June 1, 2026',
  plans,
  onSelectPlan,
  onLinkPartnerPass,
  onTogglePause,
  title = 'Membership & Partner Plans',
  description = 'Manage your gym plan, link Wellhub or TotalPass corporate benefits, or pause your membership.',
  className,
}: MembershipPortalProps) {
  const [selectedTier, setSelectedTier] = useState<MembershipTier>(currentTier)
  const [membershipStatus, setMembershipStatus] = useState<MembershipStatus>(status)
  const [partnerProvider, setPartnerProvider] = useState<PartnerBenefitProvider>('wellhub')
  const [partnerToken, setPartnerToken] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)

  const activePlan = plans.find((p) => p.id === selectedTier) ?? plans[0]

  const statusTone =
    membershipStatus === 'active'
      ? 'success'
      : membershipStatus === 'paused'
        ? 'warning'
        : 'neutral'

  const statusLabel =
    membershipStatus === 'active' ? 'Active' : membershipStatus === 'paused' ? 'Paused' : 'Pending'

  const handlePlanChange = (plan: MembershipPlanOption) => {
    setSelectedTier(plan.id)
    setFeedback(`Membership switched to ${plan.name} (${plan.billingCycle}).`)
    onSelectPlan?.(plan.id)
  }

  const handlePartnerLink = () => {
    const trimmed = partnerToken.trim()
    if (!trimmed) return
    const providerLabel = partnerProvider === 'wellhub' ? 'Wellhub' : 'TotalPass'
    setSelectedTier(partnerProvider)
    setFeedback(`${providerLabel} pass (${trimmed}) linked and verified for ${memberName}.`)
    onLinkPartnerPass?.(partnerProvider, trimmed)
  }

  const handleTogglePause = () => {
    const nextPaused = membershipStatus !== 'paused'
    setMembershipStatus(nextPaused ? 'paused' : 'active')
    setFeedback(
      nextPaused
        ? 'Membership frozen. Billing is paused until you reactivate.'
        : 'Membership reactivated. Full studio access restored.',
    )
    onTogglePause?.(nextPaused)
  }

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={6}>
        <Stack space={1}>
          <Heading level={2} variant="title-2">
            {title}
          </Heading>
          <Text variant="body-small" color="muted">
            {description}
          </Text>
        </Stack>

        {feedback ? (
          <Alert title="Membership updated" tone="success">
            {feedback}
          </Alert>
        ) : null}

        <Card variant="elevated" className="p-4">
          <Stack space={4}>
            <Stack
              direction={{ mobile: 'column', tablet: 'row' }}
              align="start"
              justify="between"
              space={3}
            >
              <Inline align="center" space={2}>
                <Icon icon={AwardIcon} size="md" tone="primary" />
                <Stack space={0}>
                  <Heading level={3} variant="title-3">
                    {memberName}
                  </Heading>
                  <Text variant="body-small" color="muted">
                    {activePlan ? `${activePlan.name} • ${activePlan.billingCycle}` : selectedTier}
                  </Text>
                </Stack>
              </Inline>

              <Inline align="center" space={2}>
                <Badge tone={statusTone}>{statusLabel}</Badge>
                <Button type="button" size="sm" variant="tertiary" onClick={handleTogglePause}>
                  {membershipStatus === 'paused' ? 'Reactivate plan' : 'Freeze membership'}
                </Button>
              </Inline>
            </Stack>

            <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
              <Box padding={3} background="muted" radius="md">
                <Stack direction="row" align="center" justify="between" space={2}>
                  <Inline align="center" space={2}>
                    <Icon icon={QrCodeIcon} size="sm" tone="primary" />
                    <Stack space={0}>
                      <Text variant="caption" color="muted">
                        Turnstile Check-in ID
                      </Text>
                      <Text variant="body-small" className="font-semibold">
                        {memberCode}
                      </Text>
                    </Stack>
                  </Inline>
                  <CopyButton value={memberCode} label="Copy ID" copiedLabel="Copied" />
                </Stack>
              </Box>

              <Box padding={3} background="muted" radius="md">
                <Inline align="center" space={2}>
                  <Icon icon={CalendarIcon} size="sm" tone="muted" />
                  <Stack space={0}>
                    <Text variant="caption" color="muted">
                      Next Billing / Renewal
                    </Text>
                    <Text variant="body-small" className="font-semibold">
                      {membershipStatus === 'paused' ? 'Paused' : nextBillingDate}
                    </Text>
                  </Stack>
                </Inline>
              </Box>
            </Grid>
          </Stack>
        </Card>

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
          {plans.map((plan) => {
            const isCurrent = selectedTier === plan.id
            return (
              <Card
                key={plan.id}
                variant={isCurrent ? 'elevated' : 'outlined'}
                className="h-full p-4"
              >
                <Stack space={3} justify="between" className="h-full">
                  <Stack space={2}>
                    <Stack direction="row" align="center" justify="between" space={2}>
                      <Badge tone={plan.isPartner ? 'primary' : 'neutral'}>
                        {plan.isPartner ? 'Corporate Pass' : 'Direct Plan'}
                      </Badge>
                      {isCurrent ? <Badge tone="success">Current</Badge> : null}
                    </Stack>

                    <Heading level={3} variant="title-3">
                      {plan.name}
                    </Heading>
                    <Text className="text-lg font-bold">{formatUsd(plan.monthlyPrice)}</Text>
                    <Text variant="caption" color="muted">
                      {plan.billingCycle}
                    </Text>

                    <Stack space={1.5}>
                      {plan.perks.map((perk) => (
                        <Inline key={perk} align="center" space={1.5}>
                          <Icon icon={CheckCircleIcon} size="xs" tone="success" />
                          <Text variant="caption">{perk}</Text>
                        </Inline>
                      ))}
                    </Stack>
                  </Stack>

                  <Button
                    type="button"
                    size="sm"
                    fullWidth
                    variant={isCurrent ? 'secondary' : 'primary'}
                    aria-pressed={isCurrent}
                    startIcon={<Icon icon={CreditCardIcon} size="sm" />}
                    onClick={() => handlePlanChange(plan)}
                  >
                    {isCurrent ? 'Active plan' : 'Select plan'}
                  </Button>
                </Stack>
              </Card>
            )
          })}
        </Grid>

        <Card variant="outlined" className="p-4">
          <Stack space={4}>
            <Inline align="center" space={2}>
              <Icon icon={ShieldCheckIcon} size="md" tone="primary" />
              <Stack space={0}>
                <Heading level={3} variant="title-3">
                  Link Wellhub or TotalPass Benefit
                </Heading>
                <Text variant="caption" color="muted">
                  Validate your corporate wellness token to enable daily studio check-ins.
                </Text>
              </Stack>
            </Inline>

            <Inline space={2} wrap>
              <Button
                type="button"
                size="sm"
                variant={partnerProvider === 'wellhub' ? 'primary' : 'tertiary'}
                aria-pressed={partnerProvider === 'wellhub'}
                onClick={() => setPartnerProvider('wellhub')}
              >
                Wellhub (Gympass)
              </Button>
              <Button
                type="button"
                size="sm"
                variant={partnerProvider === 'totalpass' ? 'primary' : 'tertiary'}
                aria-pressed={partnerProvider === 'totalpass'}
                onClick={() => setPartnerProvider('totalpass')}
              >
                TotalPass
              </Button>
            </Inline>

            <Grid columns={{ mobile: 1, tablet: 3 }} space={3}>
              <Box className="sm:col-span-2">
                <Input
                  label={`${partnerProvider === 'wellhub' ? 'Wellhub' : 'TotalPass'} check-in token`}
                  placeholder="e.g. WH-2026-9941"
                  value={partnerToken}
                  onChange={(e) => setPartnerToken(e.target.value)}
                />
              </Box>
              <Inline align="end">
                <Button
                  type="button"
                  variant="secondary"
                  fullWidth
                  disabled={!partnerToken.trim()}
                  onClick={handlePartnerLink}
                >
                  Verify & link pass
                </Button>
              </Inline>
            </Grid>
          </Stack>
        </Card>
      </Stack>
    </Region>
  )
}
