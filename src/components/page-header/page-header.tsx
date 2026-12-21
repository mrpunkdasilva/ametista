import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Heading, type HeadingLevel } from '../../primitives'
import { ArrowLeftIcon, ChevronRightIcon } from '../icon'

export interface PageHeaderBreadcrumb {
  /** Visible breadcrumb label. */
  label: string
  /** Optional navigation URL. Omit for the current page item. */
  href?: string
  /** Optional click handler when navigation is handled in-app. */
  onClick?: () => void
  /** Marks this breadcrumb as the current page (`aria-current="page"`). */
  current?: boolean
}

export interface PageHeaderProps {
  /** Primary page title. */
  title: ReactNode
  /** Semantic heading level (`h1` by default). */
  headingLevel?: HeadingLevel
  /** Optional short eyebrow label above the title. */
  eyebrow?: string
  /** Supporting subtitle or summary below the title. */
  description?: ReactNode
  /** Optional badge or status indicator displayed alongside the title. */
  badge?: ReactNode
  /** Optional metadata row rendered below the description (e.g. last updated, owner). */
  meta?: ReactNode
  /** Ordered breadcrumb trail rendered above the title row. */
  breadcrumbs?: readonly PageHeaderBreadcrumb[]
  /** Accessible label for the breadcrumb `<nav>` landmark. */
  breadcrumbsLabel?: string
  /** Optional back-navigation URL rendered when `onBack` is not used. */
  backHref?: string
  /** Optional back-navigation click handler. */
  onBack?: () => void
  /** Visible and accessible label for the back button or link. */
  backLabel?: string
  /** Primary and secondary actions aligned to the trailing side of the header. */
  actions?: ReactNode
  /** Optional footer slot below the main header content (e.g. tabs or filter bar). */
  footer?: ReactNode
  /** Adds a bottom divider border below the header. */
  bordered?: boolean
  className?: string
}

/**
 * Structured page header with semantic `<nav aria-label>` breadcrumbs,
 * optional back navigation, heading hierarchy, metadata, and responsive actions.
 */
export function PageHeader({
  title,
  headingLevel = 1,
  eyebrow,
  description,
  badge,
  meta,
  breadcrumbs,
  breadcrumbsLabel = 'Navegação estrutural',
  backHref,
  onBack,
  backLabel = 'Voltar',
  actions,
  footer,
  bordered = true,
  className,
}: PageHeaderProps) {
  const hasBackControl = Boolean(backHref || onBack)

  return (
    <header
      className={cn(
        'flex flex-col gap-4 bg-am-background pb-5',
        bordered && 'border-b border-am-border',
        className,
      )}
    >
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <nav aria-label={breadcrumbsLabel}>
          <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0 text-xs text-am-muted">
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1
              const isCurrent = crumb.current ?? (isLast && !crumb.href && !crumb.onClick)

              return (
                <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                  {index > 0 ? (
                    <ChevronRightIcon aria-hidden="true" className="size-3.5 shrink-0 opacity-70" />
                  ) : null}

                  {crumb.href && !isCurrent ? (
                    <a
                      href={crumb.href}
                      className="inline-flex min-h-6 items-center rounded-am-sm px-1 font-medium text-am-muted transition-colors hover:text-am-foreground"
                    >
                      {crumb.label}
                    </a>
                  ) : crumb.onClick && !isCurrent ? (
                    <button
                      type="button"
                      onClick={crumb.onClick}
                      className="inline-flex min-h-6 cursor-pointer items-center rounded-am-sm px-1 font-medium text-am-muted transition-colors hover:text-am-foreground"
                    >
                      {crumb.label}
                    </button>
                  ) : (
                    <span
                      aria-current={isCurrent ? 'page' : undefined}
                      className={cn(
                        'inline-flex min-h-6 items-center px-1',
                        isCurrent ? 'font-semibold text-am-foreground' : 'font-medium',
                      )}
                    >
                      {crumb.label}
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </nav>
      ) : null}

      {hasBackControl ? (
        <div>
          {backHref ? (
            <a
              href={backHref}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-am-sm text-xs font-semibold text-am-muted transition-colors hover:text-am-foreground"
            >
              <ArrowLeftIcon aria-hidden="true" className="size-3.5 shrink-0" />
              <span>{backLabel}</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-am-sm text-xs font-semibold text-am-muted transition-colors hover:text-am-foreground"
            >
              <ArrowLeftIcon aria-hidden="true" className="size-3.5 shrink-0" />
              <span>{backLabel}</span>
            </button>
          )}
        </div>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {eyebrow ? (
            <span className="text-xs font-semibold tracking-wider text-am-muted uppercase">
              {eyebrow}
            </span>
          ) : null}

          <div className="flex flex-wrap items-center gap-2.5">
            <Heading level={headingLevel} variant="title-2" className="min-w-0 break-words">
              {title}
            </Heading>
            {badge}
          </div>

          {description ? <p className="max-w-2xl text-sm text-am-muted">{description}</p> : null}

          {meta ? (
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-am-muted">
              {meta}
            </div>
          ) : null}
        </div>

        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">{actions}</div>
        ) : null}
      </div>

      {footer ? <div className="pt-1">{footer}</div> : null}
    </header>
  )
}
