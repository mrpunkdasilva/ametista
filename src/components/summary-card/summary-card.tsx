import { cva, type VariantProps } from 'class-variance-authority'
import { useId, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export const summaryCardVariants = cva('text-am-foreground', {
  variants: {
    variant: {
      elevated: 'border border-am-border bg-am-surface shadow-am-sm',
      outlined: 'border border-am-border bg-am-surface',
      filled: 'border border-transparent bg-am-surface-muted',
    },
    padding: {
      sm: 'p-4',
      md: 'p-5',
      lg: 'p-6',
    },
    radius: {
      sm: 'rounded-am-sm',
      md: 'rounded-am-md',
      lg: 'rounded-am-lg',
    },
  },
  defaultVariants: {
    variant: 'elevated',
    padding: 'md',
    radius: 'lg',
  },
})

export type SummaryCardItemTone = 'default' | 'muted' | 'success' | 'warning' | 'danger'

const itemToneClasses: Record<SummaryCardItemTone, string> = {
  default: 'text-am-foreground',
  muted: 'text-am-muted',
  success: 'text-am-success',
  warning: 'text-am-warning',
  danger: 'text-am-danger',
}

export interface SummaryCardItem {
  /** Optional unique key for the line item. */
  id?: string
  /** Primary label for the line item (e.g. product name, subtotal, tax). */
  label: ReactNode
  /** Optional supporting metadata below the label (e.g. quantity or unit rate). */
  description?: ReactNode
  /** Formatted right-aligned value for the line item. */
  value: ReactNode
  /** Visual semantic tone for the line item value. */
  tone?: SummaryCardItemTone
  /** Optional inline badge or tag rendered next to the label. */
  badge?: ReactNode
  /** Applies strikethrough styling to the value (e.g. waived fee). */
  strikethrough?: boolean
}

export interface SummaryCardTotal {
  /** Label for the summary total row. */
  label: ReactNode
  /** Formatted total value. */
  value: ReactNode
  /** Optional supporting caption beneath the total label. */
  description?: ReactNode
}

export interface SummaryCardProps
  extends Omit<HTMLAttributes<HTMLElement>, 'title'>, VariantProps<typeof summaryCardVariants> {
  /** Semantic container element. Defaults to `'section'`. */
  as?: 'section' | 'article' | 'div'
  /** Card title rendered as a heading. */
  title?: ReactNode
  /** Heading level for `title`. Defaults to `3`. */
  headingLevel?: 2 | 3 | 4
  /** Supporting subtitle beneath the title. */
  description?: ReactNode
  /** Optional status element (e.g. a `Badge`) aligned in the header. */
  status?: ReactNode
  /** Optional header action (e.g. edit link or button). */
  headerAction?: ReactNode
  /** Structured key-value line items rendered inside a semantic `<dl>`. */
  items?: readonly SummaryCardItem[]
  /** Highlighted summary total row separated from line items. */
  total?: SummaryCardTotal
  /** Optional custom content rendered between line items and total. */
  children?: ReactNode
  /** Optional footer slot (e.g. checkout action button or reassurance note). */
  footer?: ReactNode
  /** Message displayed when `items` is empty and no `children` are provided. */
  emptyMessage?: string
}

/**
 * Structured summary card for orders, checkouts, and task breakdowns.
 * Renders line items in a semantic definition list (`<dl>`) with `tabular-nums` alignment.
 */
export function SummaryCard({
  as: Component = 'section',
  title,
  headingLevel = 3,
  description,
  status,
  headerAction,
  items = [],
  total,
  children,
  footer,
  emptyMessage = 'No summary items.',
  variant = 'elevated',
  padding = 'md',
  radius = 'lg',
  className,
  ...props
}: SummaryCardProps) {
  const titleId = useId()
  const Heading = `h${headingLevel}` as const
  const hasHeader = Boolean(title || description || status || headerAction)

  return (
    <Component
      aria-labelledby={
        title && !props['aria-label'] && !props['aria-labelledby'] ? titleId : undefined
      }
      className={cn(
        summaryCardVariants({ variant, padding, radius }),
        'flex flex-col gap-4',
        className,
      )}
      {...props}
    >
      {hasHeader ? (
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              {title ? (
                <Heading
                  id={titleId}
                  className="text-base font-semibold leading-snug text-am-foreground"
                >
                  {title}
                </Heading>
              ) : null}
              {status}
            </div>
            {description ? <p className="text-sm text-am-muted">{description}</p> : null}
          </div>
          {headerAction ? <div className="shrink-0">{headerAction}</div> : null}
        </header>
      ) : null}

      {items.length > 0 ? (
        <dl className="m-0 flex flex-col gap-2.5">
          {items.map((item, index) => {
            const tone = item.tone ?? 'default'
            return (
              <div
                key={item.id ?? index}
                className="flex items-start justify-between gap-4 text-sm"
              >
                <dt className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-medium text-am-foreground">
                    <span className={tone === 'muted' ? 'text-am-muted font-normal' : undefined}>
                      {item.label}
                    </span>
                    {item.badge}
                  </div>
                  {item.description ? (
                    <p className="mt-0.5 text-xs font-normal text-am-muted">{item.description}</p>
                  ) : null}
                </dt>
                <dd
                  className={cn(
                    'm-0 shrink-0 text-right font-medium tabular-nums',
                    itemToneClasses[tone],
                    item.strikethrough && 'line-through opacity-70',
                  )}
                >
                  {item.value}
                </dd>
              </div>
            )
          })}
        </dl>
      ) : !children ? (
        <p className="text-sm text-am-muted">{emptyMessage}</p>
      ) : null}

      {children ? <div>{children}</div> : null}

      {total ? (
        <div className="flex items-baseline justify-between gap-4 border-t border-am-border pt-3.5">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-am-foreground">{total.label}</p>
            {total.description ? (
              <p className="mt-0.5 text-xs text-am-muted">{total.description}</p>
            ) : null}
          </div>
          <p className="shrink-0 text-lg font-bold text-am-foreground tabular-nums">
            {total.value}
          </p>
        </div>
      ) : null}

      {footer ? <footer className="border-t border-am-border pt-3.5">{footer}</footer> : null}
    </Component>
  )
}
