import { cn } from '../../lib/cn'

export interface ProgressProps {
  value: number
  label: string
  max?: number
  showValue?: boolean
  className?: string
}

export function Progress({ value, label, max = 100, showValue = false, className }: ProgressProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div className={cn('flex w-full flex-col gap-1.5', className)}>
      <div className="flex items-center justify-between gap-2 text-xs text-am-muted">
        <span>{label}</span>
        {showValue ? <span>{Math.round(percentage)}%</span> : null}
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        className="h-2 w-full overflow-hidden rounded-am-full bg-am-surface-muted"
      >
        <div
          className="h-full rounded-am-full bg-am-primary transition-[width]"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
