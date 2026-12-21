import { Select as SelectPrimitive } from '@base-ui/react/select'
import { cva, type VariantProps } from 'class-variance-authority'
import { useId, useState } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { ArrowDownIcon, ArrowUpIcon, CheckIcon, ChevronDownIcon } from '../icon'

export type SortDirection = 'asc' | 'desc'

export interface SortOption {
  /** Field key emitted when selected. */
  value: string
  /** Human-readable field label. */
  label: string
  /** Prevents selecting this sort field. */
  disabled?: boolean
}

export interface SortValue {
  /** Selected sort field key. */
  field: string
  /** Sort direction. */
  direction: SortDirection
}

const sortControlSurfaceVariants = cva(
  'inline-flex items-center justify-between gap-2 rounded-am-md border border-am-border bg-am-surface text-am-foreground shadow-am-sm transition-colors hover:border-am-muted disabled:cursor-not-allowed disabled:bg-am-surface-muted/60 disabled:opacity-60 data-[disabled]:cursor-not-allowed data-[disabled]:bg-am-surface-muted/60 data-[disabled]:opacity-60',
  {
    variants: {
      size: {
        sm: 'min-h-8 px-2.5 py-1 text-xs',
        md: 'min-h-[var(--am-control-height)] px-3.5 py-2 text-sm',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

export interface SortControlProps extends VariantProps<typeof sortControlSurfaceVariants> {
  /** Available sortable fields. */
  options: readonly SortOption[]
  /** Controlled sort field and direction. */
  value?: SortValue
  /** Initial uncontrolled sort state. Defaults to the first option ascending. */
  defaultValue?: SortValue
  /** Callback fired when either field or direction changes. */
  onValueChange?: (value: SortValue) => void
  /** Group label displayed before the controls. Defaults to `'Sort by'`. */
  label?: string
  /** Visually hides the group label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Accessible name for the field selector trigger. Defaults to `'Sort field'`. */
  fieldLabel?: string
  /** Visible label when direction is `'asc'`. Defaults to `'Ascending'`. */
  ascLabel?: string
  /** Visible label when direction is `'desc'`. Defaults to `'Descending'`. */
  descLabel?: string
  /** Disables both the field selector and direction toggle. */
  disabled?: boolean
  className?: string
}

/**
 * Accessible sort field and direction selector for tables, lists, and search results.
 */
export function SortControl({
  options,
  value,
  defaultValue,
  onValueChange,
  label = 'Sort by',
  hideLabel = false,
  fieldLabel = 'Sort field',
  ascLabel = 'Ascending',
  descLabel = 'Descending',
  size = 'md',
  disabled = false,
  className,
}: SortControlProps) {
  const labelId = useId()
  const [hasInteracted, setHasInteracted] = useState(false)

  const fallbackDefault: SortValue = {
    field: options.find((opt) => !opt.disabled)?.value ?? options[0]?.value ?? '',
    direction: 'asc',
  }

  const [currentSort, setCurrentSort] = useControllableState<SortValue>({
    value,
    defaultValue: defaultValue ?? fallbackDefault,
    onChange: onValueChange,
  })

  const activeOption = options.find((opt) => opt.value === currentSort.field)
  const isAsc = currentSort.direction === 'asc'
  const directionText = isAsc ? ascLabel : descLabel
  const nextDirectionText = isAsc ? descLabel : ascLabel

  const handleFieldChange = (nextField: string | null) => {
    if (!nextField) return
    setHasInteracted(true)
    setCurrentSort({
      field: nextField,
      direction: currentSort.direction,
    })
  }

  const handleToggleDirection = () => {
    if (disabled) return
    setHasInteracted(true)
    setCurrentSort({
      field: currentSort.field,
      direction: isAsc ? 'desc' : 'asc',
    })
  }

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className={cn('inline-flex flex-wrap items-center gap-2', className)}
    >
      <span
        id={labelId}
        className={cn(
          hideLabel ? 'sr-only' : 'text-sm font-medium text-am-foreground',
          disabled && !hideLabel && 'opacity-60',
        )}
      >
        {label}
      </span>

      <div className="inline-flex items-center gap-2">
        <SelectPrimitive.Root
          value={currentSort.field}
          onValueChange={handleFieldChange}
          items={options.map((option) => ({
            label: option.label,
            value: option.value,
          }))}
          disabled={disabled}
        >
          <SelectPrimitive.Trigger
            aria-label={fieldLabel}
            className={cn(
              sortControlSurfaceVariants({ size }),
              'min-w-36 cursor-pointer data-[popup-open]:border-am-primary',
            )}
          >
            <SelectPrimitive.Value placeholder={fieldLabel} />
            <SelectPrimitive.Icon aria-hidden="true">
              <ChevronDownIcon className="size-4 text-am-muted" />
            </SelectPrimitive.Icon>
          </SelectPrimitive.Trigger>
          <SelectPrimitive.Portal>
            <SelectPrimitive.Positioner sideOffset={6} className="z-50">
              <SelectPrimitive.Popup className="max-h-72 min-w-[var(--anchor-size)] overflow-auto rounded-am-md border border-am-border bg-am-surface p-1 text-sm shadow-am-md">
                {options.map((option) => (
                  <SelectPrimitive.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-am-sm px-3 py-2 outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[highlighted]:bg-am-surface-muted"
                  >
                    <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                    <SelectPrimitive.ItemIndicator aria-hidden="true">
                      <CheckIcon className="size-4 text-am-primary" />
                    </SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))}
              </SelectPrimitive.Popup>
            </SelectPrimitive.Positioner>
          </SelectPrimitive.Portal>
        </SelectPrimitive.Root>

        <button
          type="button"
          disabled={disabled}
          onClick={handleToggleDirection}
          className={cn(
            sortControlSurfaceVariants({ size }),
            'min-w-28 shrink-0 cursor-pointer justify-center font-medium hover:bg-am-surface-muted',
          )}
        >
          {isAsc ? (
            <ArrowUpIcon aria-hidden="true" className="size-4 shrink-0 text-am-primary" />
          ) : (
            <ArrowDownIcon aria-hidden="true" className="size-4 shrink-0 text-am-primary" />
          )}
          <span>{directionText}</span>
          <VisuallyHidden>{`, switch to ${nextDirectionText}`}</VisuallyHidden>
        </button>
      </div>

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {hasInteracted && activeOption ? `Sorted by ${activeOption.label}, ${directionText}` : ''}
      </VisuallyHidden>
    </div>
  )
}
