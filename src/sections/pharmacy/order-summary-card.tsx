import { Minus, Plus, Tag } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button } from '../../components/button/button'
import { Input } from '../../components/input/input'
import { cn } from '../../lib/cn'
import {
  Box,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Heading,
  Inline,
  List,
  ListItem,
  Text,
  Region,
  Span,
  Stack,
} from '../../primitives'

export interface OrderSummaryItem {
  id: string
  name: string
  quantity: number
  price: string
}

export interface OrderSummaryCardProps {
  /** Line items in the pharmacy cart/order. */
  items: readonly OrderSummaryItem[]
  /** Callback when item quantity is incremented or decremented. */
  onQuantityChange?: (id: string, quantity: number) => void
  /** Formatted subtotal amount. */
  subtotal: string
  /** Formatted discount amount. */
  discount?: string
  /** Formatted shipping fee. */
  shipping?: string
  /** Formatted final total amount. */
  total: string
  /** Callback invoked when submitting a coupon code. */
  onApplyCoupon?: (code: string) => void
  /** Callback invoked when clicking checkout. */
  onCheckout?: () => void
  className?: string
}

/**
 * Pharmacy checkout summary card with item quantity controls, coupon input, and totals.
 */
export function OrderSummaryCard({
  items,
  onQuantityChange,
  subtotal,
  discount,
  shipping,
  total,
  onApplyCoupon,
  onCheckout,
  className,
}: OrderSummaryCardProps) {
  const [coupon, setCoupon] = useState('')

  function handleCouponSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = coupon.trim()
    if (!trimmed) return
    onApplyCoupon?.(trimmed)
  }

  return (
    <Region
      aria-label="Resumo do pedido"
      padding={5}
      background="surface"
      radius="lg"
      border
      className={cn('flex flex-col gap-4 text-am-foreground shadow-am-sm', className)}
    >
      <Heading level={2} className="text-base font-semibold text-am-foreground">
        Resumo do pedido
      </Heading>

      <List className="divide-y divide-am-border">
        {items.map((item) => (
          <ListItem
            key={item.id}
            className="flex items-center justify-between gap-3 py-3 first:pt-0"
          >
            <Box className="min-w-0 flex-1">
              <Text truncate variant="body-small" className="font-medium text-am-foreground">
                {item.name}
              </Text>
              <Text variant="caption">
                {item.price}
              </Text>
            </Box>

            {onQuantityChange ? (
              <Inline space={1.5} wrap={false}>
                <button
                  type="button"
                  onClick={() => onQuantityChange(item.id, Math.max(0, item.quantity - 1))}
                  aria-label={`Diminuir quantidade de ${item.name}`}
                  className="inline-flex size-7 items-center justify-center rounded-am-sm border border-am-border bg-am-surface-muted text-am-foreground hover:bg-am-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                >
                  <Minus aria-hidden="true" className="size-3.5" />
                </button>
                <Span className="w-6 text-center text-xs font-semibold">
                  {item.quantity}
                </Span>
                <button
                  type="button"
                  onClick={() => onQuantityChange(item.id, item.quantity + 1)}
                  aria-label={`Aumentar quantidade de ${item.name}`}
                  className="inline-flex size-7 items-center justify-center rounded-am-sm border border-am-border bg-am-surface-muted text-am-foreground hover:bg-am-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                >
                  <Plus aria-hidden="true" className="size-3.5" />
                </button>
              </Inline>
            ) : (
              <Span className="text-xs leading-4 font-medium text-am-muted">
                {item.quantity}x
              </Span>
            )}
          </ListItem>
        ))}
      </List>

      {onApplyCoupon ? (
        <form onSubmit={handleCouponSubmit} className="flex items-end gap-2">
          <Input
            label="Cupom de desconto"
            hideLabel
            placeholder="Cupom de desconto"
            value={coupon}
            onChange={(event) => setCoupon(event.target.value)}
            prefix={<Tag aria-hidden="true" className="size-4" />}
            containerClassName="flex-1"
          />
          <Button type="submit" variant="secondary" size="md">
            Aplicar
          </Button>
        </form>
      ) : null}

      <DescriptionList className="flex flex-col gap-2 border-t border-am-border pt-3 text-sm">
        <Stack direction="row" align="center" justify="between" className="text-am-muted">
          <DescriptionTerm>Subtotal</DescriptionTerm>
          <DescriptionDetails>{subtotal}</DescriptionDetails>
        </Stack>
        {discount ? (
          <Stack direction="row" align="center" justify="between" className="text-am-success">
            <DescriptionTerm>Desconto</DescriptionTerm>
            <DescriptionDetails>{discount}</DescriptionDetails>
          </Stack>
        ) : null}
        {shipping ? (
          <Stack direction="row" align="center" justify="between" className="text-am-muted">
            <DescriptionTerm>Entrega</DescriptionTerm>
            <DescriptionDetails>{shipping}</DescriptionDetails>
          </Stack>
        ) : null}
        <Stack
          direction="row"
          align="center"
          justify="between"
          className="border-t border-am-border pt-2 text-base font-bold text-am-foreground"
        >
          <DescriptionTerm>Total</DescriptionTerm>
          <DescriptionDetails>{total}</DescriptionDetails>
        </Stack>
      </DescriptionList>

      {onCheckout ? (
        <Button fullWidth onClick={onCheckout}>
          Finalizar pedido
        </Button>
      ) : null}
    </Region>
  )
}
