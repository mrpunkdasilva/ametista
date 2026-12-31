import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { CheckIcon, MinusIcon } from '../icon'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

export const comparisonTableVariants = cva(
  'w-full overflow-x-auto rounded-am-lg border border-am-border bg-am-surface shadow-am-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-am-focus',
  {
    variants: {
      density: {
        comfortable: '[&_th]:px-4 [&_th]:py-3.5 [&_td]:px-4 [&_td]:py-3.5',
        compact: '[&_th]:px-3 [&_th]:py-2.5 [&_td]:px-3 [&_td]:py-2.5',
      },
    },
    defaultVariants: {
      density: 'comfortable',
    },
  },
)

export type ComparisonFeatureValue = boolean | string | number | ReactNode

export interface ComparisonPlan {
  /** Unique identifier matching keys in each feature's `values` map. */
  id: string
  /** Visible plan or option name rendered in the column header. */
  name: string
  /** Optional short summary shown under the plan name. */
  description?: string
  /** Optional price or primary metric shown in the column header. */
  price?: ReactNode
  /** Optional badge label (e.g., "Recommended", "Popular"). */
  badge?: string
  /** Visually highlights this column in addition to badge/text semantics. */
  highlighted?: boolean
  /** Optional call-to-action control rendered for this plan. */
  action?: ReactNode
}

export interface ComparisonFeature {
  /** Unique row identifier. */
  id: string
  /** Feature name rendered in the row header (`th[scope="row"]`). */
  label: ReactNode
  /** Optional supporting explanation for the feature. */
  description?: string
  /** Per-plan values keyed by `ComparisonPlan.id`. */
  values: Record<string, ComparisonFeatureValue>
}

export interface ComparisonFeatureGroup {
  /** Unique group identifier. */
  id: string
  /** Section heading spanning all columns for this group of features. */
  title: string
  /** Features belonging to this group. */
  features: readonly ComparisonFeature[]
}

export interface ComparisonTableProps extends VariantProps<typeof comparisonTableVariants> {
  /** Columns representing plans, tiers, or options to compare. */
  plans: readonly ComparisonPlan[]
  /** Flat list of features to compare across plans. */
  features?: readonly ComparisonFeature[]
  /** Grouped feature sections (rendered after or instead of flat `features`). */
  groups?: readonly ComparisonFeatureGroup[]
  /** Optional semantic table caption. */
  caption?: string
  /** Visually hides the caption while keeping it accessible to screen readers. */
  captionSrOnly?: boolean
  /** Accessible label for the horizontally scrollable region. */
  regionLabel?: string
  /** Heading label for the first (feature) column. */
  featureColumnLabel?: string
  /** Screen-reader text announced for boolean `true` cells. */
  includedLabel?: string
  /** Screen-reader text announced for boolean `false` cells. */
  excludedLabel?: string
  /** Pins the header row while scrolling vertically. */
  stickyHeader?: boolean
  /** Controls whether plan `action` nodes render in the column header or table footer. */
  actionPlacement?: 'header' | 'footer'
  className?: string
}

function renderFeatureCellValue(
  value: ComparisonFeatureValue | undefined,
  includedLabel: string,
  excludedLabel: string,
) {
  if (value === true) {
    return (
      <span className="inline-flex items-center justify-center text-am-success">
        <CheckIcon aria-hidden="true" className="size-4 shrink-0 stroke-[2.25]" />
        <VisuallyHidden>{includedLabel}</VisuallyHidden>
      </span>
    )
  }

  if (value === false) {
    return (
      <span className="inline-flex items-center justify-center text-am-muted">
        <MinusIcon aria-hidden="true" className="size-4 shrink-0" />
        <VisuallyHidden>{excludedLabel}</VisuallyHidden>
      </span>
    )
  }

  if (value === undefined || value === null) {
    return <span className="text-am-muted">—</span>
  }

  return value
}

/**
 * Accessible feature and plan comparison matrix table.
 * Uses semantic `<th scope="col">` and `<th scope="row">` headers, keyboard-scrollable
 * overflow container, and non-color-only boolean indicators.
 */
