import { cva, type VariantProps } from 'class-variance-authority'
import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { CheckIcon } from '../icon'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'

export type ChipGroupSelectionMode = 'multiple' | 'single'

export interface ChipOption {
  /** Unique option value used in selection state. */
  value: string
  /** Visible label inside the chip. */
  label: ReactNode
  /** Optional leading icon rendered when the chip is unselected (or alongside check). */
  icon?: ReactNode
  /** Optional numeric count badge displayed after the label. */
  count?: number
  /** Disables interaction and excludes the chip from roving keyboard focus. */
  disabled?: boolean
}

const chipVariants = cva(
  [
    'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-am-full border font-medium transition-colors',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
    'disabled:cursor-not-allowed disabled:opacity-50',
  ],
  {
    variants: {
      size: {
        sm: 'min-h-8 px-3 py-1 text-xs',
        md: 'min-h-9 px-3.5 py-1.5 text-sm',
      },
      selected: {
        true: 'border-am-primary bg-am-secondary text-am-secondary-fg hover:bg-am-secondary-hover',
        false:
          'border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted hover:border-am-muted',
      },
    },
    defaultVariants: {
      size: 'md',
      selected: false,
    },
  },
)

export interface ChipGroupProps extends VariantProps<typeof chipVariants> {
  /** Available chip options. */
  options: readonly ChipOption[]
  /** Accessible group label announced by assistive technologies. */
  label?: string
  /** Controlled array of selected option values. */
  value?: readonly string[]
  /** Initial selected values when uncontrolled. */
  defaultValue?: readonly string[]
  /** Callback fired with the updated list of selected values. */
  onValueChange?: (value: string[]) => void
  /** Controls whether multiple chips or only one chip can be active at a time. */
  selectionMode?: ChipGroupSelectionMode
  /** In `single` mode, allows toggling the active chip off to leave zero selected. */
  allowEmpty?: boolean
  /** Displays a check icon on selected chips so color is never the sole state indicator. */
  showCheckIcon?: boolean
  /** Chip button size (`sm` = 32px min-height, `md` = 36px min-height). */
  size?: 'sm' | 'md'
  className?: string
}

/**
 * Selectable and filterable chip group using `aria-pressed` toggle semantics
 * and roving keyboard focus across enabled options.
 */
export function ChipGroup({
  options,
  label = 'Filter options',
  value: controlledValue,
  defaultValue = [],
  onValueChange,
  selectionMode = 'multiple',
  allowEmpty = true,
  showCheckIcon = true,
  size = 'md',
  className,
}: ChipGroupProps) {
  const [selectedValues, setSelectedValues] = useControllableState<readonly string[]>({
    value: controlledValue,
    defaultValue,
    onChange: (next) => onValueChange?.([...next]),
  })

  const enabledOptions = useMemo(() => options.filter((option) => !option.disabled), [options])

  const [focusedValue, setFocusedValue] = useState<string | undefined>(() => {
    const firstSelectedEnabled = enabledOptions.find((option) =>
      selectedValues.includes(option.value),
    )
    return firstSelectedEnabled?.value ?? enabledOptions[0]?.value
  })

  const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map())

  if (options.length === 0) return null

  const activeTabValue = enabledOptions.some((option) => option.value === focusedValue)
    ? focusedValue
    : enabledOptions[0]?.value

  const handleToggle = (optionValue: string) => {
    const isSelected = selectedValues.includes(optionValue)

    if (selectionMode === 'single') {
      if (isSelected) {
        if (!allowEmpty) return
        setSelectedValues([])
      } else {
        setSelectedValues([optionValue])
      }
      return
    }

    if (isSelected) {
      setSelectedValues(selectedValues.filter((item) => item !== optionValue))
    } else {
      setSelectedValues([...selectedValues, optionValue])
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentValue: string) => {
    if (enabledOptions.length === 0) return

    const currentIndex = enabledOptions.findIndex((option) => option.value === currentValue)
    if (currentIndex === -1) return

    let nextIndex: number | null = null

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = (currentIndex + 1) % enabledOptions.length
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = (currentIndex - 1 + enabledOptions.length) % enabledOptions.length
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = enabledOptions.length - 1
        break
      default:
        break
    }

    if (nextIndex !== null) {
      event.preventDefault()
      const nextValue = enabledOptions[nextIndex].value
      setFocusedValue(nextValue)
      buttonRefs.current.get(nextValue)?.focus()
    }
  }

  return (
    <div
      role="group"
      aria-label={label}
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      {options.map((option) => {
        const isSelected = selectedValues.includes(option.value)
        const isTabTarget = !option.disabled && option.value === activeTabValue

        return (
          <button
            key={option.value}
            ref={(node) => {
              if (node) {
                buttonRefs.current.set(option.value, node)
              } else {
                buttonRefs.current.delete(option.value)
              }
            }}
            type="button"
            disabled={option.disabled}
            aria-pressed={isSelected}
            tabIndex={option.disabled ? undefined : isTabTarget ? 0 : -1}
            onClick={() => handleToggle(option.value)}
            onFocus={() => setFocusedValue(option.value)}
            onKeyDown={(event) => handleKeyDown(event, option.value)}
            className={chipVariants({ size, selected: isSelected })}
          >
            {isSelected && showCheckIcon ? (
              <CheckIcon aria-hidden="true" className="size-3.5 shrink-0" />
            ) : (
              option.icon
            )}
            <span>{option.label}</span>
            {option.count !== undefined ? (
              <span
                className={cn(
                  'rounded-am-full px-1.5 py-0.5 text-[11px] leading-none font-semibold',
                  isSelected
                    ? 'bg-am-primary text-am-primary-fg'
                    : 'bg-am-surface-muted text-am-muted',
                )}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
