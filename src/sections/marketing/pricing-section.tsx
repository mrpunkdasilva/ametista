import { Check } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { cn } from '../../lib/cn'
import {
  Box,
  Grid,
  Heading,
  Inline,
  List,
  ListItem,
  Text,
  Region,
  Span,
  Stack,
} from '../../primitives'

export interface PricingPlan {
  id: string
  name: string
  description?: string
  monthlyPrice: string
  yearlyPrice?: string
  features: readonly string[]
  highlighted?: boolean
  ctaLabel?: string
  onSelect?: () => void
}

export interface PricingSectionProps {
  /** Optional section heading. */
  title?: string
  /** Optional section subtitle. */
  description?: string
  /** Plans displayed side by side. */
  plans: readonly PricingPlan[]
  /** Initial billing cycle when yearly prices are available. */
  defaultBilling?: 'monthly' | 'yearly'
  /** Optional class name for the outer section. */
  className?: string
}

/**
 * Pricing comparison section with optional monthly/yearly billing toggle,
 * highlighted plan badge, feature checklist, and CTA buttons.
 */
export function PricingSection({
  title,
  description,
  plans,
  defaultBilling = 'monthly',
  className,
}: PricingSectionProps) {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>(defaultBilling)
  const hasYearlyToggle = plans.some((plan) => Boolean(plan.yearlyPrice))

  return (
    <Region className={cn('w-full py-12', className)}>
      <Stack space={8} className="mx-auto max-w-6xl px-4 sm:px-6">
        {(title || description || hasYearlyToggle) ? (
          <Stack space={4} align="center" className="text-center">
            {title ? (
              <Heading level={2} className="text-3xl font-bold tracking-tight text-am-foreground">
                {title}
              </Heading>
            ) : null}
            {description ? (
              <Text color="muted" className="max-w-2xl text-base">
                {description}
              </Text>
            ) : null}
            {hasYearlyToggle ? (
              <Box
                role="group"
                aria-label="Periodicidade de cobrança"
                className="inline-flex rounded-am-full border border-am-border bg-am-surface-muted p-1"
              >
                <button
                  type="button"
                  aria-pressed={billing === 'monthly'}
                  onClick={() => setBilling('monthly')}
                  className={cn(
                    'rounded-am-full px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                    billing === 'monthly'
                      ? 'bg-am-surface text-am-foreground shadow-am-sm'
                      : 'text-am-muted hover:text-am-foreground',
                  )}
                >
                  Mensal
                </button>
                <button
                  type="button"
                  aria-pressed={billing === 'yearly'}
                  onClick={() => setBilling('yearly')}
                  className={cn(
                    'rounded-am-full px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                    billing === 'yearly'
                      ? 'bg-am-surface text-am-foreground shadow-am-sm'
                      : 'text-am-muted hover:text-am-foreground',
                  )}
                >
                  Anual
                </button>
              </Box>
            ) : null}
          </Stack>
        ) : null}

        <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={6}>
          {plans.map((plan) => {
            const activePrice =
              billing === 'yearly' && plan.yearlyPrice ? plan.yearlyPrice : plan.monthlyPrice

            return (
              <Card
                key={plan.id}
                variant={plan.highlighted ? 'elevated' : 'outlined'}
                className={cn(
                  'flex flex-col justify-between p-6',
                  plan.highlighted && 'border-am-primary ring-2 ring-am-primary/20',
                )}
              >
                <Stack space={4}>
                  <Stack direction="row" align="start" justify="between" space={2}>
                    <Box>
                      <Heading level={3} className="text-lg font-bold text-am-foreground">
                        {plan.name}
                      </Heading>
                      {plan.description ? (
                        <Text variant="body-small" color="muted" className="mt-1">
                          {plan.description}
                        </Text>
                      ) : null}
                    </Box>
                    {plan.highlighted ? (
                      <Badge tone="primary" appearance="solid">
                        Mais popular
                      </Badge>
                    ) : null}
                  </Stack>

                  <Inline align="baseline" space={1} wrap={false}>
                    <Span className="text-3xl font-bold text-am-foreground">
                      {activePrice}
                    </Span>
                    <Span className="text-sm leading-5 text-am-muted">
                      /{billing === 'yearly' && plan.yearlyPrice ? 'ano' : 'mês'}
                    </Span>
                  </Inline>

                  <List className="flex flex-col gap-2.5 border-t border-am-border pt-4 text-sm text-am-foreground">
                    {plan.features.map((feature) => (
                      <ListItem key={feature} className="flex items-start gap-2.5">
                        <Check
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-am-success"
                        />
                        <Span className="text-sm leading-5">
                          {feature}
                        </Span>
                      </ListItem>
                    ))}
                  </List>
                </Stack>

                <Box className="mt-6">
                  <Button
                    variant={plan.highlighted ? 'primary' : 'secondary'}
                    fullWidth
                    onClick={plan.onSelect}
                  >
                    {plan.ctaLabel ?? 'Selecionar plano'}
                  </Button>
                </Box>
              </Card>
            )
          })}
        </Grid>
      </Stack>
    </Region>
  )
}
