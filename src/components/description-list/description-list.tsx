import { cva, type VariantProps } from 'class-variance-authority'
import { createContext, useContext, type HTMLAttributes, type ReactNode } from 'react'
import { useClipboard } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { CheckIcon, CopyIcon } from '../icon'

export type DescriptionListLayout = 'vertical' | 'horizontal' | 'grid'
export type DescriptionListColumns = 1 | 2 | 3
export type DescriptionListSize = 'sm' | 'md' | 'lg'

export interface DescriptionListItemData {
  /** Optional stable key for list rendering. */
  id?: string
  /** Term / metadata label rendered inside `<dt>`. */
  term: ReactNode
  /** Value / metadata details rendered inside `<dd>`. */
  details: ReactNode
  /** Optional supporting helper text rendered beneath the details value. */
  description?: ReactNode
  /** Enables an inline copy-to-clipboard button for the value. */
  copyable?: boolean
  /** Explicit plain-text string copied to clipboard when `details` is not a string/number. */
  copyValue?: string
  /** Accessible label for the copy button (defaults to `'Copy value'`). */
  copyLabel?: string
  /** Column span in `'grid'` layout. */
  span?: 1 | 2 | 3
}

interface DescriptionListContextValue {
  layout: DescriptionListLayout
  size: DescriptionListSize
  dividers: boolean
  striped: boolean
}

const DescriptionListContext = createContext<DescriptionListContextValue>({
  layout: 'horizontal',
  size: 'md',
  dividers: true,
  striped: false,
})

