import { Check, Minus } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Box, Heading, Text, Region, Span, Stack, VisuallyHidden } from '../../primitives'

export interface ComparisonPlan {
  id: string
  name: string
  highlighted?: boolean
}

export interface ComparisonRow {
  feature: string
  values: readonly (boolean | string)[]
}

export interface ComparisonTableProps {
  /** Optional section heading. */
  title?: string
  /** Optional section description. */
  description?: string
  /** Columns representing plans. */
  plans: readonly ComparisonPlan[]
  /** Feature rows with boolean or string values matching `plans` order. */
  rows: readonly ComparisonRow[]
  /** Optional class name for the outer section. */
  className?: string
}

/**
 * Accessible feature comparison matrix across plans.
 */
export function ComparisonTable({
  title,
  description,
  plans,
  rows,
  className,
}: ComparisonTableProps) {
  return (
    <Region className={cn('w-full py-12', className)}>
      <Stack space={6} className="mx-auto max-w-6xl px-4 sm:px-6">
        {(title || description) ? (
          <Stack space={2}>
            {title ? (
              <Heading
                level={2}
                className="text-2xl font-bold tracking-tight text-am-foreground sm:text-3xl"
              >
                {title}
              </Heading>
            ) : null}
            {description ? (
              <Text color="muted" className="text-base">
                {description}
              </Text>
            ) : null}
          </Stack>
        ) : null}

        <Box
          background="surface"
          radius="lg"
          border
          className="overflow-x-auto shadow-am-sm"
        >
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-am-border bg-am-surface-muted">
                <th scope="col" className="px-4 py-3.5 font-semibold text-am-foreground">
                  Recurso
                </th>
                {plans.map((plan) => (
                  <th
                    key={plan.id}
                    scope="col"
                    className={cn(
                      'px-4 py-3.5 text-center font-semibold',
                      plan.highlighted
                        ? 'bg-am-secondary/40 text-am-primary'
                        : 'text-am-foreground',
                    )}
                  >
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-am-border">
              {rows.map((row) => (
                <tr key={row.feature}>
                  <th scope="row" className="px-4 py-3.5 font-medium text-am-foreground">
                    {row.feature}
                  </th>
                  {plans.map((plan, index) => {
                    const value = row.values[index]
                    return (
                      <td
                        key={plan.id}
                        className={cn(
                          'px-4 py-3.5 text-center',
                          plan.highlighted && 'bg-am-secondary/20',
                        )}
                      >
                        {typeof value === 'boolean' ? (
                          value ? (
                            <Span className="inline-flex items-center justify-center">
                              <Check aria-hidden="true" className="size-4 text-am-success" />
                              <VisuallyHidden>Incluído</VisuallyHidden>
                            </Span>
                          ) : (
                            <Span className="inline-flex items-center justify-center">
                              <Minus aria-hidden="true" className="size-4 text-am-muted" />
                              <VisuallyHidden>Não incluído</VisuallyHidden>
                            </Span>
                          )
                        ) : (
                          <Span className="text-sm leading-5 font-medium text-am-foreground">
                            {value ?? '—'}
                          </Span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      </Stack>
    </Region>
  )
}
