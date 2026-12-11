import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { buttonVariants } from '../button/Button'

export interface IconButtonProps {
  label: string
  icon: ReactNode
  variant?: 'primary' | 'secondary' | 'tertiary' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  className?: string
  onClick?: () => void
  type?: 'button' | 'submit' | 'reset'
}

const iconSizes = {
  sm: 'size-8 p-0',
  md: 'size-10 p-0',
  lg: 'size-12 p-0',
} as const

export function IconButton({
  label,
  icon,
  variant = 'tertiary',
  size = 'md',
  disabled,
  className,
  onClick,
  type = 'button',
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(buttonVariants({ variant }), iconSizes[size], 'shrink-0', className)}
    >
      {icon}
    </button>
  )
}
