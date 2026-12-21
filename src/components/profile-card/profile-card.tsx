import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes, ReactNode } from 'react'
import { useId } from 'react'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { Avatar } from '../avatar'
import { BotIcon, MapPinIcon, ShieldCheckIcon } from '../icon'

export type ProfileCardKind = 'user' | 'agent'
export type ProfileCardStatus = 'online' | 'busy' | 'away' | 'offline'

export interface ProfileCardMetric {
  /** Metric descriptor displayed in `<dt>`. */
  label: string
  /** Formatted metric value displayed in `<dd>`. */
  value: string | number
}

const profileCardVariants = cva(
  'flex flex-col gap-4 rounded-am-lg p-5 text-am-foreground transition-colors',
  {
    variants: {
      variant: {
        elevated: 'border border-am-border bg-am-surface shadow-am-sm',
        outlined: 'border border-am-border bg-am-surface',
        filled: 'border border-transparent bg-am-surface-muted',
      },
      orientation: {
        vertical: '',
        horizontal: 'sm:flex-row sm:items-start sm:justify-between',
      },
    },
    defaultVariants: {
      variant: 'elevated',
      orientation: 'vertical',
    },
  },
)

const statusDotColors: Record<ProfileCardStatus, string> = {
  online: 'bg-am-success',
  busy: 'bg-am-danger',
  away: 'bg-am-warning',
  offline: 'bg-am-muted',
}

const defaultStatusLabels: Record<ProfileCardStatus, string> = {
  online: 'Online',
  busy: 'Busy',
  away: 'Away',
  offline: 'Offline',
}

export interface ProfileCardProps
  extends Omit<HTMLAttributes<HTMLElement>, 'children'>, VariantProps<typeof profileCardVariants> {
  /** Full name of the user or AI agent. */
  name: string
  /** Job title, specialty, or agent role displayed below the name. */
  subtitle?: string
  /** Profile category ('user' for human profiles, 'agent' for AI assistants). */
  kind?: ProfileCardKind
  /** Optional status or capability pill (e.g. `'AI Assistant'`, `'Pro'`). */
  badge?: string
  /** Avatar image URL. */
  avatarSrc?: string
  /** Accessible alt text for the avatar (defaults to `name`). */
  avatarAlt?: string
  /** Fallback initials rendered when no avatar image is provided or loaded. */
  initials?: string
  /** Marks the profile as verified with a semantic badge icon. */
  verified?: boolean
  /** Accessible label for the verified icon. */
  verifiedLabel?: string
  /** Availability status indicator. */
  status?: ProfileCardStatus
  /** Custom human-readable label for the availability status. */
  statusLabel?: string
  /** Concise summary or bio describing capabilities or background. */
  bio?: string
  /** Optional location or workspace label. */
  location?: string
  /** Skill or capability tags rendered as a semantic list. */
  highlights?: readonly string[]
  /** Key summary metrics rendered in a semantic description list. */
  metrics?: readonly ProfileCardMetric[]
  /** Action controls (buttons or links) rendered cleanly without nested interactive wrappers. */
  actions?: ReactNode
  /** Semantic heading level for the profile name. */
  headingLevel?: 'h2' | 'h3' | 'h4'
}

/**
 * Accessible user and AI agent profile summary card with zero-CLS avatar sizing,
 * semantic metrics, capability highlights, and non-nested interactive actions.
 */
export function ProfileCard({
  name,
  subtitle,
  kind = 'user',
  badge,
  avatarSrc,
  avatarAlt,
  initials,
  verified = false,
  verifiedLabel = 'Verified profile',
  status,
  statusLabel,
  bio,
  location,
  highlights,
  metrics,
  actions,
  headingLevel = 'h3',
  variant = 'elevated',
  orientation = 'vertical',
  className,
  ...props
}: ProfileCardProps) {
  const headingId = useId()
  const Heading = headingLevel
  const resolvedBadge = badge ?? (kind === 'agent' ? 'AI Agent' : undefined)
  const resolvedStatusLabel = status ? (statusLabel ?? defaultStatusLabels[status]) : undefined

  return (
    <article
      aria-labelledby={headingId}
      className={cn(profileCardVariants({ variant, orientation }), className)}
      {...props}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-3.5">
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <Avatar
              src={avatarSrc}
              alt={avatarAlt ?? name}
              initials={initials}
              size="lg"
              className="shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <Heading
                  id={headingId}
                  className="m-0 truncate text-base leading-snug font-semibold text-am-foreground"
                >
                  {name}
                </Heading>
                {verified ? (
                  <span className="inline-flex items-center text-am-primary">
                    <ShieldCheckIcon aria-hidden="true" className="size-4 shrink-0" />
                    <VisuallyHidden>{verifiedLabel}</VisuallyHidden>
                  </span>
                ) : null}
                {resolvedBadge ? (
                  <span className="inline-flex items-center gap-1 rounded-am-full bg-am-secondary px-2 py-0.5 text-xs font-semibold text-am-secondary-fg">
                    {kind === 'agent' ? (
                      <BotIcon aria-hidden="true" className="size-3.5 shrink-0" />
                    ) : null}
                    <span>{resolvedBadge}</span>
                  </span>
                ) : null}
              </div>

              {subtitle ? (
                <p className="m-0 mt-0.5 truncate text-sm text-am-muted">{subtitle}</p>
              ) : null}

              {location || (status && resolvedStatusLabel) ? (
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-am-muted">
                  {status && resolvedStatusLabel ? (
                    <span className="inline-flex items-center gap-1.5 font-medium text-am-foreground">
                      <span
                        aria-hidden="true"
                        className={cn('size-2 shrink-0 rounded-am-full', statusDotColors[status])}
                      />
                      <span>{resolvedStatusLabel}</span>
                    </span>
                  ) : null}
                  {location ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPinIcon aria-hidden="true" className="size-3.5 shrink-0" />
                      <span>{location}</span>
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {bio ? <p className="m-0 text-sm leading-relaxed text-am-foreground/90">{bio}</p> : null}

        {highlights && highlights.length > 0 ? (
          <ul
            aria-label={kind === 'agent' ? 'Agent capabilities' : 'Highlights'}
            className="m-0 flex list-none flex-wrap gap-1.5 p-0"
          >
            {highlights.map((item) => (
              <li
                key={item}
                className="inline-flex items-center rounded-am-full border border-am-border bg-am-surface-muted px-2.5 py-0.5 text-xs font-medium text-am-foreground"
              >
                {item}
              </li>
            ))}
          </ul>
        ) : null}

        {metrics && metrics.length > 0 ? (
          <dl className="m-0 grid grid-cols-2 gap-3 border-t border-am-border pt-3 sm:grid-cols-3">
            {metrics.map((metric) => (
              <div key={metric.label} className="flex flex-col gap-0.5">
                <dt className="text-xs text-am-muted">{metric.label}</dt>
                <dd className="m-0 text-sm font-semibold text-am-foreground tabular-nums">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      {actions ? (
        <footer
          className={cn(
            'flex flex-wrap items-center gap-2',
            orientation === 'vertical'
              ? 'border-t border-am-border pt-3'
              : 'shrink-0 sm:flex-col sm:items-end sm:justify-center',
          )}
        >
          {actions}
        </footer>
      ) : null}
    </article>
  )
}
