import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { spacing, type ResponsiveValue } from '../../lib/responsive'

export interface SpacerProps extends HTMLAttributes<HTMLDivElement> {
  /** Spacing scale multiplier (uses Tailwind spacing tokens, supports responsive object). */
  size?: ResponsiveValue<number>
  /** Direction of the space. Ignored when `flex` is true. */
  axis?: 'vertical' | 'horizontal' | 'both'
  /** Expands to fill available flex space (`flex-1`). */
  flex?: boolean
}

/**
 * Structural spacing primitive for separating layout blocks without ad-hoc margins.
 */
export function Spacer({
  size = 4,
  axis = 'vertical',
  flex = false,
  className,
  ...props
}: SpacerProps) {
  if (flex) {
    return <div aria-hidden="true" className={cn('flex-1', className)} {...props} />
  }

  const sizeClasses =
    axis === 'horizontal'
      ? cn('shrink-0', spacing(size, 'w'))
      : axis === 'both'
        ? cn('shrink-0', spacing(size, 'w'), spacing(size, 'h'))
        : cn('w-full shrink-0', spacing(size, 'h'))

  return <div aria-hidden="true" className={cn(sizeClasses, className)} {...props} />
}
