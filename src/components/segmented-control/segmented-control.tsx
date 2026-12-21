import { cva, type VariantProps } from 'class-variance-authority'
import { useCallback, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export const segmentedControlVariants = cva(
  'inline-flex items-center gap-1 rounded-am-md border border-am-border bg-am-surface-muted p-1',
  {
    variants: {
      size: {
        sm: 'text-xs',
        md: 'text-sm',
        lg: 'text-sm',
      },
      fullWidth: {
        true: 'flex w-full',
        false: '',
      },
    },
    defaultVariants: {
      size: 'md',
      fullWidth: false,
    },
  },
)

const segmentedItemVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-am-sm font-medium whitespace-nowrap transition-[background-color,color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      size: {
        sm: 'min-h-8 px-2.5 py-1 text-xs',
        md: 'min-h-9 px-3.5 py-1.5 text-sm',
        lg: 'min-h-10 px-4 py-2 text-sm',
      },
      fullWidth: {
        true: 'flex-1',
        false: '',
      },
      selected: {
        true: 'bg-am-surface text-am-foreground shadow-am-sm',
        false: 'text-am-muted hover:text-am-foreground',
      },
    },
    defaultVariants: {
      size: 'md',
      fullWidth: false,
      selected: false,
    },
  },
)

export interface SegmentedControlOption {
  /** Unique value for the segment option. */
  value: string
  /** Visible segment label. */
  label: ReactNode
  /** Optional leading icon (prefer decorative icons with `aria-hidden="true"`). */
  icon?: ReactNode
  /** Disables interaction with this specific option. */
  disabled?: boolean
  /** Optional accessible label when the visible label is icon-only or abbreviated. */
  ariaLabel?: string
}

export interface SegmentedControlProps extends VariantProps<typeof segmentedControlVariants> {
  /** Mutually exclusive options rendered in the group. */
  options: readonly SegmentedControlOption[]
  /** Accessible label describing the segmented control group. */
  label: string
  /** Controlled selected option value. */
  value?: string
  /** Initial uncontrolled selected option value. Defaults to the first enabled option. */
  defaultValue?: string
  /** Callback fired when the active option changes. */
  onValueChange?: (value: string) => void
  /** Disables all options in the group. */
  disabled?: boolean
  /** Additional CSS classes for the root radiogroup container. */
  className?: string
}

/**
 * Accessible mutually exclusive segmented toggle group following the WAI-ARIA Radio Group pattern.
 * Supports roving tabindex and Arrow, Home, and End keyboard navigation.
 */
export function SegmentedControl({
  options,
  label,
  value,
  defaultValue,
  onValueChange,
  size = 'md',
  fullWidth = false,
  disabled = false,
  className,
}: SegmentedControlProps) {
  const firstEnabledValue = options.find((option) => !option.disabled)?.value
  const [internalValue, setInternalValue] = useState<string | undefined>(
    defaultValue ?? firstEnabledValue,
  )
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([])

  const selectedValue = value !== undefined ? value : internalValue

  const firstEnabledIndex = options.findIndex((option) => !disabled && !option.disabled)
  const selectedEnabledIndex = options.findIndex(
    (option) => option.value === selectedValue && !disabled && !option.disabled,
  )
  const focusableIndex = selectedEnabledIndex !== -1 ? selectedEnabledIndex : firstEnabledIndex

  const selectOption = useCallback(
    (nextValue: string, indexToFocus?: number) => {
      if (disabled) return
      const target = options.find((option) => option.value === nextValue)
      if (!target || target.disabled) return

      if (value === undefined) {
        setInternalValue(nextValue)
      }
      if (nextValue !== selectedValue) {
        onValueChange?.(nextValue)
      }
      if (indexToFocus !== undefined) {
        optionRefs.current[indexToFocus]?.focus()
      }
    },
    [disabled, onValueChange, options, selectedValue, value],
  )

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    const enabledIndices = options
      .map((option, index) => (!disabled && !option.disabled ? index : -1))
      .filter((index) => index !== -1)

    if (enabledIndices.length === 0) return

    const currentPos = enabledIndices.indexOf(currentIndex)
    let nextIndex: number | undefined

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown': {
        const nextPos = currentPos === -1 ? 0 : (currentPos + 1) % enabledIndices.length
        nextIndex = enabledIndices[nextPos]
        break
      }
      case 'ArrowLeft':
      case 'ArrowUp': {
        const prevPos =
          currentPos === -1
            ? enabledIndices.length - 1
            : (currentPos - 1 + enabledIndices.length) % enabledIndices.length
        nextIndex = enabledIndices[prevPos]
        break
      }
      case 'Home': {
        nextIndex = enabledIndices[0]
        break
      }
      case 'End': {
        nextIndex = enabledIndices[enabledIndices.length - 1]
        break
      }
      default:
        return
    }

    if (nextIndex !== undefined) {
      event.preventDefault()
      const nextOption = options[nextIndex]
      if (nextOption) {
        selectOption(nextOption.value, nextIndex)
      }
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-orientation="horizontal"
      aria-disabled={disabled || undefined}
      className={cn(segmentedControlVariants({ size, fullWidth }), className)}
    >
      {options.map((option, index) => {
        const isSelected = option.value === selectedValue
        const isItemDisabled = disabled || Boolean(option.disabled)
        const tabIndex = index === focusableIndex ? 0 : -1

        return (
          <button
            key={option.value}
            ref={(element) => {
              optionRefs.current[index] = element
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={option.ariaLabel}
            disabled={isItemDisabled}
            tabIndex={tabIndex}
            onClick={() => selectOption(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={segmentedItemVariants({
              size,
              fullWidth,
              selected: isSelected,
            })}
          >
            {option.icon}
            <span>{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
