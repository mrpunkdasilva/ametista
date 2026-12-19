import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '../../components/button/button'
import { Drawer } from '../../components/drawer/drawer'
import { EmptyState } from '../../components/empty-state/empty-state'
import { IconButton } from '../../components/icon-button/icon-button'
import { cn } from '../../lib/cn'
import { Box, Inline, List, ListItem, Span, Stack, Text } from '../../primitives'
import { useCart } from '../../providers'

export interface CartDrawerItem {
  id: string
  name: string
  quantity: number
  price: number | string
  subtitle?: string
}

export interface CartDrawerProps {
  /** Line items to display when used standalone or overriding `CartProvider`. */
  items?: readonly CartDrawerItem[]
  /** Controlled open state of the drawer. */
  open?: boolean
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean
  /** Callback fired when the drawer open state changes. */
  onOpenChange?: (open: boolean) => void
  /** Optional trigger element rendered by `Drawer`. */
  trigger?: ReactNode
  /** Slide-in edge of the drawer. */
  side?: 'bottom' | 'right'
  /** Drawer heading title. */
  title?: string
  /** Optional drawer subtitle/description. */
  description?: string
  /** Title shown in the empty state when the cart has no items. */
  emptyTitle?: string
  /** Description shown in the empty state when the cart has no items. */
  emptyDescription?: string
  /** Optional action rendered inside the empty state. */
  emptyAction?: ReactNode
  /** Label for the primary checkout button. */
  checkoutLabel?: string
  /** Label for the subtotal row. */
  subtotalLabel?: string
  /** Optional pre-formatted subtotal override. */
  subtotal?: string
  /** Custom currency formatter used for numeric prices and subtotals. */
  formatCurrency?: (value: number) => string
  /** Callback fired when an item's quantity is changed. */
  onQuantityChange?: (id: string, quantity: number) => void
  /** Callback fired when an item is removed. */
  onRemoveItem?: (id: string) => void
  /** Callback fired when the checkout button is clicked. */
  onCheckout?: () => void
  className?: string
}

const defaultFormatCurrency = (value: number): string =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

/**
 * Pharmacy shopping bag drawer that syncs automatically with `CartProvider`
 * while also supporting standalone controlled or uncontrolled usage.
 */
export function CartDrawer({
  items: controlledItems,
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  side = 'right',
  title = 'Sacola',
  description,
  emptyTitle = 'Sua sacola está vazia',
  emptyDescription = 'Adicione medicamentos ou produtos para continuar.',
  emptyAction,
  checkoutLabel = 'Finalizar pedido',
  subtotalLabel = 'Subtotal',
  subtotal: subtotalOverride,
  formatCurrency = defaultFormatCurrency,
  onQuantityChange,
  onRemoveItem,
  onCheckout,
  className,
}: CartDrawerProps) {
  const cart = useCart()
  const resolvedItems: readonly CartDrawerItem[] = controlledItems ?? cart?.items ?? []

  const handleQuantityChange = (id: string, quantity: number) => {
    if (onQuantityChange) {
      onQuantityChange(id, quantity)
      return
    }
    cart?.updateQuantity(id, quantity)
  }

  const handleRemoveItem = (id: string) => {
    if (onRemoveItem) {
      onRemoveItem(id)
      return
    }
    cart?.removeItem(id)
  }

  const computedNumericSubtotal = resolvedItems.reduce((sum, item) => {
    if (typeof item.price === 'number') {
      return sum + item.price * item.quantity
    }
    return sum
  }, 0)

  const hasNumericPrices = resolvedItems.some((item) => typeof item.price === 'number')
  const resolvedSubtotal =
    subtotalOverride ??
    (controlledItems === undefined && cart
      ? formatCurrency(cart.subtotal)
      : hasNumericPrices
        ? formatCurrency(computedNumericSubtotal)
        : undefined)

  const totalCount = resolvedItems.reduce((sum, item) => sum + item.quantity, 0)
  const resolvedDescription =
    description ??
    (totalCount > 0 ? `${totalCount} ${totalCount === 1 ? 'item' : 'itens'} na sacola` : undefined)

  const canAdjustQuantity = Boolean(onQuantityChange || (controlledItems === undefined && cart))
  const canRemove = Boolean(onRemoveItem || (controlledItems === undefined && cart))

  const footer =
    resolvedItems.length > 0 ? (
      <Stack space={3} className="w-full border-t border-am-border pt-4">
        {resolvedSubtotal ? (
          <Inline space={2} align="center" wrap={false} className="justify-between">
            <Text variant="body-small" color="muted">
              {subtotalLabel}
            </Text>
            <Span className="text-base font-bold text-am-foreground">{resolvedSubtotal}</Span>
          </Inline>
        ) : null}
        <Button fullWidth onClick={onCheckout}>
          {checkoutLabel}
        </Button>
      </Stack>
    ) : undefined

  return (
    <Drawer
      title={title}
      description={resolvedDescription}
      trigger={trigger}
      footer={footer}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      side={side}
      className={cn(className)}
    >
      {resolvedItems.length === 0 ? (
        <EmptyState
          compact
          icon={<ShoppingBag aria-hidden="true" className="size-5" />}
          title={emptyTitle}
          description={emptyDescription}
          action={emptyAction}
        />
      ) : (
        <List aria-label={title} className="flex flex-col gap-3">
          {resolvedItems.map((item) => {
            const formattedPrice =
              typeof item.price === 'number' ? formatCurrency(item.price) : item.price

            return (
              <ListItem
                key={item.id}
                padding={3}
                radius="md"
                border
                background="muted"
                className="flex items-start justify-between gap-3"
              >
                <Stack space={1} className="min-w-0 flex-1">
                  <Text truncate variant="body-small" className="font-medium text-am-foreground">
                    {item.name}
                  </Text>
                  {item.subtitle ? (
                    <Text truncate variant="caption" color="muted">
                      {item.subtitle}
                    </Text>
                  ) : null}
                  <Span className="text-xs font-semibold text-am-primary">{formattedPrice}</Span>
                </Stack>

                <Inline space={1.5} align="center" wrap={false} className="shrink-0">
                  {canAdjustQuantity ? (
                    <Inline space={1} align="center" wrap={false}>
                      <IconButton
                        label={`Diminuir quantidade de ${item.name}`}
                        icon={<Minus aria-hidden="true" className="size-3.5" />}
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          handleQuantityChange(item.id, Math.max(0, item.quantity - 1))
                        }
                      />
                      <Box className="flex min-w-6 justify-center">
                        <Span className="text-xs font-semibold text-am-foreground">
                          {item.quantity}
                        </Span>
                      </Box>
                      <IconButton
                        label={`Aumentar quantidade de ${item.name}`}
                        icon={<Plus aria-hidden="true" className="size-3.5" />}
                        variant="secondary"
                        size="sm"
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      />
                    </Inline>
                  ) : (
                    <Span className="text-xs font-medium text-am-muted">{item.quantity}x</Span>
                  )}

                  {canRemove ? (
                    <IconButton
                      label={`Remover ${item.name}`}
                      icon={<Trash2 aria-hidden="true" className="size-3.5" />}
                      variant="tertiary"
                      size="sm"
                      onClick={() => handleRemoveItem(item.id)}
                    />
                  ) : null}
                </Inline>
              </ListItem>
            )
          })}
        </List>
      )}
    </Drawer>
  )
}
