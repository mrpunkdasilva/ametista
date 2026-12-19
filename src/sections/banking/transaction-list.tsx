import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge } from '../../components/badge/badge'
import { cn } from '../../lib/cn'
import { Box, Inline, List, ListItem, Text, Span, Stack } from '../../primitives'

export type TransactionType = 'income' | 'expense'
export type TransactionStatus = 'approved' | 'pending' | 'refunded'

export interface TransactionItem {
  id: string
  title: string
  category?: string
  date: string
  amount: string
  type: TransactionType
  status?: TransactionStatus
  icon?: ReactNode
}

export interface TransactionListProps {
  /** Chronological list of financial transactions. */
  items: readonly TransactionItem[]
  /** Empty state message when there are no transactions. */
  emptyMessage?: string
  className?: string
}

const statusConfig: Record<
  TransactionStatus,
  { label: string; tone: 'success' | 'warning' | 'neutral' }
> = {
  approved: { label: 'Aprovada', tone: 'success' },
  pending: { label: 'Pendente', tone: 'warning' },
  refunded: { label: 'Estornada', tone: 'neutral' },
}

/**
 * Financial statement list displaying inflows, outflows, and transaction status.
 */
export function TransactionList({
  items,
  emptyMessage = 'Nenhuma transação encontrada.',
  className,
}: TransactionListProps) {
  if (items.length === 0) {
    return (
      <Box
        padding={6}
        background="surface"
        radius="lg"
        border
        className={cn('text-center text-sm text-am-muted', className)}
      >
        {emptyMessage}
      </Box>
    )
  }

  return (
    <List
      aria-label="Extrato de transações"
      background="surface"
      radius="lg"
      border
      className={cn('divide-y divide-am-border shadow-am-sm', className)}
    >
      {items.map((item) => {
        const isIncome = item.type === 'income'
        const statusInfo = item.status ? statusConfig[item.status] : null

        return (
          <ListItem key={item.id} padding={4} className="flex items-center justify-between gap-3">
            <Inline space={3} wrap={false} className="min-w-0">
              <Span
                aria-hidden="true"
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-am-full',
                  isIncome
                    ? 'bg-am-success-surface text-am-success'
                    : 'bg-am-surface-muted text-am-foreground',
                )}
              >
                {item.icon ??
                  (isIncome ? (
                    <ArrowDownLeft className="size-4" />
                  ) : (
                    <ArrowUpRight className="size-4" />
                  ))}
              </Span>
              <Box className="min-w-0">
                <Text truncate variant="body-small" className="font-semibold text-am-foreground">
                  {item.title}
                </Text>
                <Text truncate variant="caption">
                  {item.category ? `${item.category} • ` : ''}
                  {item.date}
                </Text>
              </Box>
            </Inline>

            <Stack space={1} align="end" className="shrink-0">
              <Span
                className={cn(
                  'text-sm leading-5 font-semibold',
                  isIncome ? 'text-am-success' : 'text-am-foreground',
                )}
              >
                {item.amount}
              </Span>
              {statusInfo ? <Badge tone={statusInfo.tone}>{statusInfo.label}</Badge> : null}
            </Stack>
          </ListItem>
        )
      })}
    </List>
  )
}
