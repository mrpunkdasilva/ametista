import { forwardRef, type TimeHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export type TimeProps = TimeHTMLAttributes<HTMLTimeElement>

/** Semantic `<time>` primitive for machine-readable dates and timestamps. */
export const Time = forwardRef<HTMLTimeElement, TimeProps>(function Time(
  { className, children, ...props },
  ref,
) {
  return (
    <time ref={ref} className={cn(className)} {...props}>
      {children}
    </time>
  )
})
