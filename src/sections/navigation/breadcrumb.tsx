import { ChevronRight, MoreHorizontal } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { cn } from '../../lib/cn'
import { ListItem, Nav, OrderedList, Span } from '../../primitives'

export interface BreadcrumbItem {
  id: string
  label: ReactNode
  href?: string
  current?: boolean
}

export interface BreadcrumbProps {
  items: readonly BreadcrumbItem[]
  label?: string
  variant?: 'default' | 'pills' | 'slash'
  maxItems?: number
  separator?: ReactNode
  className?: string
}

/**
 * Accessible breadcrumb trail supporting pill styling, slash separators, and automatic ellipsis collapsing.
 */
export function Breadcrumb({
  items,
  label = 'Navegação estrutural',
  variant = 'default',
  maxItems,
  separator,
  className,
}: BreadcrumbProps) {
  const [expanded, setExpanded] = useState(false)

  const shouldCollapse =
    !expanded && maxItems !== undefined && maxItems >= 2 && items.length > maxItems

  const visibleItems = shouldCollapse
    ? [items[0], ...items.slice(items.length - (maxItems - 1))]
    : items

  const resolvedSeparator =
    separator ??
    (variant === 'slash' ? (
      <Span className="px-1 text-am-muted">/</Span>
    ) : (
      <ChevronRight className="size-4" />
    ))

  return (
    <Nav aria-label={label} className={cn('w-full', className)}>
      <OrderedList className="flex flex-wrap items-center gap-1.5 text-sm text-am-muted">
        {visibleItems.map((item, index) => {
          const isLast = index === visibleItems.length - 1
          const isCurrent = item.current ?? isLast

          return (
            <ListItem key={item.id} className="inline-flex items-center gap-1.5">
              {index > 0 ? (
                <Span aria-hidden="true" className="inline-flex text-am-muted">
                  {resolvedSeparator}
                </Span>
              ) : null}

              {shouldCollapse && index === 1 ? (
                <>
                  <button
                    type="button"
                    aria-label="Mostrar caminho completo"
                    onClick={() => setExpanded(true)}
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-am-sm hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                  >
                    <MoreHorizontal aria-hidden="true" className="size-4" />
                  </button>
                  <Span aria-hidden="true" className="inline-flex text-am-muted">
                    {resolvedSeparator}
                  </Span>
                </>
              ) : null}

              {item.href && !isCurrent ? (
                <a
                  href={item.href}
                  className={cn(
                    'transition-colors hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                    variant === 'pills'
                      ? 'rounded-am-full bg-am-surface-muted px-2.5 py-0.5 text-xs font-medium'
                      : 'rounded-am-sm px-1 py-0.5',
                  )}
                >
                  {item.label}
                </a>
              ) : (
                <Span
                  aria-current={isCurrent ? 'page' : undefined}
                  className={cn(
                    variant === 'pills'
                      ? 'rounded-am-full bg-am-secondary px-2.5 py-0.5 text-xs font-semibold text-am-secondary-fg'
                      : 'px-1 py-0.5 font-semibold text-am-foreground',
                  )}
                >
                  {item.label}
                </Span>
              )}
            </ListItem>
          )
        })}
      </OrderedList>
    </Nav>
  )
}
