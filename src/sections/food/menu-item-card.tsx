import { Clock, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { cn } from '../../lib/cn'
import { Box, Heading, Inline, List, ListItem, Span, Stack, Text } from '../../primitives'
import { useCart } from '../../providers'

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export interface MenuItemCardProps {
  /** Unique identifier of the menu item. */
  id: string
  /** Display name of the dish, snack, pizza, or bowl. */
  name: string
  /** Short description of ingredients or preparation. */
  description?: string
  /** Formatted display price (defaults to BRL-formatted `unitPrice`). */
  price?: string
  /** Numeric unit price used when syncing with `CartProvider`. */
  unitPrice: number
  /** Optional formatted original price before discount. */
  originalPrice?: string
  /** Optional product image URL. */
  imageUrl?: string
  /** Accessible alternative text for the image. */
  imageAlt?: string
  /** Estimated preparation time label (e.g. "15-20 min"). */
  prepTime?: string
  /** Optional dietary or highlight tags. */
  tags?: readonly string[]
  /** Optional featured badge shown over the media frame. */
  badge?: string
  /** Callback invoked when adding the item to the cart. */
  onAddToCart?: (item: { id: string; name: string; unitPrice: number }) => void
  className?: string
}

/**
 * Shared food and gastronomy menu item card with optional `CartProvider` synchronization.
 */
export function MenuItemCard({
  id,
  name,
  description,
  price,
  unitPrice,
  originalPrice,
  imageUrl,
  imageAlt,
  prepTime,
  tags,
  badge,
  onAddToCart,
  className,
}: MenuItemCardProps) {
  const cart = useCart()
  const formattedPrice = price ?? brlFormatter.format(unitPrice)
  const cartEntry = cart?.items.find((entry) => entry.id === id)

  const handleAdd = () => {
    cart?.addItem({
      id,
      name,
      price: unitPrice,
      subtitle: prepTime,
    })
    onAddToCart?.({ id, name, unitPrice })
  }

  return (
    <Card className={cn('h-full min-w-0 justify-between', className)}>
      <Card.MediaFrame
        topLeft={
          badge ? (
            <Badge tone="primary" appearance="solid">
              {badge}
            </Badge>
          ) : undefined
        }
        topRight={
          prepTime ? (
            <Badge tone="neutral">
              <Clock aria-hidden="true" className="size-3" />
              <Span>{prepTime}</Span>
            </Badge>
          ) : undefined
        }
        className="flex h-48 items-center justify-center bg-am-surface-muted"
      >
        {imageUrl ? (
          <Card.Media
            src={imageUrl}
            alt={imageAlt ?? name}
            aspectRatio="auto"
            loading="lazy"
            decoding="async"
            className="h-full w-full"
          />
        ) : (
          <Stack space={2} align="center" justify="center" className="text-am-muted">
            <UtensilsCrossed aria-hidden="true" className="size-10" />
          </Stack>
        )}
      </Card.MediaFrame>

      <Card.Content className="flex flex-1 flex-col justify-between gap-4 p-5">
        <Stack space={2.5}>
          <Stack space={1}>
            <Heading level={3} className="text-base leading-snug font-semibold text-am-foreground">
              {name}
            </Heading>
            {description ? (
              <Text variant="caption" className="line-clamp-2 text-am-muted">
                {description}
              </Text>
            ) : null}
          </Stack>

          {tags && tags.length > 0 ? (
            <List className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <ListItem key={tag}>
                  <Badge tone="neutral">{tag}</Badge>
                </ListItem>
              ))}
            </List>
          ) : null}
        </Stack>

        <Inline
          align="end"
          space={3}
          className="justify-between border-t border-am-border pt-4"
        >
          <Stack space={0} className="min-w-0">
            {originalPrice ? (
              <Span className="whitespace-nowrap text-xs leading-4 text-am-muted line-through">
                {originalPrice}
              </Span>
            ) : null}
            <Span className="whitespace-nowrap text-lg font-bold text-am-foreground">
              {formattedPrice}
            </Span>
          </Stack>

          <Box className="shrink-0">
            <Button
              size="md"
              onClick={handleAdd}
              startIcon={<ShoppingBag aria-hidden="true" className="size-4" />}
            >
              {cartEntry ? `Adicionar (${cartEntry.quantity})` : 'Adicionar'}
            </Button>
          </Box>
        </Inline>
      </Card.Content>
    </Card>
  )
}
