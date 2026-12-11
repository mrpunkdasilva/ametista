import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  label?: string
  orientation?: 'horizontal' | 'vertical'
}

export function Divider({ label, orientation = 'horizontal', className, ...props }: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={cn('h-full w-px bg-am-border', className)}
        {...props}
      />
    )
  }

  if (label) {
    return (
      <div
        role="separator"
        className={cn('flex items-center gap-3 text-xs text-am-muted', className)}
        {...props}
      >
        <span className="h-px flex-1 bg-am-border" />
        <span>{label}</span>
        <span className="h-px flex-1 bg-am-border" />
      </div>
    )
  }

  return <hr className={cn('w-full border-0 border-t border-am-border', className)} {...props} />
}
