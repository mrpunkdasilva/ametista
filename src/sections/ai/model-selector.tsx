import { Check, Sparkles } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import { Badge } from '../../components/badge/badge'
import { cn } from '../../lib/cn'
import { Box, Inline, Text, Span, Stack } from '../../primitives'

export interface ModelOption {
  /** Unique identifier of the AI model. */
  id: string
  /** Display name of the model. */
  name: string
  /** Short description of capabilities or latency/cost profile. */
  description: string
  /** Optional highlight badge (e.g., "Rápido", "Recomendado"). */
  badge?: string
  /** Whether this model option is disabled. */
  disabled?: boolean
}

export interface ModelSelectorProps {
  /** Available AI model options. */
  options: readonly ModelOption[]
  /** Controlled selected model id. */
  value?: string
  /** Initial selected model id for uncontrolled usage. */
  defaultValue?: string
  /** Callback invoked when the selected model changes. */
  onChange?: (modelId: string) => void
  /** Accessible label for the radiogroup. */
  label?: string
  /** Additional container classes. */
  className?: string
}

/**
 * Accessible AI model selector presenting model capabilities, descriptions, and badges.
 */
export function ModelSelector({
  options,
  value,
  defaultValue,
  onChange,
  label = 'Seletor de modelo de IA',
  className,
}: ModelSelectorProps) {
  const [internalValue, setInternalValue] = useState<string | undefined>(
    defaultValue ?? options[0]?.id,
  )
  const selectedId = value !== undefined ? value : internalValue

  function selectModel(id: string) {
    if (value === undefined) {
      setInternalValue(id)
    }
    onChange?.(id)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const enabledOptions = options.filter((opt) => !opt.disabled)
    if (enabledOptions.length === 0) return

    const currentIndex = enabledOptions.findIndex((opt) => opt.id === selectedId)
    let nextIndex: number | null = null

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault()
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % enabledOptions.length
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault()
      nextIndex =
        currentIndex < 0
          ? enabledOptions.length - 1
          : (currentIndex - 1 + enabledOptions.length) % enabledOptions.length
    }

    if (nextIndex !== null) {
      const nextOption = enabledOptions[nextIndex]
      if (nextOption) {
        selectModel(nextOption.id)
      }
    }
  }

  return (
    <Box
      role="radiogroup"
      aria-label={label}
      className={cn('grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3', className)}
    >
      {options.map((option) => {
        const isSelected = option.id === selectedId

        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={option.disabled}
            onKeyDown={handleKeyDown}
            onClick={() => selectModel(option.id)}
            className={cn(
              'flex w-full flex-col items-start gap-2 rounded-am-lg border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:opacity-55',
              isSelected
                ? 'border-am-primary bg-am-surface-selected shadow-am-sm'
                : 'border-am-border bg-am-surface hover:border-am-primary/60 hover:bg-am-surface-muted/60',
            )}
          >
            <Stack direction="row" align="center" justify="between" space={2} className="w-full">
              <Inline space={1.5} wrap={false} className="min-w-0">
                <Sparkles
                  className={cn(
                    'size-4 shrink-0',
                    isSelected ? 'text-am-primary' : 'text-am-muted',
                  )}
                  aria-hidden="true"
                />
                <Span className="truncate text-sm font-semibold text-am-foreground">
                  {option.name}
                </Span>
              </Inline>

              <Inline space={1.5} wrap={false} className="shrink-0">
                {option.badge ? (
                  <Badge tone={isSelected ? 'primary' : 'neutral'}>{option.badge}</Badge>
                ) : null}
                {isSelected ? (
                  <Span
                    aria-hidden="true"
                    className="inline-flex size-5 items-center justify-center rounded-am-full bg-am-primary text-am-primary-fg"
                  >
                    <Check className="size-3" />
                  </Span>
                ) : null}
              </Inline>
            </Stack>

            <Text color="muted" className="text-xs leading-relaxed">
              {option.description}
            </Text>
          </button>
        )
      })}
    </Box>
  )
}
