import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { LoaderIcon } from '../icon'
import { usePressMotion } from '../motion/interactions'

export const floatingActionButtonVariants = cva(
  'relative inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-am-full font-semibold shadow-am-md transition-[background-color,border-color,color,box-shadow,transform] active:scale-[0.97] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:pointer-events-none disabled:opacity-55',
  {
    variants: {
      variant: {
        primary:
          'bg-am-primary text-am-primary-fg hover:bg-am-primary-hover active:bg-am-primary-active',
        secondary:
          'border border-am-border bg-am-secondary text-am-secondary-fg hover:bg-am-secondary-hover',
        surface:
          'border border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted',
      },
      size: {
        md: '',
        lg: '',
      },
      extended: {
        false: '',
        true: '',
      },
    },
    compoundVariants: [
      { size: 'md', extended: false, class: 'size-14 p-0' },
      { size: 'lg', extended: false, class: 'size-16 p-0' },
      { size: 'md', extended: true, class: 'h-12 px-5 text-sm' },
      { size: 'lg', extended: true, class: 'h-14 px-6 text-base' },
    ],
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      extended: false,
    },
  },
)

export type FloatingActionButtonVariant = NonNullable<
  VariantProps<typeof floatingActionButtonVariants>['variant']
>
export type FloatingActionButtonSize = NonNullable<
  VariantProps<typeof floatingActionButtonVariants>['size']
>
export type FloatingActionButtonPosition =
  'bottom-right' | 'bottom-left' | 'bottom-center' | 'static'

const positionClasses: Record<FloatingActionButtonPosition, string> = {
  'bottom-right': 'bottom-6 right-6',
  'bottom-left': 'bottom-6 left-6',
  'bottom-center': 'bottom-6 left-1/2 -translate-x-1/2',
  static: '',
}

/**
 * Props for the FloatingActionButton component.
 */
export interface FloatingActionButtonProps
  extends
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>,
    VariantProps<typeof floatingActionButtonVariants> {
  /** Accessible name for the button; also rendered as visible text when `extended` is true. */
  label: string
  /** Primary icon rendered inside the floating action button. */
  icon: ReactNode
  /** Expands the button into a pill containing both the icon and visible `label`. */
  extended?: boolean
  /** Viewport corner placement when `fixed` is true. */
  position?: FloatingActionButtonPosition
  /** Applies `fixed` viewport positioning with high z-index (ignored when `position="static"`). */
  fixed?: boolean
  /** Optional compact counter badge displayed on the button corner. */
  badge?: string | number
  /** Displays a loading spinner and sets `aria-busy="true"`. */
  loading?: boolean
}

/**
 * Accessible primary floating action button (FAB) with WCAG 2.2 AA target sizing,
 * extended label mode, reduced-motion-aware press feedback, and safe viewport anchoring.
 */
export function FloatingActionButton({
  label,
  icon,
  variant = 'primary',
  size = 'md',
  extended = false,
  position = 'bottom-right',
  fixed = true,
  badge,
  loading = false,
  disabled,
  type = 'button',
  className,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  ...props
}: FloatingActionButtonProps) {
  const isDisabled = Boolean(disabled || loading)
  const { ref, pressProps } = usePressMotion<HTMLButtonElement>(isDisabled)
  const isFixed = fixed && position !== 'static'
  const accessibleLabel = badge !== undefined ? `${label} (${badge})` : label

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-label={accessibleLabel}
      aria-busy={loading || undefined}
      title={!extended ? accessibleLabel : undefined}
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
      className={cn(
        floatingActionButtonVariants({ variant, size, extended }),
        isFixed && cn('fixed z-40', positionClasses[position]),
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
        {loading ? <LoaderIcon className="size-5 motion-safe:animate-spin" /> : icon}
      </span>

      {extended ? <span className="whitespace-nowrap">{label}</span> : null}

      {badge !== undefined ? (
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex min-w-5 items-center justify-center rounded-am-full border border-am-surface bg-am-danger px-1.5 py-0.5 text-[11px] leading-none font-bold text-white tabular-nums',
            !extended && 'absolute -top-1 -right-1',
          )}
        >
          {badge}
        </span>
      ) : null}
    </button>
  )
}
