import { useId, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { ChevronDownIcon, ExternalLinkIcon, PanelLeftIcon } from '../icon'

export interface SidebarNavItem {
  /** Unique identifier for the navigation item. */
  id: string
  /** Visible item label. */
  label: ReactNode
  /** Destination URL. Omit when the item is a pure group toggle or action button. */
  href?: string
  /** Optional leading icon (prefer decorative icons with `aria-hidden="true"`). */
  icon?: ReactNode
  /** Optional trailing badge or counter. */
  badge?: ReactNode
  /** Marks this item as the current active page (`aria-current="page"`). */
  active?: boolean
  /** Disables navigation and interaction for this item. */
  disabled?: boolean
  /** Opens link items in a new tab with `rel="noreferrer noopener"`. */
  external?: boolean
  /** Initial expanded state when the item contains nested `items`. */
  defaultExpanded?: boolean
  /** Nested child navigation items. */
  items?: readonly SidebarNavItem[]
  /** Optional click callback for button or link items. */
  onClick?: () => void
}

export interface SidebarNavSection {
  /** Unique identifier for the navigation section. */
  id: string
  /** Optional section heading label. */
  label?: ReactNode
  /** Allows collapsing and expanding all items in this section. */
  collapsible?: boolean
  /** Initial expanded state for collapsible sections. */
  defaultExpanded?: boolean
  /** Items rendered inside this section. */
  items: readonly SidebarNavItem[]
}

export interface SidebarNavProps {
  /** Grouped navigation sections. */
  sections?: readonly SidebarNavSection[]
  /** Shorthand flat or nested items when a single unnamed section suffices. */
  items?: readonly SidebarNavItem[]
  /** Accessible `<nav>` landmark label. */
  label?: string
  /** Optional slot rendered at the top of the sidebar (e.g., workspace logo or title). */
  header?: ReactNode
  /** Optional slot rendered at the bottom of the sidebar (e.g., account summary). */
  footer?: ReactNode
  /** ID of the currently active item (alternative to setting `active` on each item). */
  activeId?: string
  /** Enables a collapse/expand rail toggle button in the sidebar header. */
  collapsible?: boolean
  /** Controlled collapsed (rail) state. */
  collapsed?: boolean
  /** Initial uncontrolled collapsed (rail) state. */
  defaultCollapsed?: boolean
  /** Callback fired when the collapsed rail state changes. */
  onCollapsedChange?: (collapsed: boolean) => void
  /** Accessible label for the collapse button when expanded. */
  collapseLabel?: string
  /** Accessible label for the expand button when collapsed. */
  expandLabel?: string
  /** Callback fired whenever any navigation item is activated. */
  onNavigate?: (item: SidebarNavItem) => void
  /** Additional CSS classes for the root `<nav>` element. */
  className?: string
}

function collectDefaultExpandedIds(
  sections: readonly SidebarNavSection[],
): Record<string, boolean> {
  const expanded: Record<string, boolean> = {}

  const visitItems = (items: readonly SidebarNavItem[]) => {
    for (const item of items) {
      if (item.items && item.items.length > 0 && item.defaultExpanded) {
        expanded[item.id] = true
      }
      if (item.items) {
        visitItems(item.items)
      }
    }
  }

  for (const section of sections) {
    if (section.collapsible) {
      expanded[`section:${section.id}`] = section.defaultExpanded ?? true
    }
    visitItems(section.items)
  }

  return expanded
}

/**
 * Collapsible hierarchical sidebar navigation built with semantic `<nav>`, `<ul>`, and `<a>` landmarks.
 */
export function SidebarNav({
  sections,
  items,
  label = 'Sidebar navigation',
  header,
  footer,
  activeId,
  collapsible = false,
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  collapseLabel = 'Collapse sidebar',
  expandLabel = 'Expand sidebar',
  onNavigate,
  className,
}: SidebarNavProps) {
  const baseId = useId()
  const resolvedSections: readonly SidebarNavSection[] = sections ?? [
    { id: 'default', items: items ?? [] },
  ]

  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed)
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>(() =>
    collectDefaultExpandedIds(resolvedSections),
  )

  const isCollapsed = collapsed !== undefined ? collapsed : internalCollapsed

  const toggleSidebarCollapsed = () => {
    const next = !isCollapsed
    if (collapsed === undefined) {
      setInternalCollapsed(next)
    }
    onCollapsedChange?.(next)
  }

  const toggleExpanded = (key: string) => {
    setExpandedMap((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const renderItem = (item: SidebarNavItem, depth: number) => {
    const hasChildren = Boolean(item.items && item.items.length > 0)
    const isExpanded = Boolean(expandedMap[item.id])
    const isActive = Boolean(item.active || (activeId !== undefined && item.id === activeId))
    const subListId = `${baseId}-sub-${item.id}`
    const labelText = typeof item.label === 'string' ? item.label : 'submenu'

    const baseRowClasses = cn(
      'flex min-h-10 w-full items-center gap-2.5 rounded-am-md px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
      isActive
        ? 'bg-am-secondary text-am-secondary-fg'
        : 'text-am-foreground hover:bg-am-surface-muted',
      item.disabled && 'pointer-events-none opacity-50',
      isCollapsed && depth === 0 && 'justify-center px-2',
    )

    const content = (
      <>
        {item.icon ? <span className="inline-flex shrink-0">{item.icon}</span> : null}
        <span
          className={cn(
            'min-w-0 flex-1 truncate text-left',
            isCollapsed && depth === 0 && 'sr-only',
          )}
        >
          {item.label}
        </span>
        {!isCollapsed && item.badge ? <span className="shrink-0">{item.badge}</span> : null}
        {!isCollapsed && item.external ? (
          <ExternalLinkIcon aria-hidden="true" className="size-3.5 shrink-0 text-am-muted" />
        ) : null}
      </>
    )

    const renderLink = (extraClassName?: string) => {
      if (!item.href) return null
      if (item.disabled) {
        return (
          <span aria-disabled="true" className={cn(baseRowClasses, extraClassName)}>
            {content}
          </span>
        )
      }
      return (
        <a
          href={item.href}
          target={item.external ? '_blank' : undefined}
          rel={item.external ? 'noreferrer noopener' : undefined}
          aria-current={isActive ? 'page' : undefined}
          onClick={() => {
            item.onClick?.()
            onNavigate?.(item)
          }}
          className={cn(baseRowClasses, extraClassName)}
        >
          {content}
        </a>
      )
    }

    return (
      <li key={item.id} className="flex flex-col gap-1">
        {hasChildren ? (
          item.href ? (
            <div className="flex items-center gap-1">
              {renderLink('flex-1')}
              {!isCollapsed ? (
                <button
                  type="button"
                  disabled={item.disabled}
                  aria-expanded={isExpanded}
                  aria-controls={subListId}
                  aria-label={`Toggle ${labelText} submenu`}
                  onClick={() => toggleExpanded(item.id)}
                  className="inline-flex min-h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-am-md text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronDownIcon
                    aria-hidden="true"
                    className={cn('size-4 transition-transform', isExpanded && 'rotate-180')}
                  />
                </button>
              ) : null}
            </div>
          ) : (
            <button
              type="button"
              disabled={item.disabled}
              aria-expanded={isExpanded}
              aria-controls={subListId}
              onClick={() => {
                toggleExpanded(item.id)
                item.onClick?.()
              }}
              className={cn(baseRowClasses, 'cursor-pointer')}
            >
              {content}
              {!isCollapsed ? (
                <ChevronDownIcon
                  aria-hidden="true"
                  className={cn(
                    'size-4 shrink-0 text-am-muted transition-transform',
                    isExpanded && 'rotate-180',
                  )}
                />
              ) : null}
            </button>
          )
        ) : item.href ? (
          renderLink()
        ) : (
          <button
            type="button"
            disabled={item.disabled}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => {
              item.onClick?.()
              onNavigate?.(item)
            }}
            className={cn(baseRowClasses, 'cursor-pointer')}
          >
            {content}
          </button>
        )}

        {hasChildren && !isCollapsed && isExpanded && item.items ? (
          <ul
            id={subListId}
            className="m-0 flex list-none flex-col gap-1 border-l border-am-border py-1 pl-3"
          >
            {item.items.map((child) => renderItem(child, depth + 1))}
          </ul>
        ) : null}
      </li>
    )
  }

  return (
    <nav
      aria-label={label}
      data-collapsed={isCollapsed ? 'true' : 'false'}
      className={cn(
        'flex h-full shrink-0 flex-col border-r border-am-border bg-am-surface text-am-foreground transition-[width]',
        isCollapsed ? 'w-16' : 'w-full max-w-64',
        className,
      )}
    >
      {header || collapsible ? (
        <div
          className={cn(
            'flex items-center gap-2 border-b border-am-border p-3',
            isCollapsed ? 'justify-center' : 'justify-between',
          )}
        >
          {header && !isCollapsed ? <div className="min-w-0 flex-1">{header}</div> : null}
          {collapsible ? (
            <button
              type="button"
              aria-expanded={!isCollapsed}
              aria-label={isCollapsed ? expandLabel : collapseLabel}
              onClick={toggleSidebarCollapsed}
              className="inline-flex min-h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
            >
              <PanelLeftIcon aria-hidden="true" className="size-4" />
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-3">
        {resolvedSections.map((section) => {
          const sectionKey = `section:${section.id}`
          const isSectionExpanded = section.collapsible ? Boolean(expandedMap[sectionKey]) : true
          const sectionListId = `${baseId}-section-${section.id}`
          const headingId = `${baseId}-heading-${section.id}`

          return (
            <div key={section.id} className="flex flex-col gap-1.5">
              {section.label ? (
                section.collapsible && !isCollapsed ? (
                  <button
                    type="button"
                    aria-expanded={isSectionExpanded}
                    aria-controls={sectionListId}
                    onClick={() => toggleExpanded(sectionKey)}
                    className="flex min-h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-am-sm px-2 text-xs font-semibold tracking-wider text-am-muted uppercase transition-colors hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                  >
                    <span className="truncate">{section.label}</span>
                    <ChevronDownIcon
                      aria-hidden="true"
                      className={cn(
                        'size-3.5 shrink-0 transition-transform',
                        isSectionExpanded && 'rotate-180',
                      )}
                    />
                  </button>
                ) : (
                  <div
                    id={headingId}
                    className={cn(
                      'px-2 text-xs font-semibold tracking-wider text-am-muted uppercase',
                      isCollapsed && 'sr-only',
                    )}
                  >
                    {section.label}
                  </div>
                )
              ) : null}

              {isSectionExpanded ? (
                <ul
                  id={sectionListId}
                  aria-labelledby={section.label && !section.collapsible ? headingId : undefined}
                  className="m-0 flex list-none flex-col gap-1 p-0"
                >
                  {section.items.map((item) => renderItem(item, 0))}
                </ul>
              ) : null}
            </div>
          )
        })}
      </div>

      {footer && !isCollapsed ? (
        <div className="border-t border-am-border p-3">{footer}</div>
      ) : null}
    </nav>
  )
}
