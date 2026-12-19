import { AlertCircleIcon, AlertTriangleIcon, CheckCircleIcon, InfoIcon } from '../icon'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

const tones = {
  info: {
    wrapper: 'border-am-border bg-am-surface-muted text-am-foreground',
    Icon: InfoIcon,
  },
  success: {
    wrapper: 'border-am-success bg-am-success-surface text-am-success',
    Icon: CheckCircleIcon,
  },
  warning: {
    wrapper: 'border-am-warning bg-am-warning-surface text-am-warning',
    Icon: AlertTriangleIcon,
  },
  danger: {
    wrapper: 'border-am-danger bg-am-danger-surface text-am-danger',
    Icon: AlertCircleIcon,
  },
} as const

export interface AlertProps {
  title: string
  children?: ReactNode
  tone?: keyof typeof tones
  className?: string
}

export function Alert({ title, children, tone = 'info', className }: AlertProps) {
  const { wrapper, Icon } = tones[tone]

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn(
        'flex w-full items-start gap-3 rounded-am-md border p-3 text-sm sm:p-4',
        wrapper,
        className,
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <div className="flex flex-col gap-1">
        <p className="font-semibold">{title}</p>
        {children ? <div className="text-am-muted">{children}</div> : null}
      </div>
    </div>
  )
}
