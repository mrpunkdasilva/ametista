import { cva, type VariantProps } from 'class-variance-authority'
import { ExternalLinkIcon } from '../icon'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

export const linkVariants = cva(
  'group inline-flex items-center gap-1.5 font-medium transition-[color,opacity,transform] rounded-am-sm active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
  {
    variants: {
      variant: {
        primary: 'text-am-primary hover:text-am-primary-hover active:text-am-primary-active',
        subtle: 'text-am-muted hover:text-am-foreground',
        danger: 'text-am-danger hover:text-am-danger-hover',
        inherit: 'text-current hover:opacity-80',
      },
      underline: {
        always: 'underline underline-offset-4',
        hover: 'no-underline hover:underline underline-offset-4',
        none: 'no-underline',
      },
      size: {
        sm: 'text-xs',
        md: 'text-sm',
        lg: 'text-base',
        inherit: 'text-[length:inherit]',
      },
    },
    defaultVariants: {
      variant: 'primary',
      underline: 'always',
      size: 'inherit',
    },
  },
)

export interface LinkProps
  extends
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'>,
    VariantProps<typeof linkVariants> {
  href: string
  children: ReactNode
  /** Opens in a new tab with `rel="noreferrer noopener"` and renders an external icon unless `showExternalIcon` is false. */
  external?: boolean
  showExternalIcon?: boolean
  disabled?: boolean
  startIcon?: ReactNode
  endIcon?: ReactNode
}

/**
 * Accessible inline navigation link for the Ametista design system.
 */
export function Link({
  variant = 'primary',
  underline = 'always',
  size = 'inherit',
  href,
  external = false,
  showExternalIcon = true,
  disabled = false,
  target,
  rel,
  startIcon,
  endIcon,
  className,
  children,
  onClick,
  ...props
}: LinkProps) {
  const isExternal = external || target === '_blank'
  const resolvedTarget = isExternal ? '_blank' : target
  const resolvedRel = isExternal ? (rel ?? 'noreferrer noopener') : rel

  return (
    <a
      href={disabled ? undefined : href}
      target={disabled ? undefined : resolvedTarget}
      rel={disabled ? undefined : resolvedRel}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : props.tabIndex}
      onClick={disabled ? (event) => event.preventDefault() : onClick}
      className={cn(
        linkVariants({ variant, underline, size }),
        disabled && 'pointer-events-none opacity-55',
        className,
      )}
      {...props}
    >
      {startIcon}
      {children}
      {endIcon ? (
        <span className="inline-flex transition-transform duration-200 group-hover:translate-x-0.5">
          {endIcon}
        </span>
      ) : null}
      {isExternal && showExternalIcon ? (
        <ExternalLinkIcon
          aria-hidden="true"
          className="size-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      ) : null}
    </a>
  )
}
