import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface PromptSuggestionItem {
  id: string
  label: string
  /** Full prompt text sent when selected; falls back to `label` when omitted. */
  prompt?: string
  icon?: ReactNode
  disabled?: boolean
}

export interface PromptSuggestionsProps {
  items: readonly PromptSuggestionItem[]
  onSelect: (item: PromptSuggestionItem) => void
  /** Accessible group label for screen readers. */
  label?: string
  className?: string
}

/**
 * Clickable prompt suggestion chips to avoid blank-slate friction in AI interfaces.
 */
export function PromptSuggestions({
  items,
  onSelect,
  label = 'Sugestões de prompt',
  className,
}: PromptSuggestionsProps) {
  if (items.length === 0) return null

  return (
    <fieldset className={cn('m-0 border-0 p-0', className)}>
      <legend className="sr-only">{label}</legend>
      <ul className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              disabled={item.disabled}
              onClick={() => onSelect(item)}
              className={cn(
                'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-am-full border border-am-border bg-am-surface px-3.5 py-1.5 text-sm font-medium text-am-foreground transition-[background-color,border-color,color,transform]',
                'hover:-translate-y-0.5 hover:border-am-primary hover:bg-am-secondary hover:text-am-secondary-fg active:scale-[0.97]',
                'disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0',
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </fieldset>
  )
}
