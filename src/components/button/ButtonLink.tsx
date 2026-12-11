import type { VariantProps } from 'class-variance-authority'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { buttonVariants } from './Button'

export interface ButtonLinkProps
  extends
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'>,
    VariantProps<typeof buttonVariants> {
  href: string
  children: ReactNode
  startIcon?: ReactNode
  endIcon?: ReactNode
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  fullWidth,
  href,
  target,
  rel,
  className,
  children,
  startIcon,
  endIcon,
  ...props
}: ButtonLinkProps) {
  return (
    <a
      href={href}
      target={target}
      rel={target === '_blank' ? (rel ?? 'noreferrer noopener') : rel}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      {...props}
    >
      {startIcon}
      {children}
      {endIcon}
    </a>
  )
}
