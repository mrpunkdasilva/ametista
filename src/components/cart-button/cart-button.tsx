import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { BagIcon, MinusIcon, PlusIcon, TrashIcon } from '../icon'
import { cn } from '../../lib/cn'
import { Box, Inline, List, ListItem, Text, Span } from '../../primitives'
import { Button } from '../button/button'
import { IconButton } from '../icon-button/icon-button'

export interface CartButtonItem {
  id: string
  name: string
  quantity: number
  price: string
  subtitle?: string
}

export interface CartButtonProps {
  items?: readonly CartButtonItem[]
  total?: string
  title?: string
  emptyMessage?: string
  checkoutLabel?: string
  label?: string
  align?: 'start' | 'center' | 'end'
  onQuantityChange?: (id: string, quantity: number) => void
  onRemoveItem?: (id: string) => void
  onCheckout?: () => void
  className?: string
}

/**
 * Isolated shopping bag button with item counter badge and interactive cart popover.
 */
export function CartButton({
  items = [],
  total,
  title = 'Sacola',
  emptyMessage = 'Sua sacola está vazia.',
  checkoutLabel = 'Finalizar pedido',
  label,
  align = 'end',
  onQuantityChange,
  onRemoveItem,
  onCheckout,
  className,
}: CartButtonProps) {
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const resolvedLabel =
    label ?? (totalCount > 0 ? `${title} (${totalCount} ${totalCount === 1 ? 'item' : 'itens'})` : title)

  return (
    <PopoverPrimitive.Root>
      <Box className={cn('relative inline-flex', className)}>
        <PopoverPrimitive.Trigger
          render={
            <IconButton
              label={resolvedLabel}
              variant="tertiary"
              icon={<BagIcon aria-hidden="true" className="size-5" />}
            />
          }
        />
        {totalCount > 0 ? (
          <Span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 right-1 inline-flex min-w-4 items-center justify-center rounded-am-full bg-am-primary px-1 text-[10px] leading-4 font-bold text-am-primary-fg"
          >
            {totalCount > 99 ? '99+' : totalCount}
          </Span>
        ) : null}
      </Box>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner align={align} sideOffset={8} className="z-50">
          <PopoverPrimitive.Popup className="w-[min(24rem,calc(100vw-2rem))] rounded-am-lg border border-am-border bg-am-surface p-4 text-am-foreground shadow-am-md">
            <Inline space={2} align="center" wrap={false} className="justify-between">
              <PopoverPrimitive.Title className="text-base font-semibold">
                {title}
              </PopoverPrimitive.Title>
              <Span className="text-xs font-medium text-am-muted">
                {totalCount} {totalCount === 1 ? 'item' : 'itens'}
              </Span>
            </Inline>

            {items.length > 0 ? (
              <>
                <List className="mt-3 flex max-h-64 flex-col gap-2 overflow-y-auto">
                  {items.map((item) => (
                    <ListItem
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-am-md border border-am-border bg-am-surface-muted/50 p-2.5"
                    >
                      <Box className="min-w-0 flex-1">
                        <Text truncate color="foreground" className="text-sm font-medium">
                          {item.name}
                        </Text>
                        {item.subtitle ? (
                          <Text truncate color="muted" className="text-xs">
                            {item.subtitle}
                          </Text>
                        ) : null}
                        <Text color="primary" className="mt-0.5 text-xs font-semibold">
                          {item.price}
                        </Text>
                      </Box>

                      <Inline space={1} align="center" wrap={false} className="shrink-0">
                        {onQuantityChange ? (
                          <>
                            <IconButton
                              label={`Diminuir quantidade de ${item.name}`}
                              size="sm"
                              variant="tertiary"
                              onClick={() =>
                                item.quantity <= 1
                                  ? onRemoveItem?.(item.id)
                                  : onQuantityChange(item.id, item.quantity - 1)
                              }
                              icon={<MinusIcon aria-hidden="true" className="size-3.5" />}
                            />
                            <Span className="min-w-5 text-center text-xs font-semibold text-am-foreground">
                              {item.quantity}
                            </Span>
                            <IconButton
                              label={`Aumentar quantidade de ${item.name}`}
                              size="sm"
                              variant="tertiary"
                              onClick={() => onQuantityChange(item.id, item.quantity + 1)}
                              icon={<PlusIcon aria-hidden="true" className="size-3.5" />}
                            />
                          </>
                        ) : (
                          <Span className="text-xs font-medium text-am-muted">
                            {item.quantity}x
                          </Span>
                        )}
                        {onRemoveItem ? (
                          <IconButton
                            label={`Remover ${item.name}`}
                            size="sm"
                            variant="tertiary"
                            onClick={() => onRemoveItem(item.id)}
                            icon={<TrashIcon aria-hidden="true" className="size-3.5 text-am-danger" />}
                          />
                        ) : null}
                      </Inline>
                    </ListItem>
                  ))}
                </List>

                {total ? (
                  <Inline
                    align="center"
                    wrap={false}
                    className="mt-3 justify-between border-t border-am-border pt-3 text-sm"
                  >
                    <Span className="text-sm font-medium text-am-muted">
                      Total
                    </Span>
                    <Span className="text-base font-bold text-am-foreground">
                      {total}
                    </Span>
                  </Inline>
                ) : null}

                {onCheckout ? (
                  <Button
                    variant="primary"
                    size="md"
                    onClick={onCheckout}
                    className="mt-3 w-full"
                  >
                    {checkoutLabel}
                  </Button>
                ) : null}
              </>
            ) : (
              <Text color="muted" className="mt-3 py-6 text-center text-sm">
                {emptyMessage}
              </Text>
            )}
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}
