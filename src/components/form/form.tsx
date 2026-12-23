import { cva, type VariantProps } from 'class-variance-authority'
import { forwardRef, type FormHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export const formVariants = cva('', {
  variants: {
    layout: {
      stack: 'flex flex-col',
      inline: 'flex flex-wrap items-end',
    },
    spacing: {
      none: 'gap-0',
      sm: 'gap-3',
      md: 'gap-4',
      lg: 'gap-6',
    },
    fullWidth: {
      true: 'w-full',
      false: 'w-auto',
    },
  },
  defaultVariants: {
    layout: 'stack',
    spacing: 'md',
    fullWidth: true,
  },
})

export interface FormProps
  extends FormHTMLAttributes<HTMLFormElement>, VariantProps<typeof formVariants> {}

/**
 * Semantic `<form>` wrapper with configurable layout direction, spacing, and width.
 * Replaces raw native `<form>` elements while preserving all standard form attributes and events.
 */
export const Form = forwardRef<HTMLFormElement, FormProps>(function Form(
  { layout = 'stack', spacing = 'md', fullWidth = true, className, children, ...props },
  ref,
) {
  return (
    <form
      ref={ref}
      className={cn(formVariants({ layout, spacing, fullWidth }), className)}
      {...props}
    >
      {children}
    </form>
  )
})
