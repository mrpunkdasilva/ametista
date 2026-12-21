import { cva, type VariantProps } from 'class-variance-authority'
import { LoaderIcon } from '../icon'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { usePressMotion } from '../motion/interactions'

export const buttonVariants = cva(
  'inline-flex min-h-[var(--am-control-height)] items-center justify-center gap-2 rounded-am-md font-semibold transition-[background-color,border-color,color,box-shadow,transform] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-55',
  {
    variants: {
      variant: {
        primary:
          'bg-am-primary text-am-primary-fg hover:bg-am-primary-hover active:bg-am-primary-active',
        secondary:
          'border border-am-border bg-am-secondary text-am-secondary-fg hover:bg-am-secondary-hover',
        tertiary:
          'border border-am-border bg-transparent text-am-foreground hover:bg-am-surface-muted',
        danger: 'bg-am-danger text-white hover:bg-am-danger-hover',
        link: 'underline underline-offset-4 text-am-primary hover:text-am-primary-hover',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
      },
      fullWidth: {
        true: 'w-full',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      fullWidth: false,
    },
  },
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  loading?: boolean
  startIcon?: ReactNode
  endIcon?: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth,
  loading = false,
  startIcon,
  endIcon,
  disabled,
  className,
  children,
  type = 'button',
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  ...props
}: ButtonProps) {
  const { ref, pressProps } = usePressMotion<HTMLButtonElement>(Boolean(disabled || loading))

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onPointerDown={(event) => {
        pressProps.onPointerDown()
        onPointerDown?.(event)
      }}
      onPointerUp={(event) => {
        pressProps.onPointerUp()
        onPointerUp?.(event)
      }}
      onPointerLeave={(event) => {
        pressProps.onPointerLeave()
        onPointerLeave?.(event)
      }}
      onPointerCancel={(event) => {
        pressProps.onPointerCancel()
        onPointerCancel?.(event)
      }}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      {...props}
    >
      {loading ? (
        <LoaderIcon aria-hidden="true" className="size-4 motion-safe:animate-spin" />
      ) : (
        startIcon
      )}
      {children}
      {!loading ? endIcon : null}
    </button>
  )
}
