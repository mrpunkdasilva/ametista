import { cva, type VariantProps } from 'class-variance-authority'
import { useId, useRef, type KeyboardEvent, type ReactNode, useState } from 'react'
import { CheckIcon, ShieldCheckIcon, SparklesIcon, WandSparklesIcon, ZapIcon } from '../icon'
import { cn } from '../../lib/cn'

export type AiIntentPreset = 'precise' | 'balanced' | 'creative' | 'fast'
export type AiModelSelectorVariant = 'cards' | 'segmented' | 'compact'

export interface AiModeOption {
  /** Unique identifier for the intent mode. */
  id: string
  /** Human-readable intent name (e.g., "Precise", "Balanced", "Creative"). */
  label: string
  /** Plain-language explanation of how this mode behaves. */
  description: string
  /** Short qualitative guidance badge (e.g., "Best for facts & code"). */
  hint?: string
  /** Optional preset key used to select a matching default icon. */
  preset?: AiIntentPreset
  /** Optional custom icon from `../icon`. */
  icon?: ReactNode
  /** Disables selection of this mode. */
  disabled?: boolean
}

export const defaultAiModes: readonly AiModeOption[] = [
  {
    id: 'precise',
    preset: 'precise',
    label: 'Precise',
    description: 'Focused, factual responses with minimal variation.',
    hint: 'Best for facts & code',
  },
  {
    id: 'balanced',
    preset: 'balanced',
    label: 'Balanced',
    description: 'Clear, versatile answers suited for everyday tasks.',
    hint: 'Recommended',
  },
  {
    id: 'creative',
    preset: 'creative',
    label: 'Creative',
    description: 'Exploratory ideas, drafts, and varied phrasing.',
    hint: 'Best for brainstorming',
  },
  {
    id: 'fast',
    preset: 'fast',
    label: 'Fast',
    description: 'Quick replies optimized for short questions.',
    hint: 'Lowest wait time',
  },
]

const groupVariants = cva('w-full', {
  variants: {
    variant: {
      cards: 'grid grid-cols-1 gap-2.5 sm:grid-cols-2',
      segmented:
        'inline-flex flex-wrap items-center gap-1 rounded-am-lg border border-am-border bg-am-surface-muted p-1',
      compact: 'flex flex-wrap items-stretch gap-2',
    },
  },
  defaultVariants: {
    variant: 'cards',
  },
})

export interface AiModelSelectorProps extends VariantProps<typeof groupVariants> {
  /** Intent-oriented modes available to the user. Defaults to `defaultAiModes`. */
  modes?: readonly AiModeOption[]
  /** Controlled selected mode id. */
  value?: string
  /** Initial uncontrolled selected mode id. */
  defaultValue?: string
  /** Callback invoked when the user selects a mode. */
  onChange?: (modeId: string, mode: AiModeOption) => void
  /** Accessible label for the radiogroup. */
  label?: string
  /** Displays the `label` visibly above the selector. */
  showLabel?: boolean
  /** Optional helper text explaining how mode choice affects responses. */
  helperText?: string
  className?: string
}

function ModeIcon({ preset, selected }: { preset?: AiIntentPreset; selected: boolean }) {
  const iconClass = cn('size-4 shrink-0', selected ? 'text-am-primary' : 'text-am-muted')
  switch (preset) {
    case 'precise':
      return <ShieldCheckIcon aria-hidden="true" className={iconClass} />
    case 'creative':
      return <WandSparklesIcon aria-hidden="true" className={iconClass} />
    case 'fast':
      return <ZapIcon aria-hidden="true" className={iconClass} />
    default:
      return <SparklesIcon aria-hidden="true" className={iconClass} />
  }
}

/**
 * Intent-oriented AI mode selector that maps model capabilities to human goals
 * (e.g., Precise, Balanced, Creative, Fast) without exposing raw technical parameters.
 */
