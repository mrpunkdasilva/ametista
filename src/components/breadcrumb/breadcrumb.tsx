import { useState, type MouseEvent, type ReactNode } from 'react'
import { ChevronRightIcon, MoreHorizontalIcon } from '../icon'
import { cn } from '../../lib/cn'

/** Single item within a Breadcrumb navigation trail. */
export interface BreadcrumbItem {
  /** Optional stable identifier; falls back to `href` or array index. */
  id?: string
  /** Visible item label. */
  label: ReactNode
  /** Navigation destination URL. Omit for the current page or action-only items. */
  href?: string
  /** Optional leading icon rendered alongside the label. */
  icon?: ReactNode
  /** Explicitly marks this item as the current page (`aria-current="page"`). */
  current?: boolean
  /** Optional click handler for client-side routers or interactive items. */
  onClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void
}

export interface BreadcrumbProps {
  /** Ordered list of breadcrumb trail items from root to current page. */
  items: readonly BreadcrumbItem[]
  /** Accessible landmark label for the `<nav>` element. */
  label?: string
  /** Custom visual separator rendered between items (`aria-hidden`). */
  separator?: ReactNode
  /** Collapses middle items into an expandable ellipsis when the trail exceeds this count. */
  maxItems?: number
  /** Accessible label for the button that expands collapsed middle items. */
  expandLabel?: string
  className?: string
}

type RenderEntry =
  | { kind: 'item'; item: BreadcrumbItem; originalIndex: number; isCurrent: boolean }
  | { kind: 'ellipsis' }

function buildEntries(
  items: readonly BreadcrumbItem[],
  currentIndex: number,
  maxItems?: number,
  expanded?: boolean,
): RenderEntry[] {
  if (!maxItems || expanded || items.length <= maxItems || maxItems < 2) {
    return items.map((item, index) => ({
      kind: 'item',
      item,
      originalIndex: index,
      isCurrent: index === currentIndex,
    }))
  }

  const tailCount = Math.max(1, maxItems - 1)
  const tailStart = items.length - tailCount

  const entries: RenderEntry[] = [
    {
      kind: 'item',
      item: items[0],
      originalIndex: 0,
      isCurrent: currentIndex === 0,
    },
    { kind: 'ellipsis' },
  ]

  for (let i = tailStart; i < items.length; i += 1) {
    entries.push({
      kind: 'item',
      item: items[i],
      originalIndex: i,
      isCurrent: i === currentIndex,
    })
  }

  return entries
}

const interactiveItemClasses =
  'inline-flex min-h-7 items-center gap-1.5 rounded-am-sm px-1.5 py-0.5 text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus'

/**
 * Semantic breadcrumb navigation trail (`<nav>` + `<ol>`) with an explicit
 * `aria-current="page"` indicator and optional middle-item collapsing.
 */
export function Breadcrumb({
  items,
  label = 'Breadcrumb',
  separator,
  maxItems,
  expandLabel = 'Show full breadcrumb path',
  className,
}: BreadcrumbProps) {
  const [expanded, setExpanded] = useState(false)

  if (items.length === 0) return null

  const explicitCurrentIndex = items.findIndex((item) => item.current)
  const currentIndex = explicitCurrentIndex >= 0 ? explicitCurrentIndex : items.length - 1
  const entries = buildEntries(items, currentIndex, maxItems, expanded)

  return (
    <nav aria-label={label} className={cn('w-full', className)}>
      <ol className="m-0 flex list-none flex-wrap items-center gap-1 p-0 text-sm">
        {entries.map((entry, entryIndex) => {
          const separatorNode =
            entryIndex > 0 ? (
              <span
                aria-hidden="true"
                className="inline-flex items-center text-am-muted select-none"
              >
                {separator ?? <ChevronRightIcon aria-hidden="true" className="size-3.5 shrink-0" />}
              </span>
            ) : null

          if (entry.kind === 'ellipsis') {
            return (
              <li key="breadcrumb-ellipsis" className="inline-flex items-center gap-1">
                {separatorNode}
                <button
                  type="button"
                  aria-label={expandLabel}
                  onClick={() => setExpanded(true)}
                  className={cn(interactiveItemClasses, 'min-w-7 cursor-pointer justify-center')}
                >
                  <MoreHorizontalIcon aria-hidden="true" className="size-4 shrink-0" />
                </button>
              </li>
            )
          }

          const { item, originalIndex, isCurrent } = entry
          const key = item.id ?? item.href ?? `breadcrumb-${originalIndex}`

          let content: ReactNode
          if (isCurrent) {
            content = item.href ? (
              <a
                href={item.href}
                aria-current="page"
                onClick={item.onClick}
                className="inline-flex min-h-7 items-center gap-1.5 rounded-am-sm px-1.5 py-0.5 font-semibold text-am-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
              >
                {item.icon}
                <span>{item.label}</span>
              </a>
            ) : (
              <span
                aria-current="page"
                className="inline-flex min-h-7 items-center gap-1.5 px-1.5 py-0.5 font-semibold text-am-foreground"
              >
                {item.icon}
                <span>{item.label}</span>
              </span>
            )
          } else if (item.href) {
            content = (
              <a href={item.href} onClick={item.onClick} className={interactiveItemClasses}>
                {item.icon}
                <span>{item.label}</span>
              </a>
            )
          } else if (item.onClick) {
            content = (
              <button
                type="button"
                onClick={item.onClick}
                className={cn(interactiveItemClasses, 'cursor-pointer')}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            )
          } else {
            content = (
              <span className="inline-flex min-h-7 items-center gap-1.5 px-1.5 py-0.5 text-am-muted">
                {item.icon}
                <span>{item.label}</span>
              </span>
            )
          }

          return (
            <li key={key} className="inline-flex items-center gap-1">
              {separatorNode}
              {content}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
