import { cva, type VariantProps } from 'class-variance-authority'
import { createContext, useContext, type HTMLAttributes, type ReactNode } from 'react'
import { useClipboard } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { CheckIcon, CopyIcon } from '../icon'

const KeyValueListContext = createContext(false)

const keyValuePairVariants = cva('text-am-foreground', {
  variants: {
    layout: {
      between: 'flex flex-wrap justify-between gap-x-4 gap-y-1',
      inline: 'flex flex-wrap gap-x-3 gap-y-1',
      stacked: 'flex flex-col gap-0.5',
    },
    size: {
      sm: 'py-1.5 text-xs',
      md: 'py-2 text-sm',
    },
    align: {
      start: 'items-start',
      center: 'items-center',
      baseline: 'items-baseline',
    },
    divider: {
      true: 'border-b border-am-border',
      false: '',
    },
  },
  compoundVariants: [
    {
      layout: 'stacked',
      align: 'baseline',
      class: 'items-stretch',
    },
    {
      layout: 'stacked',
      align: 'center',
      class: 'items-stretch',
    },
  ],
  defaultVariants: {
    layout: 'between',
    size: 'md',
    align: 'center',
    divider: false,
  },
})

export interface KeyValueListProps extends HTMLAttributes<HTMLDListElement> {
  /** Adds subtle dividers between rows inside the description list. */
  divided?: boolean
}

/**
 * Semantic `<dl>` container for grouping multiple `KeyValuePair` rows.
 */
export function KeyValueList({
  divided = false,
  className,
  children,
  ...props
}: KeyValueListProps) {
  return (
    <KeyValueListContext.Provider value={true}>
      <dl
        className={cn(
          'm-0 flex flex-col',
          divided && '[&>*:not(:last-child)]:border-b [&>*:not(:last-child)]:border-am-border',
          className,
        )}
        {...props}
      >
        {children}
      </dl>
    </KeyValueListContext.Provider>
  )
}

export interface KeyValuePairProps extends VariantProps<typeof keyValuePairVariants> {
  /** Descriptive key/label displayed for the row. */
  label: ReactNode
  /** Formatted value displayed alongside or below the label. */
  value: ReactNode
  /** Optional decorative icon rendered next to the label. */
  icon?: ReactNode
  /** Optional secondary helper text rendered beneath the label. */
  hint?: string
  /** Truncates overflowing single-line values cleanly without layout shift. */
  truncate?: boolean
  /** Applies monospace typography and tabular numbers for IDs, tokens, or metrics. */
  monospace?: boolean
  /** Enables a compact accessible copy-to-clipboard button next to the value. */
  copyable?: boolean
  /** Explicit string copied when `copyable` is enabled (defaults to primitive `value`). */
  copyValue?: string
  /** Accessible label for the copy button. */
  copyLabel?: string
  /** Status announcement and button label after copying. */
  copiedLabel?: string
  /** Custom label column width class for `inline` layout (e.g., `'sm:w-36'`). */
  labelClassName?: string
  /** Custom value wrapper class. */
  valueClassName?: string
  /** Semantic element override when used outside `KeyValueList`. */
  as?: 'div' | 'li' | 'dl'
  id?: string
  className?: string
}

/**
 * Compact, aligned label-value row for metadata summaries, inspection panels, and receipts.
 * Automatically renders `<dt>`/`<dd>` pairs when inside `KeyValueList` or when `as="dl"`.
 */
export function KeyValuePair({
  label,
  value,
  icon,
  hint,
  layout = 'between',
  size = 'md',
  align = 'center',
  divider = false,
  truncate = false,
  monospace = false,
  copyable = false,
  copyValue,
  copyLabel = 'Copy value',
  copiedLabel = 'Copied',
  labelClassName,
  valueClassName,
  as = 'div',
  id,
  className,
}: KeyValuePairProps) {
  const insideList = useContext(KeyValueListContext)
  const { copied, copy } = useClipboard({ resetAfterMs: 2000 })

  const resolvedCopyText =
    copyValue ??
    (typeof value === 'string' || typeof value === 'number' ? String(value) : undefined)
  const showCopyButton = copyable && resolvedCopyText !== undefined

  const useDefinitionTerms = insideList || as === 'dl'
  const LabelTag = useDefinitionTerms ? 'dt' : 'span'
  const ValueTag = useDefinitionTerms ? 'dd' : 'span'

  const content = (
    <>
      <LabelTag
        className={cn(
          'flex min-w-0 items-center gap-1.5 font-medium text-am-muted',
          layout === 'inline' && 'shrink-0',
          labelClassName,
        )}
      >
        {icon ? (
          <span aria-hidden="true" className="inline-flex shrink-0 items-center text-am-muted">
            {icon}
          </span>
        ) : null}
        <span className="flex min-w-0 flex-col">
          <span>{label}</span>
          {hint ? <span className="text-xs font-normal text-am-muted/85">{hint}</span> : null}
        </span>
      </LabelTag>

      <ValueTag
        className={cn(
          'm-0 flex min-w-0 items-center gap-1.5 font-medium text-am-foreground',
          layout === 'between' && 'justify-end text-right',
          monospace && 'font-am-mono tabular-nums',
          valueClassName,
        )}
      >
        <span className={cn('min-w-0', truncate && 'truncate')}>{value}</span>

        {showCopyButton ? (
          <>
            <button
              type="button"
              onClick={() => void copy(resolvedCopyText)}
              aria-label={copied ? copiedLabel : `${copyLabel}: ${resolvedCopyText}`}
              className={cn(
                'inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-am-sm text-am-muted transition-colors',
                'hover:bg-am-surface-muted hover:text-am-foreground',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
              )}
            >
              {copied ? (
                <CheckIcon aria-hidden="true" className="size-3.5 text-am-success" />
              ) : (
                <CopyIcon aria-hidden="true" className="size-3.5" />
              )}
            </button>
            <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
              {copied ? copiedLabel : ''}
            </VisuallyHidden>
          </>
        ) : null}
      </ValueTag>
    </>
  )

  const rowClassName = cn(keyValuePairVariants({ layout, size, align, divider }), className)

  if (insideList) {
    return (
      <div id={id} className={rowClassName}>
        {content}
      </div>
    )
  }

  if (as === 'dl') {
    return (
      <dl id={id} className={cn('m-0', rowClassName)}>
        {content}
      </dl>
    )
  }

  if (as === 'li') {
    return (
      <li id={id} className={rowClassName}>
        {content}
      </li>
    )
  }

  return (
    <div id={id} className={rowClassName}>
      {content}
    </div>
  )
}
