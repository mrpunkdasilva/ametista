import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

const kbdVariants = cva(
  'inline-flex select-none items-center justify-center rounded-am-sm border font-am-mono font-medium leading-none tracking-tight whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'border-am-border border-b-2 bg-am-surface text-am-foreground shadow-am-sm',
        subtle: 'border-am-border/70 bg-am-surface-muted text-am-muted',
        outline: 'border-am-border bg-transparent text-am-foreground',
      },
      size: {
        sm: 'h-5 min-w-5 px-1.5 text-[11px]',
        md: 'h-6 min-w-6 px-2 text-xs',
        lg: 'h-7 min-w-7 px-2.5 text-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
)

const symbolSpokenLabels: Record<string, string> = {
  '⌘': 'Command',
  '⌥': 'Option',
  '⇧': 'Shift',
  '⌃': 'Control',
  '↵': 'Enter',
  '⌫': 'Backspace',
  '⎋': 'Escape',
  '↑': 'Arrow Up',
  '↓': 'Arrow Down',
  '←': 'Arrow Left',
  '→': 'Arrow Right',
}

export type KbdKeyItem =
  | string
  | {
      /** Visible key label or glyph. */
      key: string
      /** Accessible spoken label when `key` is a symbol or abbreviation. */
      label?: string
    }

export interface KbdProps extends HTMLAttributes<HTMLElement>, VariantProps<typeof kbdVariants> {
  /** Optional list of keys rendered as a shortcut sequence (e.g. `['Ctrl', 'K']`). */
  keys?: readonly KbdKeyItem[]
  /** Separator rendered between keys when `keys` has multiple entries. */
  separator?: ReactNode
}

function renderKeyContent(item: KbdKeyItem) {
  const keyText = typeof item === 'string' ? item : item.key
  const spoken = typeof item === 'string' ? symbolSpokenLabels[keyText] : item.label

  if (spoken && spoken !== keyText) {
    return (
      <>
        <span aria-hidden="true">{keyText}</span>
        <VisuallyHidden>{spoken}</VisuallyHidden>
      </>
    )
  }

  return keyText
}

/**
 * Semantic keyboard shortcut keycap indicator built on native `<kbd>`.
 * Supports single keys, symbolic glyphs with spoken alternatives, and key combinations.
 */
export function Kbd({
  keys,
  separator = '+',
  variant = 'default',
  size = 'md',
  className,
  children,
  ...props
}: KbdProps) {
  if (keys && keys.length > 0) {
    return (
      <kbd className={cn('inline-flex items-center gap-1 font-am-mono', className)} {...props}>
        {keys.map((item, index) => {
          const keyText = typeof item === 'string' ? item : item.key
          return (
            <span key={`${keyText}-${index}`} className="inline-flex items-center gap-1">
              {index > 0 && separator ? (
                <span aria-hidden="true" className="text-xs text-am-muted">
                  {separator}
                </span>
              ) : null}
              <kbd className={kbdVariants({ variant, size })}>{renderKeyContent(item)}</kbd>
            </span>
          )
        })}
      </kbd>
    )
  }

  const spoken = typeof children === 'string' ? symbolSpokenLabels[children.trim()] : undefined

  return (
    <kbd className={cn(kbdVariants({ variant, size }), className)} {...props}>
      {spoken ? (
        <>
          <span aria-hidden="true">{children}</span>
          <VisuallyHidden>{spoken}</VisuallyHidden>
        </>
      ) : (
        children
      )}
    </kbd>
  )
}
