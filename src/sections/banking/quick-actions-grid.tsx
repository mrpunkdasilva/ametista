import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Box, Span } from '../../primitives'

export interface QuickActionItem {
  id: string
  label: string
  icon: ReactNode
  onClick?: () => void
}

export interface QuickActionsGridProps {
  /** List of quick banking actions. */
  items: readonly QuickActionItem[]
  className?: string
}

/**
 * Responsive grid of circular/pill quick action buttons for banking shortcuts.
 */
export function QuickActionsGrid({ items, className }: QuickActionsGridProps) {
  return (
    <Box
      role="group"
      aria-label="Ações rápidas"
      className={cn('grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-6', className)}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={item.onClick}
          className="flex min-h-24 flex-col items-center justify-start gap-2.5 rounded-am-lg border border-am-border bg-am-surface px-3 pt-4 pb-3.5 text-center text-am-foreground shadow-am-sm transition-colors hover:border-am-primary hover:bg-am-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
        >
          <Span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-am-full bg-am-secondary text-am-secondary-fg"
          >
            {item.icon}
          </Span>
          <Span className="text-xs font-semibold leading-snug text-inherit">
            {item.label}
          </Span>
        </button>
      ))}
    </Box>
  )
}
