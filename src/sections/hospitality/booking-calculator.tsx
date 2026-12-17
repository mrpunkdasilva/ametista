import { Calendar, CheckCircle2, Info, Sparkles } from 'lucide-react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { Divider } from '../../components/divider/divider'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Box, Heading, Inline, Span, Stack, Text } from '../../primitives'

export interface BookingAddon {
  id: string
  label: string
  description?: string
  price: number
  /** When true, the price is multiplied by the number of nights. */
  perNight?: boolean
}

export const DEFAULT_BOOKING_ADDONS: readonly BookingAddon[] = [
  {
    id: 'breakfast',
    label: 'Breakfast',
    description: 'Regional coastal breakfast buffet served daily',
    price: 45,
    perNight: true,
  },
  {
    id: 'beach-kit',
    label: 'Beach kit',
    description: '2 reclining chairs, umbrella, and cooler bag',
    price: 60,
    perNight: false,
  },
  {
    id: 'extra-parking',
    label: 'Extra parking',
    description: 'Covered garage spot with 24h access',
    price: 35,
    perNight: true,
  },
  {
    id: 'late-checkout',
    label: 'Late check-out',
    description: 'Extend departure until 16:00 on check-out day',
    price: 120,
    perNight: false,
  },
]

export interface BookingCalculationSummary {
  nights: number
  weekdayNights: number
  weekendNights: number
  accommodationSubtotal: number
  longStayDiscount: number
  cleaningFee: number
  securityDeposit: number
  addonsTotal: number
  total: number
  selectedAddonIds: string[]
}

export interface BookingCalculatorCardProps {
  /** Accommodation or unit title. */
  title?: string
  /** Total number of nights. */
  nights: number
  /** Standard / weekday nightly rate. */
  nightlyRate: number
  /** Optional weekend or high-demand nightly rate. */
  weekendNightlyRate?: number
  /** Number of nights charged at the weekend rate. */
  weekendNights?: number
  /** Optional seasonal rate label (e.g. "High season rate"). */
  seasonalLabel?: string
  /** One-time cleaning fee. */
  cleaningFee?: number
  /** Refundable security deposit. */
  securityDeposit?: number
  /** Percentage discount applied automatically when nights >= 7 (default 10%). */
  longStayDiscountPercent?: number
  /** Optional add-ons list (defaults to Breakfast, Beach kit, Extra parking, Late check-out). */
  addons?: readonly BookingAddon[]
  /** Controlled selected add-on IDs. */
  selectedAddonIds?: readonly string[]
  /** Initial selected add-on IDs when uncontrolled. */
  defaultSelectedAddonIds?: readonly string[]
  /** Callback fired when selected add-ons change. */
  onAddonsChange?: (ids: string[]) => void
  /** Currency formatter (defaults to BRL). */
  formatCurrency?: (amount: number) => string
  /** Callback fired when the Reserve button is clicked. */
  onReserve?: (summary: BookingCalculationSummary) => void
  /** Primary action button label. */
  reserveLabel?: string
  className?: string
}

