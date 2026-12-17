import { Clock, Search, ShoppingBag, Star, X } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { CartButton } from '../../components/cart-button/cart-button'
import { EmptyState } from '../../components/empty-state/empty-state'
import { IconButton } from '../../components/icon-button/icon-button'
import { Input } from '../../components/input/input'
import { cn } from '../../lib/cn'
import {
  Box,
  Grid,
  Heading,
  Inline,
  LandmarkHeader,
  List,
  ListItem,
  Nav,
  Region,
  Span,
  Stack,
  Text,
  VisuallyHidden,
} from '../../primitives'
import { useCart } from '../../providers'
import { MenuItemCard, type MenuItemCardProps } from './menu-item-card'

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export interface WebMenuCategory {
  /** Unique category identifier used for filtering and section anchoring. */
  id: string
  /** Category display label (e.g. "Vinhos Tintos", "Burgers Artesanais"). */
  label: string
  /** Optional short description shown below the category heading. */
  description?: string
  /** Menu items belonging to this category. */
  items: readonly MenuItemCardProps[]
  /** Optional custom builder or upsell slot rendered at the end of this category section. */
  extrasSlot?: ReactNode
}

export interface WebMenuCatalogProps {
  /** Storefront name displayed in the catalog header. */
  storeName: string
  /** Short storefront description, cuisine type, or specialty. */
  storeDescription?: string
  /** Formatted rating summary (e.g. "4.9 (420+)"). */
  rating?: string
  /** Estimated delivery or pickup time (e.g. "25-35 min"). */
  deliveryTime?: string
  /** Minimum order label (e.g. "Pedido mín. R$ 25,00"). */
  minOrder?: string
  /** Whether the store is currently open for orders (defaults to `true`). */
  isOpen?: boolean
  /** Categorized menu sections. */
  categories: readonly WebMenuCategory[]
  /** Placeholder text for the menu search input. */
  searchPlaceholder?: string
  /** Accessible title for the cart button popover. */
  cartTitle?: string
  /** Optional callback triggered when clicking checkout inside the cart popover. */
  onCheckout?: () => void
  /** Optional custom section rendered below the categorized menu (e.g. PizzaBuilder, AcaiBuilder, TableReservationCard). */
  extrasSlot?: ReactNode
  className?: string
}

/**
 * Full-featured, searchable, category-filtered web menu catalog for restaurants,
 * snack bars, pizzerias, acai shops, and wine cellars (`adega`), synced with `CartProvider`.
 */
