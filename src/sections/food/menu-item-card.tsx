import { Clock, Minus, Plus, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { IconButton } from '../../components/icon-button/icon-button'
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
  /** Display name of the dish, snack, pizza, beverage, or bowl. */
  name: string
  /** Short description of ingredients, tasting notes, or preparation. */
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
  /** Beverage or portion volume label (e.g. "750 ml", "350 ml"). */
  volume?: string
  /** Marks age-restricted items (e.g. alcoholic beverages) with an "18+" badge. */
  ageRestricted?: boolean
  /** Whether the item is currently available for ordering (defaults to `true`). */
  available?: boolean
  /** Optional dietary or highlight tags. */
  tags?: readonly string[]
  /** Optional featured badge shown on the card. */
  badge?: string
  /** Card layout orientation: `'vertical'` for showcase grids, `'horizontal'` for scannable web menus. */
  layout?: 'vertical' | 'horizontal'
  /** Callback invoked when adding the item to the cart. */
  onAddToCart?: (item: { id: string; name: string; unitPrice: number }) => void
  className?: string
}

/**
 * Shared food and beverage menu item card with vertical/horizontal layouts and `CartProvider` synchronization.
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
  volume,
  ageRestricted = false,
  available = true,
  tags,
  badge,
  layout = 'vertical',
  onAddToCart,
  className,
}: MenuItemCardProps) {
  const cart = useCart()
  const formattedPrice = price ?? brlFormatter.format(unitPrice)
  const cartEntry = cart?.items.find((entry) => entry.id === id)
  const subtitle = [volume, prepTime].filter(Boolean).join(' • ') || undefined

  const handleAdd = () => {
    if (!available) return
    cart?.addItem({
      id,
      name,
      price: unitPrice,
      subtitle,
    })
    onAddToCart?.({ id, name, unitPrice })
  }

  const handleDecrement = () => {
    if (!available || !cartEntry) return
    cart?.updateQuantity(id, cartEntry.quantity - 1)
  }

  const renderAction = (buttonSize: 'sm' | 'md') => {
    if (!available) {
      return (
        <Button size={buttonSize} variant="secondary" disabled>
          Esgotado
        </Button>
      )
    }

    if (cartEntry && cartEntry.quantity > 0) {
      return (
        <Inline align="center" space={1.5}>
          <IconButton
            size="sm"
            variant="secondary"
            label={`Diminuir quantidade de ${name}`}
            icon={<Minus aria-hidden="true" className="size-3.5" />}
            onClick={handleDecrement}
          />
          <Span
            aria-label={`Quantidade de ${name}: ${cartEntry.quantity}`}
            className="min-w-6 text-center text-sm font-semibold text-am-foreground"
          >
            {cartEntry.quantity}
          </Span>
          <IconButton
            size="sm"
            variant="primary"
            label={`Aumentar quantidade de ${name}`}
            icon={<Plus aria-hidden="true" className="size-3.5" />}
            onClick={handleAdd}
          />
        </Inline>
      )
    }

    return (
      <Button
        size={buttonSize}
        onClick={handleAdd}
        startIcon={<ShoppingBag aria-hidden="true" className="size-4" />}
      >
        Adicionar
      </Button>
    )
  }

  const renderMetadataBadges = () => {
    if (!ageRestricted && !volume && !(!available && layout === 'horizontal')) {
      return null
    }

    return (
      <Inline align="center" space={1.5} className="flex-wrap">
        {ageRestricted ? (
          <Badge tone="warning" appearance="solid">
            18+
          </Badge>
        ) : null}
        {volume ? <Badge tone="neutral">{volume}</Badge> : null}
        {!available && layout === 'horizontal' ? <Badge tone="danger">Esgotado</Badge> : null}
      </Inline>
    )
  }

  if (layout === 'horizontal') {
    return (
      <Card
        className={cn(
          'h-full min-w-0 justify-between transition-colors hover:border-am-muted',
          !available && 'opacity-75',
          className,
        )}
      >
        <Card.Content className="flex h-full flex-col justify-between gap-4 p-4">
          <Box className="flex flex-row items-start justify-between gap-4">
            <Stack space={1.5} className="min-w-0 flex-1">
              <Inline align="center" space={2} className="flex-wrap">
                {badge ? (
                  <Badge tone="primary" appearance="solid">
                    {badge}
                  </Badge>
                ) : null}
                {renderMetadataBadges()}
                {prepTime ? (
                  <Badge tone="neutral">
                    <Clock aria-hidden="true" className="size-3" />
                    <Span>{prepTime}</Span>
                  </Badge>
                ) : null}
              </Inline>

              <Heading
                level={3}
                className="text-base leading-snug font-semibold text-am-foreground"
              >
                {name}
              </Heading>

              {description ? (
                <Text variant="caption" className="line-clamp-2 text-am-muted">
                  {description}
                </Text>
              ) : null}

              {tags && tags.length > 0 ? (
                <List className="flex flex-wrap gap-1.5 pt-0.5">
                  {tags.map((tag) => (
                    <ListItem key={tag}>
                      <Badge tone="neutral">{tag}</Badge>
                    </ListItem>
                  ))}
                </List>
              ) : null}
            </Stack>

            <Box className="relative size-24 shrink-0 overflow-hidden rounded-am-md bg-am-surface-muted sm:size-28">
              {imageUrl ? (
                <Card.Media
                  src={imageUrl}
                  alt={imageAlt ?? name}
                  aspectRatio="1/1"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full"
                />
              ) : (
                <Stack
                  space={0}
                  align="center"
                  justify="center"
                  className="h-full w-full text-am-muted"
                >
                  <UtensilsCrossed aria-hidden="true" className="size-7" />
                </Stack>
              )}
            </Box>
          </Box>

          <Inline
            align="center"
            space={3}
            className="w-full justify-between border-t border-am-border pt-3"
          >
            <Stack space={0} className="min-w-0">
              {originalPrice ? (
                <Span className="whitespace-nowrap text-xs leading-4 text-am-muted line-through">
                  {originalPrice}
                </Span>
              ) : null}
              <Span className="whitespace-nowrap text-base font-bold text-am-foreground">
                {formattedPrice}
              </Span>
            </Stack>

            <Box className="shrink-0">{renderAction('sm')}</Box>
          </Inline>
        </Card.Content>
      </Card>
    )
  }

  return (
    <Card className={cn('h-full min-w-0 justify-between', !available && 'opacity-75', className)}>
      <Card.MediaFrame
        topLeft={
          badge || ageRestricted ? (
            <Inline align="center" space={1.5}>
              {badge ? (
                <Badge tone="primary" appearance="solid">
                  {badge}
                </Badge>
              ) : null}
              {ageRestricted ? (
                <Badge tone="warning" appearance="solid">
                  18+
                </Badge>
              ) : null}
            </Inline>
          ) : undefined
        }
        topRight={
          prepTime || volume ? (
            <Inline align="center" space={1.5}>
              {volume ? <Badge tone="neutral">{volume}</Badge> : null}
              {prepTime ? (
                <Badge tone="neutral">
                  <Clock aria-hidden="true" className="size-3" />
                  <Span>{prepTime}</Span>
                </Badge>
              ) : null}
            </Inline>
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

        <Inline align="end" space={3} className="justify-between border-t border-am-border pt-4">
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

          <Box className="shrink-0">{renderAction('md')}</Box>
        </Inline>
      </Card.Content>
    </Card>
  )
}