export function AiModelSelector({
  modes = defaultAiModes,
  value,
  defaultValue,
  onChange,
  label = 'Response style',
  showLabel = false,
  helperText,
  variant = 'cards',
  className,
}: AiModelSelectorProps) {
  const labelId = useId()
  const helperId = useId()
  const radioRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const firstEnabled = modes.find((mode) => !mode.disabled)?.id
  const [internalValue, setInternalValue] = useState<string | undefined>(
    defaultValue ?? firstEnabled,
  )

  const selectedId = value !== undefined ? value : internalValue
  const enabledModes = modes.filter((mode) => !mode.disabled)
  const tabbableId = enabledModes.some((mode) => mode.id === selectedId)
    ? selectedId
    : enabledModes[0]?.id

  const selectMode = (mode: AiModeOption, moveFocus = false) => {
    if (mode.disabled) return
    if (value === undefined) {
      setInternalValue(mode.id)
    }
    onChange?.(mode.id, mode)
    if (moveFocus) {
      radioRefs.current[mode.id]?.focus()
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentId: string) => {
    if (enabledModes.length === 0) return
    const currentIndex = enabledModes.findIndex((mode) => mode.id === currentId)
    let nextMode: AiModeOption | undefined

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % enabledModes.length
      nextMode = enabledModes[nextIndex]
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      const prevIndex =
        currentIndex < 0
          ? enabledModes.length - 1
          : (currentIndex - 1 + enabledModes.length) % enabledModes.length
      nextMode = enabledModes[prevIndex]
    } else if (event.key === 'Home') {
      event.preventDefault()
      nextMode = enabledModes[0]
    } else if (event.key === 'End') {
      event.preventDefault()
      nextMode = enabledModes[enabledModes.length - 1]
    }

    if (nextMode) {
      selectMode(nextMode, true)
    }
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {showLabel ? (
        <span id={labelId} className="text-sm font-semibold text-am-foreground">
          {label}
        </span>
      ) : null}

      <div
        role="radiogroup"
        aria-label={showLabel ? undefined : label}
        aria-labelledby={showLabel ? labelId : undefined}
        aria-describedby={helperText ? helperId : undefined}
        className={groupVariants({ variant })}
      >
        {modes.map((mode) => {
          const isSelected = mode.id === selectedId
          const isTabbable = !mode.disabled && mode.id === tabbableId

          if (variant === 'segmented') {
            return (
              <button
                key={mode.id}
                ref={(element) => {
                  radioRefs.current[mode.id] = element
                }}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`${mode.label}: ${mode.description}`}
                disabled={mode.disabled}
                tabIndex={isTabbable ? 0 : -1}
                onKeyDown={(event) => handleKeyDown(event, mode.id)}
                onClick={() => selectMode(mode)}
                className={cn(
                  'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-am-md px-3 py-1.5 text-xs font-semibold transition-[background-color,color,box-shadow] disabled:cursor-not-allowed disabled:opacity-50',
                  isSelected
                    ? 'bg-am-surface text-am-foreground shadow-am-sm'
                    : 'text-am-muted hover:text-am-foreground',
                )}
              >
                {mode.icon ?? <ModeIcon preset={mode.preset} selected={isSelected} />}
                <span>{mode.label}</span>
              </button>
            )
          }

          if (variant === 'compact') {
            return (
              <button
                key={mode.id}
                ref={(element) => {
                  radioRefs.current[mode.id] = element
                }}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={mode.disabled}
                tabIndex={isTabbable ? 0 : -1}
                onKeyDown={(event) => handleKeyDown(event, mode.id)}
                onClick={() => selectMode(mode)}
                className={cn(
                  'inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-am-md border px-3 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                  isSelected
                    ? 'border-am-primary bg-am-surface-selected text-am-surface-selected-fg shadow-am-sm'
                    : 'border-am-border bg-am-surface text-am-foreground hover:border-am-primary/60 hover:bg-am-surface-muted/60',
                )}
              >
                {mode.icon ?? <ModeIcon preset={mode.preset} selected={isSelected} />}
                <span className="flex flex-col">
                  <span className="text-xs font-semibold">{mode.label}</span>
                  {mode.hint ? (
                    <span className="text-[11px] text-am-muted">{mode.hint}</span>
                  ) : null}
                </span>
                {isSelected ? (
                  <CheckIcon
                    aria-hidden="true"
                    className="ml-1 size-3.5 shrink-0 text-am-primary"
                  />
                ) : null}
              </button>
            )
          }

          return (
            <button
              key={mode.id}
              ref={(element) => {
                radioRefs.current[mode.id] = element
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={mode.disabled}
              tabIndex={isTabbable ? 0 : -1}
              onKeyDown={(event) => handleKeyDown(event, mode.id)}
              onClick={() => selectMode(mode)}
              className={cn(
                'flex w-full cursor-pointer flex-col items-start gap-2 rounded-am-lg border p-3.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                isSelected
                  ? 'border-am-primary bg-am-surface-selected shadow-am-sm'
                  : 'border-am-border bg-am-surface hover:border-am-primary/60 hover:bg-am-surface-muted/60',
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex min-w-0 items-center gap-2">
                  {mode.icon ?? <ModeIcon preset={mode.preset} selected={isSelected} />}
                  <span className="truncate text-sm font-semibold text-am-foreground">
                    {mode.label}
                  </span>
                </span>

                <span className="inline-flex shrink-0 items-center gap-1.5">
                  {mode.hint ? (
                    <span
                      className={cn(
                        'rounded-am-full px-2 py-0.5 text-[11px] font-medium',
                        isSelected
                          ? 'bg-am-secondary text-am-secondary-fg'
                          : 'bg-am-surface-muted text-am-muted',
                      )}
                    >
                      {mode.hint}
                    </span>
                  ) : null}
                  {isSelected ? (
                    <span
                      aria-hidden="true"
                      className="inline-flex size-5 items-center justify-center rounded-am-full bg-am-primary text-am-primary-fg"
                    >
                      <CheckIcon className="size-3" />
                    </span>
                  ) : null}
                </span>
              </div>

              <p className="m-0 text-xs leading-relaxed text-am-muted">{mode.description}</p>
            </button>
          )
        })}
      </div>

      {helperText ? (
        <p id={helperId} className="m-0 text-xs text-am-muted">
          {helperText}
        </p>
      ) : null}
    </div>
  )
}
