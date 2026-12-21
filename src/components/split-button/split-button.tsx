import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { ChevronDownIcon, LoaderIcon } from '../icon'

const splitButtonPartVariants = cva(
  'inline-flex min-h-[var(--am-control-height)] cursor-pointer items-center justify-center font-semibold transition-[background-color,border-color,color,box-shadow] disabled:pointer-events-none disabled:opacity-55',
  {
    variants: {
      variant: {
        primary:
          'bg-am-primary text-am-primary-fg hover:bg-am-primary-hover active:bg-am-primary-active',
        secondary:
          'border border-am-border bg-am-secondary text-am-secondary-fg hover:bg-am-secondary-hover',
        tertiary:
          'border border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted',
        danger: 'bg-am-danger text-white hover:bg-am-danger-hover',
      },
      size: {
        sm: 'min-h-8 h-8 text-xs',
        md: 'h-10 text-sm',
        lg: 'h-12 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

const primaryPaddingBySize = {
  sm: 'gap-1.5 px-3',
  md: 'gap-2 px-4',
  lg: 'gap-2.5 px-5',
} as const

const triggerWidthBySize = {
  sm: 'w-8 min-w-8',
  md: 'w-10 min-w-10',
  lg: 'w-12 min-w-12',
} as const

const triggerDividerByVariant = {
  primary: 'border-l border-am-primary-fg/25',
  secondary: '-ml-px',
  tertiary: '-ml-px',
  danger: 'border-l border-white/25',
} as const

export interface SplitButtonItem {
  /** Unique identifier for the menu action. */
  id: string
  /** Visible action label inside the dropdown menu. */
  label: ReactNode
  /** Callback invoked when the menu item is selected. */
  onSelect: () => void
  /** Optional leading icon rendered next to the item label. */
  icon?: ReactNode
  /** Highlights destructive actions with danger styling. */
  danger?: boolean
  /** Disables the individual menu item. */
  disabled?: boolean
  /** Renders a visual separator immediately above this item. */
  separatorBefore?: boolean
}

export interface SplitButtonProps extends VariantProps<typeof splitButtonPartVariants> {
  /** Label for the primary action button. */
  label: ReactNode
  /** Handler executed when the primary action button is clicked. */
  onClick: () => void
  /** Secondary actions displayed in the paired dropdown menu. */
  items: readonly SplitButtonItem[]
  /** Optional leading icon on the primary button. */
  icon?: ReactNode
  /** Shows a loading spinner on the primary button and disables actions. */
  loading?: boolean
  /** Disables both the primary button and the dropdown menu trigger. */
  disabled?: boolean
  /** Disables only the dropdown menu trigger. */
  menuDisabled?: boolean
  /** Accessible label for the dropdown trigger button. Defaults to `'More options'`. */
  menuLabel?: string
  /** Accessible label for the button group container. */
  groupLabel?: string
  /** Horizontal alignment of the dropdown popup relative to the trigger. Defaults to `'end'`. */
  align?: 'start' | 'center' | 'end'
  /** Preferred side for the dropdown popup. Defaults to `'bottom'`. */
  side?: 'top' | 'bottom'
  /** Optional extra classes for the outer group container. */
  className?: string
  /** Optional extra classes for the dropdown popup. */
  menuClassName?: string
}

/**
 * Primary action button paired with a secondary Base UI dropdown menu trigger.
 */
export function SplitButton({
  label,
  onClick,
  items,
  icon,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  menuDisabled = false,
  menuLabel,
  groupLabel,
  align = 'end',
  side = 'bottom',
  className,
  menuClassName,
}: SplitButtonProps) {
  const resolvedVariant = variant ?? 'primary'
  const resolvedSize = size ?? 'md'
  const isActionDisabled = disabled || loading
  const isMenuDisabled = disabled || loading || menuDisabled
  const resolvedMenuLabel =
    menuLabel ?? (typeof label === 'string' ? `More ${label} options` : 'More options')
  const resolvedGroupLabel =
    groupLabel ?? (typeof label === 'string' ? `${label} actions` : 'Action menu')

  return (
    <div
      role="group"
      aria-label={resolvedGroupLabel}
      className={cn('inline-flex items-stretch', className)}
    >
      <button
        type="button"
        disabled={isActionDisabled}
        aria-busy={loading || undefined}
        onClick={onClick}
        className={cn(
          splitButtonPartVariants({ variant: resolvedVariant, size: resolvedSize }),
          primaryPaddingBySize[resolvedSize],
          'rounded-l-am-md rounded-r-none',
        )}
      >
        {loading ? (
          <LoaderIcon aria-hidden="true" className="size-4 shrink-0 motion-safe:animate-spin" />
        ) : (
          icon
        )}
        <span>{label}</span>
      </button>

      <MenuPrimitive.Root>
        <MenuPrimitive.Trigger
          type="button"
          disabled={isMenuDisabled}
          aria-label={resolvedMenuLabel}
          className={cn(
            splitButtonPartVariants({ variant: resolvedVariant, size: resolvedSize }),
            triggerWidthBySize[resolvedSize],
            triggerDividerByVariant[resolvedVariant],
            'rounded-l-none rounded-r-am-md',
          )}
        >
          <ChevronDownIcon aria-hidden="true" className="size-4 shrink-0" />
        </MenuPrimitive.Trigger>

        <MenuPrimitive.Portal>
          <MenuPrimitive.Positioner align={align} side={side} sideOffset={6} className="z-50">
            <MenuPrimitive.Popup
              className={cn(
                'min-w-48 origin-[var(--transform-origin)] rounded-am-md border border-am-border bg-am-surface p-1 text-sm text-am-foreground shadow-am-md transition-[opacity,transform]',
                'data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
                menuClassName,
              )}
            >
              {items.map((item) => (
                <div key={item.id}>
                  {item.separatorBefore ? (
                    <MenuPrimitive.Separator className="my-1 h-px bg-am-border" />
                  ) : null}
                  <MenuPrimitive.Item
                    disabled={item.disabled}
                    onClick={item.onSelect}
                    className={cn(
                      'flex min-h-9 cursor-pointer items-center gap-2 rounded-am-sm px-2.5 py-1.5 outline-none transition-colors',
                      'data-[highlighted]:bg-am-surface-muted data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
                      item.danger && 'text-am-danger data-[highlighted]:bg-am-danger-surface',
                    )}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </MenuPrimitive.Item>
                </div>
              ))}
            </MenuPrimitive.Popup>
          </MenuPrimitive.Positioner>
        </MenuPrimitive.Portal>
      </MenuPrimitive.Root>
    </div>
  )
}
