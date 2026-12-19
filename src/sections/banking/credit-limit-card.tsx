import { Progress } from '../../components/progress/progress'
import { cn } from '../../lib/cn'
import { Box, Heading, Text, Region, Span, Stack } from '../../primitives'

export interface CreditLimitCardProps {
  /** Currently used credit amount. */
  used: number
  /** Total credit limit. */
  limit: number
  /** Custom currency formatter. */
  formatCurrency?: (value: number) => string
  /** Optional invoice due date text. */
  dueDate?: string
  /** Optional formatted current invoice total. */
  currentInvoice?: string
  className?: string
}

const defaultCurrencyFormatter = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

/**
 * Credit limit overview card showing used, available, and invoice details.
 */
export function CreditLimitCard({
  used,
  limit,
  formatCurrency = defaultCurrencyFormatter,
  dueDate,
  currentInvoice,
  className,
}: CreditLimitCardProps) {
  const available = Math.max(0, limit - used)

  return (
    <Region
      aria-label="Limite de crédito"
      padding={5}
      background="surface"
      radius="lg"
      border
      className={cn(
        'flex flex-col justify-between gap-5 text-am-foreground shadow-am-sm',
        className,
      )}
    >
      <Stack direction="row" align="start" justify="between" space={4}>
        <Box>
          <Heading level={2} variant="body-small" color="muted" className="font-medium">
            Limite disponível
          </Heading>
          <Text color="success" className="mt-1 text-2xl font-bold">
            {formatCurrency(available)}
          </Text>
        </Box>
        {currentInvoice ? (
          <Box className="text-right">
            <Text variant="caption">Fatura atual</Text>
            <Text className="text-base font-semibold text-am-foreground">{currentInvoice}</Text>
          </Box>
        ) : null}
      </Stack>

      <Progress
        value={used}
        max={limit > 0 ? limit : 100}
        label="Uso do limite de crédito"
        showValue
      />

      <Stack
        direction="row"
        align="center"
        justify="between"
        wrap
        space={2}
        className="text-xs text-am-muted"
      >
        <Span className="text-xs leading-4 text-am-muted">Utilizado: {formatCurrency(used)}</Span>
        <Span className="text-xs leading-4 text-am-muted">
          Limite total: {formatCurrency(limit)}
        </Span>
      </Stack>

      {dueDate ? (
        <Text variant="caption" className="border-t border-am-border pt-3">
          Vencimento da fatura:{' '}
          <strong className="font-semibold text-am-foreground">{dueDate}</strong>
        </Text>
      ) : null}
    </Region>
  )
}
