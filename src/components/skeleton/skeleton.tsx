import { cn } from '../../lib/cn'

export interface SkeletonProps {
  width?: number | string
  height?: number | string
  circle?: boolean
  variant?: 'text' | 'rect' | 'circle'
  lines?: number
  className?: string
}

export function Skeleton({
  width = '100%',
  height = 16,
  circle = false,
  variant = 'rect',
  lines = 1,
  className,
}: SkeletonProps) {
  const isCircle = circle || variant === 'circle'
  const radiusClass = isCircle
    ? 'rounded-am-full'
    : variant === 'text'
      ? 'rounded-am-sm'
      : 'rounded-am-md'

  if (lines > 1) {
    return (
      <span aria-hidden="true" className={cn('flex flex-col gap-2', className)} style={{ width }}>
        {Array.from({ length: lines }, (_, index) => (
          <span
            key={index}
            className={cn('block motion-safe:animate-pulse bg-am-border/60', radiusClass)}
            style={{
              width: index === lines - 1 ? '70%' : '100%',
              height,
            }}
          />
        ))}
      </span>
    )
  }

  return (
    <span
      aria-hidden="true"
      className={cn('block motion-safe:animate-pulse bg-am-border/60', radiusClass, className)}
      style={{ width, height }}
    />
  )
}
