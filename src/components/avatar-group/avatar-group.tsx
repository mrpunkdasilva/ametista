import { Avatar } from '../avatar'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

export interface AvatarGroupItem {
  /** Optional unique key for list rendering. */
  id?: string
  /** Optional image URL for the avatar. */
  src?: string
  /** Accessible name describing the person represented by the avatar. */
  alt: string
  /** Optional fallback initials when no image is available or loading fails. */
  initials?: string
}

export interface AvatarGroupProps {
  /** List of user avatars to display in the stack. */
  items: readonly AvatarGroupItem[]
  /** Maximum number of avatars shown before collapsing into an overflow indicator. */
  max?: number
  /** Visual size shared across all avatars and the overflow badge. */
  size?: 'sm' | 'md' | 'lg'
  /** Accessible label for the avatar group list. */
  label?: string
  /** Formatter for the accessible overflow description. */
  overflowLabel?: (overflowCount: number) => string
  /** Optional click handler that turns the overflow badge into an interactive button. */
  onOverflowClick?: () => void
  className?: string
}

const overlapSizes = {
  sm: '-space-x-2',
  md: '-space-x-2.5',
  lg: '-space-x-3.5',
} as const

const overflowSizes = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-base',
} as const

function defaultOverflowLabel(count: number): string {
  return `${count} more ${count === 1 ? 'user' : 'users'}`
}

/**
 * Stacked user avatar group with configurable overflow count and zero-CLS sizing.
 */
export function AvatarGroup({
  items,
  max = 4,
  size = 'md',
  label = 'Users',
  overflowLabel = defaultOverflowLabel,
  onOverflowClick,
  className,
}: AvatarGroupProps) {
  if (items.length === 0) return null

  const clampedMax = Math.max(0, Math.floor(max))
  const visibleItems = items.slice(0, clampedMax)
  const overflowCount = items.length - visibleItems.length
  const resolvedOverflowLabel = overflowCount > 0 ? overflowLabel(overflowCount) : ''

  return (
    <ul
      aria-label={label}
      className={cn('m-0 inline-flex list-none items-center p-0', overlapSizes[size], className)}
    >
      {visibleItems.map((item, index) => (
        <li key={item.id ?? `${item.alt}-${index}`} className="relative inline-flex shrink-0">
          <Avatar
            src={item.src}
            alt={item.alt}
            initials={item.initials}
            size={size}
            className="ring-2 ring-am-surface"
          />
        </li>
      ))}

      {overflowCount > 0 ? (
        <li className="relative inline-flex shrink-0">
          {onOverflowClick ? (
            <button
              type="button"
              onClick={onOverflowClick}
              aria-label={resolvedOverflowLabel}
              className={cn(
                'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-am-full border border-am-border bg-am-surface-muted font-semibold text-am-foreground ring-2 ring-am-surface transition-colors hover:bg-am-secondary hover:text-am-secondary-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus',
                overflowSizes[size],
              )}
            >
              +{overflowCount}
            </button>
          ) : (
            <span
              className={cn(
                'inline-flex shrink-0 items-center justify-center rounded-am-full border border-am-border bg-am-surface-muted font-semibold text-am-foreground ring-2 ring-am-surface',
                overflowSizes[size],
              )}
            >
              <span aria-hidden="true">+{overflowCount}</span>
              <VisuallyHidden>{resolvedOverflowLabel}</VisuallyHidden>
            </span>
          )}
        </li>
      ) : null}
    </ul>
  )
}
