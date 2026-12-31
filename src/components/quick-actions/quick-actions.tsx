import { cva, type VariantProps } from 'class-variance-authority'
import { useId, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

export interface QuickActionsItem {
  /** Unique identifier for the shortcut item. */
  id: string
  /** Concise verb-led label describing the action. */
  label: string
  /** Optional supporting summary displayed beneath the label. */
  description?: string
  /** Icon rendered inside the action's decorative icon slot. */
  icon: ReactNode
  /** Optional status pill or counter displayed on the shortcut. */
  badge?: ReactNode
  /** Optional keyboard shortcut hint (e.g., "⌘K"). */
  shortcut?: string
  /** Renders the shortcut as a navigation link when provided. */
  href?: string
  /** Link target attribute when `href` is set. */
  target?: '_self' | '_blank'
  /** Click handler invoked for button shortcuts or link tracking. */
  onClick?: () => void
  /** Disables interaction on the shortcut. */
  disabled?: boolean
  /** Emphasizes a primary shortcut over standard neutral shortcuts. */
  tone?: 'neutral' | 'primary'
}

const gridVariants = cva('m-0 grid list-none p-0', {
  variants: {
    columns: {
      2: 'grid-cols-1 gap-3 sm:grid-cols-2',
      3: 'grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-2 gap-3 sm:grid-cols-4',
    },
  },
  defaultVariants: {
    columns: 3,
  },
})

const actionTileVariants = cva(
  [
    'group flex w-full text-left no-underline transition-[background-color,border-color,box-shadow,transform]',
    'rounded-am-lg border shadow-am-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
    'hover:-translate-y-0.5 active:scale-[0.98]',
  ].join(' '),
  {
    variants: {
      layout: {
        tile: 'min-h-24 flex-col items-start justify-between gap-3 p-4',
        row: 'min-h-14 flex-row items-center justify-between gap-3 px-4 py-3',
      },
      tone: {
        neutral:
          'border-am-border bg-am-surface text-am-foreground hover:border-am-primary hover:bg-am-surface-muted',
        primary:
          'border-am-surface-selected-border bg-am-surface-selected text-am-surface-selected-fg hover:border-am-primary hover:bg-am-surface-selected/85',
      },
      disabled: {
        true: 'pointer-events-none cursor-not-allowed opacity-55 hover:translate-y-0 active:scale-100',
        false: 'cursor-pointer',
      },
    },
    defaultVariants: {
      layout: 'tile',
      tone: 'neutral',
      disabled: false,
    },
  },
)

export interface QuickActionsProps extends VariantProps<typeof gridVariants> {
  /** Ordered list of shortcut actions or navigation links. */
  items: readonly QuickActionsItem[]
  /** Optional visible heading for the shortcut grid. */
  title?: ReactNode
  /** Visual arrangement inside each shortcut button. */
  layout?: 'tile' | 'row'
  /** Accessible landmark label when `title` is omitted. */
  label?: string
  /** Fallback text rendered when `items` is empty. */
  emptyMessage?: string
  /** Semantic heading level for `title`. */
  headingLevel?: 'h2' | 'h3' | 'h4'
  className?: string
}

/**
 * Accessible grid of primary shortcut action buttons and navigation tiles
 * with 44px+ touch targets, optional keyboard shortcut hints, and compositor-only motion.
 */
export function QuickActions({
  items,
  title,
  columns = 3,
  layout = 'tile',
  label = 'Quick actions',
  emptyMessage = 'No quick actions available.',
  headingLevel = 'h3',
  className,
}: QuickActionsProps) {
  const headingId = useId()
  const Heading = headingLevel
  const resolvedLayout = layout

  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      aria-label={title ? undefined : label}
      className={cn('flex flex-col gap-3', className)}
    >
      {title ? (
        <Heading id={headingId} className="m-0 text-sm font-semibold text-am-foreground">
          {title}
        </Heading>
      ) : null}

      {items.length === 0 ? (
        <p className="m-0 rounded-am-lg border border-dashed border-am-border bg-am-surface px-4 py-6 text-center text-xs text-am-muted">
          {emptyMessage}
        </p>
      ) : (
        <ul className={gridVariants({ columns })}>
          {items.map((item) => {
            const isDisabled = Boolean(item.disabled)
            const tone = item.tone ?? 'neutral'
            const isExternal = Boolean(item.href && item.target === '_blank')

            const content = (
              <>
                <div
                  className={cn(
                    'flex w-full items-start justify-between gap-2',
                    resolvedLayout === 'row' && 'w-auto items-center gap-3',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'inline-flex size-10 shrink-0 items-center justify-center rounded-am-md transition-colors',
                      tone === 'primary'
                        ? 'bg-am-primary text-am-primary-fg'
                        : 'bg-am-secondary text-am-secondary-fg group-hover:bg-am-primary group-hover:text-am-primary-fg',
                    )}
                  >
                    {item.icon}
                  </span>

                  {resolvedLayout === 'tile' && (item.badge || item.shortcut) ? (
                    <span className="inline-flex items-center gap-1.5">
                      {item.badge}
                      {item.shortcut ? (
                        <kbd className="rounded-am-sm border border-am-border bg-am-surface-muted px-1.5 py-0.5 font-am-mono text-[11px] font-medium text-am-muted">
                          {item.shortcut}
                        </kbd>
                      ) : null}
                    </span>
                  ) : null}
                </div>

                <div
                  className={cn(
                    'flex min-w-0 flex-1 flex-col gap-0.5',
                    resolvedLayout === 'tile' && 'w-full',
                  )}
                >
                  <span className="text-sm font-semibold leading-snug text-am-foreground">
                    {item.label}
                  </span>
                  {item.description ? (
                    <span className="text-xs leading-relaxed text-am-muted">
                      {item.description}
                    </span>
                  ) : null}
                </div>

                {resolvedLayout === 'row' && (item.badge || item.shortcut) ? (
                  <span className="inline-flex shrink-0 items-center gap-1.5">
                    {item.badge}
                    {item.shortcut ? (
                      <kbd className="rounded-am-sm border border-am-border bg-am-surface-muted px-1.5 py-0.5 font-am-mono text-[11px] font-medium text-am-muted">
                        {item.shortcut}
                      </kbd>
                    ) : null}
                  </span>
                ) : null}

                {isExternal ? <VisuallyHidden>(opens in a new tab)</VisuallyHidden> : null}
              </>
            )

            const classes = actionTileVariants({
              layout: resolvedLayout,
              tone,
              disabled: isDisabled,
            })

            return (
              <li key={item.id}>
                {item.href && !isDisabled ? (
                  <a
                    href={item.href}
                    target={item.target}
                    rel={isExternal ? 'noreferrer noopener' : undefined}
                    onClick={item.onClick}
                    className={classes}
                  >
                    {content}
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled={isDisabled}
                    onClick={item.onClick}
                    className={classes}
                  >
                    {content}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