function defaultFormatBRL(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/**
 * Real-time stay pricing calculator with seasonal/weekend nightly breakdown,
 * cleaning fee, refundable security deposit, automatic 7+ nights discount,
 * and optional add-ons.
 */
export function BookingCalculatorCard({
  title = 'Stay price breakdown',
  nights,
  nightlyRate,
  weekendNightlyRate,
  weekendNights = 0,
  seasonalLabel,
  cleaningFee = 140,
  securityDeposit = 500,
  longStayDiscountPercent = 10,
  addons = DEFAULT_BOOKING_ADDONS,
  selectedAddonIds,
  defaultSelectedAddonIds = [],
  onAddonsChange,
  formatCurrency = defaultFormatBRL,
  onReserve,
  reserveLabel = 'Continue to checkout',
  className,
}: BookingCalculatorCardProps) {
  const [activeAddons, setActiveAddons] = useControllableState<string[]>({
    value: selectedAddonIds ? [...selectedAddonIds] : undefined,
    defaultValue: [...defaultSelectedAddonIds],
    onChange: onAddonsChange,
  })

  const safeNights = Math.max(1, nights)
  const effectiveWeekendNights = Math.min(safeNights, Math.max(0, weekendNights))
  const weekdayNights = safeNights - effectiveWeekendNights
  const effectiveWeekendRate = weekendNightlyRate ?? nightlyRate

  const weekdayTotal = weekdayNights * nightlyRate
  const weekendTotal = effectiveWeekendNights * effectiveWeekendRate
  const accommodationSubtotal = weekdayTotal + weekendTotal

  const qualifiesLongStay = safeNights >= 7 && longStayDiscountPercent > 0
  const longStayDiscount = qualifiesLongStay
    ? Math.round((accommodationSubtotal * longStayDiscountPercent) / 100)
    : 0

  const addonsTotal = addons
    .filter((addon) => activeAddons.includes(addon.id))
    .reduce((sum, addon) => sum + (addon.perNight ? addon.price * safeNights : addon.price), 0)

  const total = accommodationSubtotal - longStayDiscount + cleaningFee + addonsTotal

  const toggleAddon = (id: string) => {
    const exists = activeAddons.includes(id)
    const next = exists ? activeAddons.filter((item) => item !== id) : [...activeAddons, id]
    setActiveAddons(next)
  }

  const summary: BookingCalculationSummary = {
    nights: safeNights,
    weekdayNights,
    weekendNights: effectiveWeekendNights,
    accommodationSubtotal,
    longStayDiscount,
    cleaningFee,
    securityDeposit,
    addonsTotal,
    total,
    selectedAddonIds: activeAddons,
  }

  return (
    <Card className={cn('p-5', className)}>
      <Stack space={4}>
        <Box className="flex flex-wrap items-start justify-between gap-2">
          <Stack space={0.5}>
            <Heading level={3} className="text-base font-semibold text-am-foreground">
              {title}
            </Heading>
            <Inline space={1.5} align="center" className="text-xs text-am-muted">
              <Calendar aria-hidden="true" className="size-3.5" />
              <Span>
                {safeNights} {safeNights === 1 ? 'night' : 'nights'}
              </Span>
            </Inline>
          </Stack>

          {seasonalLabel ? (
            <Badge tone="primary">
              <Inline space={1} align="center">
                <Sparkles aria-hidden="true" className="size-3" />
                <Span>{seasonalLabel}</Span>
              </Inline>
            </Badge>
          ) : null}
        </Box>

        {qualifiesLongStay ? (
          <Alert tone="success" title={`Long-stay discount (${longStayDiscountPercent}% off)`}>
            You unlocked an automatic {longStayDiscountPercent}% discount for staying 7+ nights.
          </Alert>
        ) : null}

        <Stack space={2.5}>
          <Text variant="caption" className="font-semibold tracking-wide text-am-muted uppercase">
            Optional add-ons
          </Text>
          <Stack space={2}>
            {addons.map((addon) => {
              const checked = activeAddons.includes(addon.id)
              const computedAddonPrice = addon.perNight ? addon.price * safeNights : addon.price
              const priceSuffix = addon.perNight
                ? `${formatCurrency(addon.price)}/night (${formatCurrency(computedAddonPrice)})`
                : formatCurrency(addon.price)

              return (
                <Box
                  key={addon.id}
                  className={cn(
                    'flex items-start justify-between gap-3 rounded-am-md border p-3 transition-colors',
                    checked
                      ? 'border-am-primary bg-am-surface'
                      : 'border-am-border bg-am-surface-muted/30',
                  )}
                >
                  <Checkbox
                    label={addon.label}
                    hint={addon.description}
                    checked={checked}
                    onChange={() => toggleAddon(addon.id)}
                  />
                  <Span className="shrink-0 text-xs font-semibold text-am-foreground tabular-nums">
                    + {priceSuffix}
                  </Span>
                </Box>
              )
            })}
          </Stack>
        </Stack>

        <Divider />

        <Stack space={2} className="text-sm">
          {weekdayNights > 0 ? (
            <Box className="flex items-center justify-between gap-2">
              <Text variant="body-small" color="muted">
                {weekdayNights} {weekdayNights === 1 ? 'weekday night' : 'weekday nights'} ×{' '}
                {formatCurrency(nightlyRate)}
              </Text>
              <Span className="font-medium tabular-nums">{formatCurrency(weekdayTotal)}</Span>
            </Box>
          ) : null}

          {effectiveWeekendNights > 0 ? (
            <Box className="flex items-center justify-between gap-2">
              <Text variant="body-small" color="muted">
                {effectiveWeekendNights}{' '}
                {effectiveWeekendNights === 1 ? 'weekend night' : 'weekend nights'} ×{' '}
                {formatCurrency(effectiveWeekendRate)}
              </Text>
              <Span className="font-medium tabular-nums">{formatCurrency(weekendTotal)}</Span>
            </Box>
          ) : null}

          {qualifiesLongStay ? (
            <Box className="flex items-center justify-between gap-2 text-am-success">
              <Inline space={1} align="center">
                <CheckCircle2 aria-hidden="true" className="size-3.5" />
                <Text variant="body-small" className="text-am-success">
                  7+ nights discount ({longStayDiscountPercent}%)
                </Text>
              </Inline>
              <Span className="font-semibold tabular-nums">
                -{formatCurrency(longStayDiscount)}
              </Span>
            </Box>
          ) : null}

          {addonsTotal > 0 ? (
            <Box className="flex items-center justify-between gap-2">
              <Text variant="body-small" color="muted">
                Selected add-ons ({activeAddons.length})
              </Text>
              <Span className="font-medium tabular-nums">{formatCurrency(addonsTotal)}</Span>
            </Box>
          ) : null}

          <Box className="flex items-center justify-between gap-2">
            <Text variant="body-small" color="muted">
              Cleaning fee
            </Text>
            <Span className="font-medium tabular-nums">{formatCurrency(cleaningFee)}</Span>
          </Box>

          {securityDeposit > 0 ? (
            <Box className="flex items-center justify-between gap-2">
              <Inline space={1} align="center" className="text-am-muted">
                <Info aria-hidden="true" className="size-3.5" />
                <Text variant="caption" color="muted">
                  Refundable security deposit (held at check-in)
                </Text>
              </Inline>
              <Span className="text-xs font-medium text-am-muted tabular-nums">
                {formatCurrency(securityDeposit)}
              </Span>
            </Box>
          ) : null}
        </Stack>

        <Divider />

        <Box className="flex items-center justify-between gap-3">
          <Stack space={0}>
            <Text variant="body-small" className="font-semibold text-am-foreground">
              Total stay
            </Text>
            <Text variant="caption" color="muted">
              Taxes &amp; fees included
            </Text>
          </Stack>
          <Span className="text-xl font-bold text-am-foreground tabular-nums">
            {formatCurrency(total)}
          </Span>
        </Box>

        <Button size="lg" fullWidth onClick={() => onReserve?.(summary)}>
          {reserveLabel}
        </Button>
      </Stack>
    </Card>
  )
}
