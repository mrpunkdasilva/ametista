import { cva, type VariantProps } from 'class-variance-authority'
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from '../icon'
import type {
  HTMLAttributes,
  ReactNode,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from 'react'
import { cn } from '../../lib/cn'

export const tableContainerVariants = cva('w-full overflow-x-auto', {
  variants: {
    variant: {
      default: 'bg-am-surface',
      bordered: 'rounded-am-lg border border-am-border bg-am-surface shadow-am-sm',
      striped: 'rounded-am-lg border border-am-border bg-am-surface',
    },
    density: {
      comfortable: '[&_th]:px-4 [&_th]:py-3 [&_td]:px-4 [&_td]:py-3.5',
      compact: '[&_th]:px-3 [&_th]:py-2 [&_td]:px-3 [&_td]:py-2',
    },
  },
  defaultVariants: {
    variant: 'bordered',
    density: 'comfortable',
  },
})

export interface TableProps
  extends TableHTMLAttributes<HTMLTableElement>, VariantProps<typeof tableContainerVariants> {
  /** Accessible label for the horizontally scrollable table region. */
  regionLabel?: string
  /** Highlights even rows when true (automatic when `variant="striped"`). */
  striped?: boolean
  /** Mobile layout mode: horizontal scroll or stacked cards (requires `label` on `Table.Cell`). */
  responsive?: 'scroll' | 'cards'
}

function TableRoot({
  variant = 'bordered',
  density = 'comfortable',
  regionLabel = 'Tabela de dados',
  striped,
  responsive = 'scroll',
  className,
  ...props
}: TableProps) {
  const isStriped = striped ?? variant === 'striped'
  const isCards = responsive === 'cards'

  return (
    <div
      role="region"
      aria-label={regionLabel}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(
        tableContainerVariants({ variant: isCards ? 'default' : variant, density }),
        isCards &&
          'sm:rounded-am-lg sm:border sm:border-am-border sm:shadow-am-sm [&_thead]:max-sm:sr-only [&_tbody]:max-sm:flex [&_tbody]:max-sm:flex-col [&_tbody]:max-sm:gap-3 [&_tbody]:max-sm:divide-y-0 [&_tbody_tr]:max-sm:block [&_tbody_tr]:max-sm:rounded-am-lg [&_tbody_tr]:max-sm:border [&_tbody_tr]:max-sm:border-am-border [&_tbody_tr]:max-sm:bg-am-surface [&_tbody_tr]:max-sm:p-3 [&_tbody_tr]:max-sm:shadow-am-sm [&_tbody_td]:max-sm:flex [&_tbody_td]:max-sm:items-center [&_tbody_td]:max-sm:justify-between [&_tbody_td]:max-sm:gap-4 [&_tbody_td]:max-sm:px-0 [&_tbody_td]:max-sm:py-1.5 [&_tbody_td]:max-sm:text-right',
        isStriped && '[&_tbody_tr:nth-child(even)]:bg-am-surface-muted/45',
      )}
    >
      <table className={cn('w-full border-collapse text-left text-sm', className)} {...props} />
    </div>
  )
}

export interface TableCaptionProps extends HTMLAttributes<HTMLTableCaptionElement> {
  srOnly?: boolean
}

function TableCaption({ srOnly = false, className, ...props }: TableCaptionProps) {
  return (
    <caption
      className={cn(
        srOnly
          ? 'sr-only'
          : 'border-b border-am-border bg-am-surface px-4 py-3 text-left text-sm font-medium text-am-foreground',
        className,
      )}
      {...props}
    />
  )
}

export interface TableHeaderProps extends HTMLAttributes<HTMLTableSectionElement> {
  sticky?: boolean
}

function TableHeader({ sticky = false, className, ...props }: TableHeaderProps) {
  return (
    <thead
      className={cn(
        'border-b border-am-border bg-am-surface-muted/70 text-xs font-semibold tracking-wide text-am-muted uppercase',
        sticky && 'sticky top-0 z-10 backdrop-blur-xs',
        className,
      )}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn('divide-y divide-am-border', className)} {...props} />
}

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean
}