export function WebMenuCatalog({
  storeName,
  storeDescription,
  rating,
  deliveryTime,
  minOrder,
  isOpen = true,
  categories,
  searchPlaceholder = 'Buscar pratos, bebidas ou ingredientes...',
  cartTitle = 'Sacola',
  onCheckout,
  extrasSlot,
  className,
}: WebMenuCatalogProps) {
  const cart = useCart()
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredCategories = useMemo(() => {
    return categories
      .filter((category) => selectedCategoryId === 'all' || category.id === selectedCategoryId)
      .map((category) => {
        if (!normalizedQuery) {
          return category
        }

        const matchingItems = category.items.filter((item) => {
          const haystack = [
            item.name,
            item.description,
            item.volume,
            ...(item.tags ?? []),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()

          return haystack.includes(normalizedQuery)
        })

        return {
          ...category,
          items: matchingItems,
        }
      })
      .filter((category) => category.items.length > 0 || (Boolean(category.extrasSlot) && !normalizedQuery))
  }, [categories, normalizedQuery, selectedCategoryId])

  const totalMatchingItems = useMemo(
    () => filteredCategories.reduce((sum, category) => sum + category.items.length, 0),
    [filteredCategories],
  )

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedCategoryId('all')
  }

  return (
    <Stack space={6} className={cn('w-full min-w-0', className)}>
      <LandmarkHeader
        padding={5}
        background="surface"
        radius="lg"
        border
        className="shadow-am-sm"
      >
        <Stack space={4}>
          <Inline align="start" space={4} className="justify-between">
            <Stack space={1.5} className="min-w-0 flex-1">
              <Inline align="center" space={2.5} className="flex-wrap">
                <Heading level={1} className="text-xl font-bold text-am-foreground sm:text-2xl">
                  {storeName}
                </Heading>
                <Badge tone={isOpen ? 'success' : 'danger'} appearance="solid">
                  {isOpen ? 'Aberto agora' : 'Fechado'}
                </Badge>
              </Inline>

              {storeDescription ? (
                <Text variant="body" className="text-sm text-am-muted">
                  {storeDescription}
                </Text>
              ) : null}

              {rating || deliveryTime || minOrder ? (
                <Inline align="center" space={3} className="flex-wrap pt-1 text-xs text-am-muted">
                  {rating ? (
                    <Inline align="center" space={1}>
                      <Star aria-hidden="true" className="size-3.5 text-am-warning" />
                      <Span className="font-medium text-am-foreground">{rating}</Span>
                    </Inline>
                  ) : null}
                  {deliveryTime ? (
                    <Inline align="center" space={1}>
                      <Clock aria-hidden="true" className="size-3.5" />
                      <Span>{deliveryTime}</Span>
                    </Inline>
                  ) : null}
                  {minOrder ? (
                    <Inline align="center" space={1}>
                      <ShoppingBag aria-hidden="true" className="size-3.5" />
                      <Span>{minOrder}</Span>
                    </Inline>
                  ) : null}
                </Inline>
              ) : null}
            </Stack>

            <Box className="shrink-0">
              <CartButton
                title={cartTitle}
                items={
                  cart?.items.map((item) => ({
                    id: item.id,
                    name: item.name,
                    price: brlFormatter.format(item.price),
                    quantity: item.quantity,
                    subtitle: item.subtitle,
                  })) ?? []
                }
                total={cart ? brlFormatter.format(cart.subtotal) : undefined}
                onQuantityChange={(id, quantity) => cart?.updateQuantity(id, quantity)}
                onRemoveItem={(id) => cart?.removeItem(id)}
                onCheckout={onCheckout}
              />
            </Box>
          </Inline>

          <Stack space={3} className="border-t border-am-border pt-4">
            <Inline align="center" space={2}>
              <Input
                label="Buscar no cardápio"
                hideLabel
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={searchPlaceholder}
                prefix={<Search aria-hidden="true" className="size-4" />}
                containerClassName="flex-1"
              />
              {searchQuery.length > 0 ? (
                <IconButton
                  size="md"
                  variant="secondary"
                  label="Limpar busca"
                  icon={<X aria-hidden="true" className="size-4" />}
                  onClick={() => setSearchQuery('')}
                />
              ) : null}
            </Inline>

            <Nav aria-label="Categorias do cardápio">
              <List className="flex flex-wrap gap-2">
                <ListItem>
                  <Button
                    size="sm"
                    variant={selectedCategoryId === 'all' ? 'primary' : 'secondary'}
                    aria-pressed={selectedCategoryId === 'all'}
                    onClick={() => setSelectedCategoryId('all')}
                  >
                    Todos
                  </Button>
                </ListItem>
                {categories.map((category) => (
                  <ListItem key={category.id}>
                    <Button
                      size="sm"
                      variant={selectedCategoryId === category.id ? 'primary' : 'secondary'}
                      aria-pressed={selectedCategoryId === category.id}
                      onClick={() => setSelectedCategoryId(category.id)}
                    >
                      {category.label}
                    </Button>
                  </ListItem>
                ))}
              </List>
            </Nav>
          </Stack>
        </Stack>
      </LandmarkHeader>

      <VisuallyHidden aria-live="polite">
        {totalMatchingItems === 1
          ? '1 item encontrado no cardápio'
          : `${totalMatchingItems} itens encontrados no cardápio`}
      </VisuallyHidden>

      {filteredCategories.length === 0 ? (
        <EmptyState
          icon={<Search aria-hidden="true" className="size-6" />}
          title="Nenhum item encontrado"
          description="Tente buscar por outro termo ou limpe os filtros para ver todo o cardápio."
          action={
            <Button variant="secondary" onClick={handleResetFilters}>
              Limpar filtros
            </Button>
          }
        />
      ) : (
        <Stack space={8}>
          {filteredCategories.map((category) => (
            <Region key={category.id} aria-labelledby={`category-heading-${category.id}`}>
              <Stack space={4}>
                <Stack space={1}>
                  <Heading
                    id={`category-heading-${category.id}`}
                    level={2}
                    className="text-lg font-bold text-am-foreground"
                  >
                    {category.label}
                  </Heading>
                  {category.description ? (
                    <Text variant="caption" className="text-am-muted">
                      {category.description}
                    </Text>
                  ) : null}
                </Stack>

                {category.items.length > 0 ? (
                  <Grid columns={{ mobile: 1, desktop: 2 }} space={4}>
                    {category.items.map((item) => (
                      <MenuItemCard key={item.id} {...item} layout="horizontal" />
                    ))}
                  </Grid>
                ) : null}

                {category.extrasSlot ? <Box className="pt-2">{category.extrasSlot}</Box> : null}
              </Stack>
            </Region>
          ))}
        </Stack>
      )}

      {extrasSlot ? (
        <Region aria-label="Personalização e serviços adicionais">
          {extrasSlot}
        </Region>
      ) : null}
    </Stack>
  )
}
