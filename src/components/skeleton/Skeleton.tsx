import { cn } from '../../lib/cn'

export interface SkeletonProps {
  width?: number | string
  height?: number | string
  circle?: boolean
  className?: string
}

export function Skeleton({
  width = '100%',
  height = 16,
  circle = false,
  className,
}: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'block animate-pulse bg-am-surface-muted',
        circle ? 'rounded-am-full' : 'rounded-am-sm',
        className,
      )}
      style={{ width, height }}
    />
  )
}