function TableRow({ selected, className, ...props }: TableRowProps) {
  return (
    <tr
      aria-selected={selected || undefined}
      className={cn(
        'transition-colors hover:bg-am-surface-muted/65',
        selected && 'bg-am-surface-selected hover:bg-am-surface-selected/85',
        className,
      )}
      {...props}
    />
  )
}

export type SortDirection = 'asc' | 'desc' | 'none'

export interface TableHeadProps extends ThHTMLAttributes<HTMLTableCellElement> {
  align?: 'left' | 'center' | 'right'
  numeric?: boolean
  sortDirection?: SortDirection
  onSort?: () => void
}

const alignClasses = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
} as const

function TableHead({
  align,
  numeric = false,
  sortDirection,
  onSort,
  className,
  children,
  ...props
}: TableHeadProps) {
  const resolvedAlign = align ?? (numeric ? 'right' : 'left')
  const ariaSort =
    sortDirection === 'asc'
      ? 'ascending'
      : sortDirection === 'desc'
        ? 'descending'
        : sortDirection === 'none'
          ? 'none'
          : undefined

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={cn('font-semibold whitespace-nowrap', alignClasses[resolvedAlign], className)}
      {...props}
    >
      {onSort ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            'inline-flex min-h-8 items-center gap-1.5 rounded-am-sm px-1.5 py-1 text-xs font-semibold tracking-wide uppercase transition-colors hover:bg-am-surface hover:text-am-foreground',
            resolvedAlign === 'right' && 'flex-row-reverse',
          )}
        >
          <span>{children}</span>
          {sortDirection === 'asc' ? (
            <ArrowUpIcon aria-hidden="true" className="size-3.5 text-am-primary" />
          ) : sortDirection === 'desc' ? (
            <ArrowDownIcon aria-hidden="true" className="size-3.5 text-am-primary" />
          ) : (
            <ArrowUpDownIcon aria-hidden="true" className="size-3.5 opacity-60" />
          )}
        </button>
      ) : (
        children
      )}
    </th>
  )
}

export interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  align?: 'left' | 'center' | 'right'
  numeric?: boolean
  /** Column label shown before the value on mobile when `responsive="cards"` is active. */
  label?: string
}

function TableCell({ align, numeric = false, label, className, ...props }: TableCellProps) {
  const resolvedAlign = align ?? (numeric ? 'right' : 'left')

  return (
    <td
      data-label={label}
      className={cn(
        'align-middle text-am-foreground',
        label &&
          'max-sm:before:text-left max-sm:before:text-xs max-sm:before:font-semibold max-sm:before:text-am-muted max-sm:before:uppercase max-sm:before:content-[attr(data-label)]',
        numeric && 'tabular-nums',
        alignClasses[resolvedAlign],
        className,
      )}
      {...props}
    />
  )
}

export interface TableEmptyProps extends HTMLAttributes<HTMLTableRowElement> {
  colSpan: number
  title?: string
  description?: string
  action?: ReactNode
}

function TableEmpty({
  colSpan,
  title = 'Nenhum registro encontrado',
  description,
  action,
  className,
  ...props
}: TableEmptyProps) {
  return (
    <tr className={className} {...props}>
      <td colSpan={colSpan} className="px-4 py-10 text-center">
        <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
          <p className="text-sm font-semibold text-am-foreground">{title}</p>
          {description ? <p className="text-xs text-am-muted">{description}</p> : null}
          {action ? <div className="mt-2">{action}</div> : null}
        </div>
      </td>
    </tr>
  )
}

export const Table = Object.assign(TableRoot, {
  Caption: TableCaption,
  Header: TableHeader,
  Body: TableBody,
  Row: TableRow,
  Head: TableHead,
  Cell: TableCell,
  Empty: TableEmpty,
})

export { TableBody, TableCaption, TableCell, TableEmpty, TableHead, TableHeader, TableRow }