export function ComparisonTable({
  plans,
  features = [],
  groups = [],
  caption,
  captionSrOnly = false,
  regionLabel = 'Plan comparison',
  featureColumnLabel = 'Features',
  includedLabel = 'Included',
  excludedLabel = 'Not included',
  stickyHeader = false,
  actionPlacement = 'header',
  density = 'comfortable',
  className,
}: ComparisonTableProps) {
  const hasFooterActions =
    actionPlacement === 'footer' && plans.some((plan) => Boolean(plan.action))

  const renderFeatureRows = (rows: readonly ComparisonFeature[]) =>
    rows.map((feature) => (
      <tr key={feature.id} className="transition-colors hover:bg-am-surface-muted/45">
        <th scope="row" className="align-top text-left font-medium text-am-foreground">
          <div className="flex flex-col gap-0.5">
            <span>{feature.label}</span>
            {feature.description ? (
              <span className="text-xs font-normal text-am-muted">{feature.description}</span>
            ) : null}
          </div>
        </th>

        {plans.map((plan) => {
          const cellValue = feature.values[plan.id]
          return (
            <td
              key={plan.id}
              className={cn(
                'text-center align-middle text-am-foreground tabular-nums',
                plan.highlighted && 'bg-am-surface-selected',
              )}
            >
              {renderFeatureCellValue(cellValue, includedLabel, excludedLabel)}
            </td>
          )
        })}
      </tr>
    ))

  return (
    <div
      role="region"
      aria-label={regionLabel}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(comparisonTableVariants({ density }), className)}
    >
      <table className="w-full border-collapse text-left text-sm">
        {caption ? (
          <caption
            className={cn(
              captionSrOnly
                ? 'sr-only'
                : 'border-b border-am-border bg-am-surface px-4 py-3 text-left text-sm font-semibold text-am-foreground',
            )}
          >
            {caption}
          </caption>
        ) : null}

        <thead
          className={cn(
            'border-b border-am-border bg-am-surface-muted/70',
            stickyHeader && 'sticky top-0 z-10 backdrop-blur-xs',
          )}
        >
          <tr>
            <th
              scope="col"
              className="min-w-44 align-bottom text-xs font-semibold tracking-wide text-am-muted uppercase"
            >
              {featureColumnLabel}
            </th>

            {plans.map((plan) => (
              <th
                key={plan.id}
                scope="col"
                className={cn(
                  'min-w-36 text-center align-top font-semibold text-am-foreground',
                  plan.highlighted && 'bg-am-surface-selected',
                )}
              >
                <div className="flex flex-col items-center gap-1.5">
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <span className="text-sm font-semibold text-am-foreground">{plan.name}</span>
                    {plan.badge ? (
                      <span className="inline-flex items-center rounded-am-full bg-am-primary px-2 py-0.5 text-[11px] font-semibold text-am-primary-fg">
                        {plan.badge}
                      </span>
                    ) : null}
                  </div>

                  {plan.price !== undefined ? (
                    <span className="text-lg font-bold text-am-foreground tabular-nums">
                      {plan.price}
                    </span>
                  ) : null}

                  {plan.description ? (
                    <span className="text-xs font-normal text-am-muted">{plan.description}</span>
                  ) : null}

                  {actionPlacement === 'header' && plan.action ? (
                    <div className="mt-1">{plan.action}</div>
                  ) : null}
                </div>
              </th>
            ))}
          </tr>
        </thead>

        {features.length > 0 ? (
          <tbody className="divide-y divide-am-border">{renderFeatureRows(features)}</tbody>
        ) : null}

        {groups.map((group) => (
          <tbody key={group.id} className="divide-y divide-am-border border-t border-am-border">
            <tr>
              <th
                colSpan={plans.length + 1}
                className="bg-am-surface-muted/60 text-left text-xs font-semibold tracking-wide text-am-muted uppercase"
              >
                {group.title}
              </th>
            </tr>
            {renderFeatureRows(group.features)}
          </tbody>
        ))}

        {hasFooterActions ? (
          <tfoot className="border-t border-am-border bg-am-surface-muted/40">
            <tr>
              <th scope="row" className="text-left text-xs font-semibold text-am-muted uppercase">
                <span className="sr-only">Plan selection</span>
              </th>
              {plans.map((plan) => (
                <td
                  key={plan.id}
                  className={cn(
                    'text-center align-middle',
                    plan.highlighted && 'bg-am-surface-selected',
                  )}
                >
                  {plan.action ?? null}
                </td>
              ))}
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  )
}