const descriptionListVariants = cva('m-0 w-full text-am-foreground', {
  variants: {
    layout: {
      vertical: 'flex flex-col',
      horizontal: 'flex flex-col',
      grid: 'grid gap-4',
    },
    columns: {
      1: '',
      2: '',
      3: '',
    },
    bordered: {
      true: 'overflow-hidden rounded-am-lg border border-am-border bg-am-surface',
      false: '',
    },
    dividers: {
      true: '',
      false: '',
    },
  },
  compoundVariants: [
    { layout: 'grid', columns: 1, class: 'grid-cols-1' },
    { layout: 'grid', columns: 2, class: 'grid-cols-1 sm:grid-cols-2' },
    { layout: 'grid', columns: 3, class: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' },
    { layout: 'vertical', dividers: true, class: 'divide-y divide-am-border' },
    { layout: 'horizontal', dividers: true, class: 'divide-y divide-am-border' },
    { layout: 'grid', bordered: true, class: 'p-4 sm:p-5' },
  ],
  defaultVariants: {
    layout: 'horizontal',
    columns: 2,
    bordered: false,
    dividers: true,
  },
})

const rowSizeClasses: Record<DescriptionListSize, string> = {
  sm: 'py-2 px-3 gap-1.5',
  md: 'py-3 px-4 gap-2',
  lg: 'py-4 px-5 gap-2.5',
}

const gridItemSizeClasses: Record<DescriptionListSize, string> = {
  sm: 'gap-1',
  md: 'gap-1.5',
  lg: 'gap-2',
}

const spanClasses: Record<1 | 2 | 3, string> = {
  1: 'col-span-1',
  2: 'sm:col-span-2',
  3: 'sm:col-span-2 lg:col-span-3',
}

export interface DescriptionListProps
  extends HTMLAttributes<HTMLDListElement>, VariantProps<typeof descriptionListVariants> {
  /** Data-driven list of key-value metadata items. */
  items?: readonly DescriptionListItemData[]
  /** Layout mode for term/details pairs. */
  layout?: DescriptionListLayout
  /** Column count when `layout="grid"`. */
  columns?: DescriptionListColumns
  /** Density scale for padding and typography. */
  size?: DescriptionListSize
  /** Draws subtle dividers between vertical or horizontal rows. */
  dividers?: boolean
  /** Applies alternating muted row backgrounds for dense metadata scanning. */
  striped?: boolean
  /** Wraps the list in a bordered surface container. */
  bordered?: boolean
  /** Fallback node rendered when an item's `details` is `null`, `undefined`, or `''`. */
  emptyFallback?: ReactNode
}

export interface DescriptionListItemRowProps extends HTMLAttributes<HTMLDivElement> {
  /** Column span when rendered inside `layout="grid"`. */
  span?: 1 | 2 | 3
}

function DescriptionListItemRow({
  span = 1,
  className,
  children,
  ...props
}: DescriptionListItemRowProps) {
  const { layout, size, striped } = useContext(DescriptionListContext)

  return (
    <div
      className={cn(
        layout === 'horizontal' &&
          'grid grid-cols-1 sm:grid-cols-[minmax(140px,34%)_1fr] sm:items-baseline sm:gap-4',
        layout === 'vertical' && 'flex flex-col',
        layout === 'grid' && ['flex flex-col', gridItemSizeClasses[size], spanClasses[span]],
        layout !== 'grid' && rowSizeClasses[size],
        striped && layout !== 'grid' && 'even:bg-am-surface-muted/60',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export type DescriptionListTermProps = HTMLAttributes<HTMLElement>

function DescriptionListTerm({ className, children, ...props }: DescriptionListTermProps) {
  const { size } = useContext(DescriptionListContext)

  return (
    <dt
      className={cn('font-medium text-am-muted', size === 'sm' ? 'text-xs' : 'text-sm', className)}
      {...props}
    >
      {children}
    </dt>
  )
}

export type DescriptionListDetailsProps = HTMLAttributes<HTMLElement>

function DescriptionListDetails({ className, children, ...props }: DescriptionListDetailsProps) {
  const { size } = useContext(DescriptionListContext)

  return (
    <dd
      className={cn(
        'm-0 min-w-0 text-am-foreground',
        size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm',
        className,
      )}
      {...props}
    >
      {children}
    </dd>
  )
}

function InlineCopyAction({
  value,
  copyLabel = 'Copy value',
}: {
  value: string
  copyLabel?: string
}) {
  const { copied, copy } = useClipboard({ resetAfterMs: 2000 })

  return (
    <span className="inline-flex shrink-0 items-center">
      <button
        type="button"
        aria-label={copied ? 'Copied' : copyLabel}
        onClick={() => void copy(value)}
        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-am-focus"
      >
        {copied ? (
          <CheckIcon aria-hidden="true" className="size-3.5 text-am-success" />
        ) : (
          <CopyIcon aria-hidden="true" className="size-3.5" />
        )}
      </button>
      <VisuallyHidden role="status" aria-live="polite">
        {copied ? `${copyLabel}: copied` : ''}
      </VisuallyHidden>
    </span>
  )
}

function resolveCopyText(item: DescriptionListItemData): string | null {
  if (item.copyValue !== undefined) return item.copyValue
  if (typeof item.details === 'string' || typeof item.details === 'number') {
    return String(item.details)
  }
  return null
}

/**
 * Semantic `<dl>` / `<dt>` / `<dd>` key-value metadata list supporting vertical,
 * horizontal, and responsive grid layouts, optional copyable values, and composable subcomponents.
 */
function DescriptionListRoot({
  items,
  layout = 'horizontal',
  columns = 2,
  size = 'md',
  dividers = true,
  striped = false,
  bordered = false,
  emptyFallback = '—',
  className,
  children,
  ...props
}: DescriptionListProps) {
  return (
    <DescriptionListContext.Provider value={{ layout, size, dividers, striped }}>
      <dl
        className={cn(descriptionListVariants({ layout, columns, bordered, dividers }), className)}
        {...props}
      >
        {items
          ? items.map((item, index) => {
              const isEmpty =
                item.details === null || item.details === undefined || item.details === ''
              const copyText = item.copyable ? resolveCopyText(item) : null

              return (
                <DescriptionListItemRow key={item.id ?? index} span={item.span}>
                  <DescriptionListTerm>{item.term}</DescriptionListTerm>
                  <DescriptionListDetails>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="break-words font-medium text-am-foreground">
                          {isEmpty ? (
                            <span className="text-am-muted">{emptyFallback}</span>
                          ) : (
                            item.details
                          )}
                        </div>
                        {item.description ? (
                          <p className="mt-0.5 mb-0 text-xs text-am-muted">{item.description}</p>
                        ) : null}
                      </div>
                      {copyText && !isEmpty ? (
                        <InlineCopyAction value={copyText} copyLabel={item.copyLabel} />
                      ) : null}
                    </div>
                  </DescriptionListDetails>
                </DescriptionListItemRow>
              )
            })
          : children}
      </dl>
    </DescriptionListContext.Provider>
  )
}

export const DescriptionList = Object.assign(DescriptionListRoot, {
  Item: DescriptionListItemRow,
  Term: DescriptionListTerm,
  Details: DescriptionListDetails,
})

export {
  DescriptionListDetails,
  DescriptionListItemRow as DescriptionListItem,
  DescriptionListTerm,
}
