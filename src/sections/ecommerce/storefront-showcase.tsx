import {
  ArrowLeftRight,
  Eye,
  Heart,
  LayoutGrid,
  List as ListIcon,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card, CardContent, CardFooter, CardMedia } from '../../components/card/card'
import { CartButton, type CartButtonItem } from '../../components/cart-button/cart-button'
import { Combobox, type ComboboxOption } from '../../components/combobox/combobox'
import { Divider } from '../../components/divider/divider'
import { Rating } from '../../components/rating/rating'
import { Select } from '../../components/select/select'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import {
  Article,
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
} from '../../primitives'
import { useCart } from '../../providers'

export interface StorefrontDepartment {
  id: string
  label: string
  subcategories?: readonly string[]
}

export interface StorefrontSearchSuggestion {
  id: string
  label: string
  kind: 'recent' | 'category' | 'product'
  price?: string
  category?: string
}

export interface StorefrontHeaderProps {
  /** Brand or store name shown in the header. */
  brandName?: string
  /** Top announcement bar message. */
  announcement?: string
  /** Department links with optional subcategories. */
  departments?: readonly StorefrontDepartment[]
  /** Currently active department id. */
  activeDepartmentId?: string
  /** Callback fired when a department or subcategory is selected. */
  onSelectDepartment?: (departmentId: string, subcategory?: string) => void
  /** Autocomplete search suggestions (recent terms, categories, products). */
  searchSuggestions?: readonly StorefrontSearchSuggestion[]
  /** Search input placeholder. */
  searchPlaceholder?: string
  /** Callback fired when a search suggestion is chosen. */
  onSearchSelect?: (value: string) => void
  /** Fallback cart items when not wrapped in CartProvider. */
  cartItems?: readonly CartButtonItem[]
  /** Callback fired when checkout is triggered from CartButton. */
  onCheckout?: () => void
  className?: string
}

function formatBrl(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/**
 * Storefront header featuring an announcement bar, department navigation with subcategories,
 * Combobox autocomplete search, and a CartProvider-connected bag trigger.
 */
export function StorefrontHeader({
  brandName = 'Ametista Store',
  announcement = 'Frete grátis acima de R$ 199 • 10% OFF no Pix',
  departments = [],
  activeDepartmentId,
  onSelectDepartment,
  searchSuggestions = [],
  searchPlaceholder = 'Buscar produtos, marcas ou categorias...',
  onSearchSelect,
  cartItems = [],
  onCheckout,
  className,
}: StorefrontHeaderProps) {
  const cart = useCart()
  const [selectedDept, setSelectedDept] = useControllableState<string>({
    value: activeDepartmentId,
    defaultValue: departments[0]?.id ?? '',
  })
  const [searchValue, setSearchValue] = useState('')

  const activeDepartment = useMemo(
    () => departments.find((dept) => dept.id === selectedDept),
    [departments, selectedDept],
  )

  const searchOptions = useMemo<ComboboxOption[]>(() => {
    const kindLabels: Record<StorefrontSearchSuggestion['kind'], string> = {
      recent: 'Busca recente',
      category: 'Categoria',
      product: 'Produto',
    }
    return searchSuggestions.map((item) => ({
      value: item.id,
      label: item.label,
      description: [kindLabels[item.kind], item.category, item.price].filter(Boolean).join(' • '),
    }))
  }, [searchSuggestions])

  const resolvedCartItems = useMemo<CartButtonItem[]>(() => {
    if (cart) {
      return cart.items.map((item) => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        price: formatBrl(item.price),
        subtitle: item.subtitle,
      }))
    }
    return [...cartItems]
  }, [cart, cartItems])

  const cartTotal = cart ? formatBrl(cart.subtotal) : undefined

  return (
    <LandmarkHeader className={cn('w-full border-b border-am-border bg-am-surface', className)}>
      <Stack space={0}>
        {announcement ? (
          <Box background="primary" paddingY={2} paddingX={4}>
            <Inline align="center" className="justify-center gap-2 text-center">
              <Sparkles aria-hidden="true" className="size-3.5 shrink-0" />
              <Text variant="caption" className="font-medium text-am-primary-fg">
                {announcement}
              </Text>
            </Inline>
          </Box>
        ) : null}

        <Box paddingX={4} paddingY={3}>
          <Stack space={3}>
            <Inline align="center" className="flex-wrap justify-between gap-4">
              <Inline align="center" className="gap-2">
                <Tag aria-hidden="true" className="size-5 text-am-primary" />
                <Heading level={2} variant="title-3">
                  {brandName}
                </Heading>
              </Inline>

              <Box className="min-w-[240px] flex-1 max-w-xl">
                <Combobox
                  label="Buscar no catálogo"
                  hideLabel
                  placeholder={searchPlaceholder}
                  options={searchOptions}
                  value={searchValue}
                  onValueChange={(value) => {
                    setSearchValue(value)
                    onSearchSelect?.(value)
                  }}
                />
              </Box>

              <CartButton
                items={resolvedCartItems}
                total={cartTotal}
                title="Sacola"
                label="Abrir sacola"
                onQuantityChange={cart ? (id, qty) => cart.updateQuantity(id, qty) : undefined}
                onRemoveItem={cart ? (id) => cart.removeItem(id) : undefined}
                onCheckout={onCheckout}
              />
            </Inline>

            {departments.length > 0 ? (
              <Nav aria-label="Departamentos da loja">
                <Stack space={2}>
                  <List className="flex flex-wrap gap-1.5">
                    {departments.map((dept) => {
                      const isActive = dept.id === selectedDept
                      return (
                        <ListItem key={dept.id}>
                          <Button
                            size="sm"
                            variant={isActive ? 'primary' : 'tertiary'}
                            aria-pressed={isActive}
                            onClick={() => {
                              setSelectedDept(dept.id)
                              onSelectDepartment?.(dept.id)
                            }}
                          >
                            {dept.label}
                          </Button>
                        </ListItem>
                      )
                    })}
                  </List>

                  {activeDepartment?.subcategories && activeDepartment.subcategories.length > 0 ? (
                    <List
                      aria-label={`Subcategorias de ${activeDepartment.label}`}
                      className="flex flex-wrap items-center gap-2 border-t border-am-border pt-2"
                    >
                      {activeDepartment.subcategories.map((sub) => (
                        <ListItem key={sub}>
                          <Button
                            size="sm"
                            variant="link"
                            onClick={() => onSelectDepartment?.(activeDepartment.id, sub)}
                          >
                            {sub}
                          </Button>
                        </ListItem>
                      ))}
                    </List>
                  ) : null}
                </Stack>
              </Nav>
            ) : null}
          </Stack>
        </Box>
      </Stack>
    </LandmarkHeader>
  )
}

export interface ProductSwatch {
  id: string
  label: string
  colorHex: string
  imageUrl?: string
}

export interface StorefrontProduct {
  id: string
  title: string
  category?: string
  imageUrl: string
  hoverImageUrl?: string
  imageAlt: string
  pixPrice: number
  installmentPrice: number
  installmentCount?: number
  originalPrice?: number
  badges?: readonly string[]
  swatches?: readonly ProductSwatch[]
  rating?: number
  reviewCount?: number
  freeShipping?: boolean
}

export interface ProductCardProps {
  product: StorefrontProduct
  layout?: 'grid' | 'list'
  wishlisted?: boolean
  defaultWishlisted?: boolean
  onWishlistToggle?: (productId: string, wishlisted: boolean) => void
  onCompare?: (product: StorefrontProduct) => void
  onQuickView?: (product: StorefrontProduct) => void
  onAddToCart?: (product: StorefrontProduct, swatchId?: string) => void
  className?: string
}

/**
 * Interactive product card with hover/focus image swap, color swatches, Pix vs. installment
 * pricing, wishlist toggle (`aria-pressed`), compare, quick view, and CartProvider sync.
 */
export function ProductCard({
  product,
  layout = 'grid',
  wishlisted,
  defaultWishlisted = false,
  onWishlistToggle,
  onCompare,
  onQuickView,
  onAddToCart,
  className,
}: ProductCardProps) {
  const cart = useCart()
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false)
  const [selectedSwatchId, setSelectedSwatchId] = useState(product.swatches?.[0]?.id)
  const [isWishlisted, setIsWishlisted] = useControllableState<boolean>({
    value: wishlisted,
    defaultValue: defaultWishlisted,
    onChange: (next) => onWishlistToggle?.(product.id, next),
  })

  const selectedSwatch = product.swatches?.find((s) => s.id === selectedSwatchId)
  const baseImage = selectedSwatch?.imageUrl ?? product.imageUrl
  const displayImage =
    isHoveredOrFocused && product.hoverImageUrl ? product.hoverImageUrl : baseImage

  const installments = product.installmentCount ?? 10
  const installmentValue = product.installmentPrice / installments

  const handleAddToCart = () => {
    cart?.addItem(
      {
        id: selectedSwatchId ? `${product.id}-${selectedSwatchId}` : product.id,
        name: product.title,
        price: product.pixPrice,
        subtitle: selectedSwatch?.label,
      },
      1,
    )
    onAddToCart?.(product, selectedSwatchId)
  }

  const isList = layout === 'list'

  const priceBlock = (
    <Stack space={0}>
      {typeof product.originalPrice === 'number' ? (
        <Text variant="caption" color="muted" className="line-through">
          {formatBrl(product.originalPrice)}
        </Text>
      ) : null}
      <Inline align="baseline" className="gap-1.5">
        <Text variant="body" className="text-lg font-bold text-am-primary">
          {formatBrl(product.pixPrice)}
        </Text>
        <Badge tone="success">no Pix</Badge>
      </Inline>
      <Text variant="caption" color="muted">
        ou {installments}x de {formatBrl(installmentValue)} sem juros (
        {formatBrl(product.installmentPrice)})
      </Text>
    </Stack>
  )

  const wishlistButton = (
    <Button
      aria-label={
        isWishlisted ? `Remover ${product.title} dos favoritos` : `Favoritar ${product.title}`
      }
      aria-pressed={isWishlisted}
      variant={isWishlisted ? 'primary' : 'secondary'}
      size="sm"
      onClick={() => setIsWishlisted(!isWishlisted)}
    >
      <Heart aria-hidden="true" className={cn('size-4', isWishlisted && 'fill-current')} />
    </Button>
  )

  const actionsBlock = (
    <Stack space={2} className="w-full">
      <Button variant="primary" size="sm" onClick={handleAddToCart} className="w-full">
        <ShoppingBag aria-hidden="true" className="size-4" />
        Adicionar à sacola
      </Button>
      {onQuickView || onCompare ? (
        <Inline className="gap-2" wrap={false}>
          {onQuickView ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onQuickView(product)}
              className="flex-1"
            >
              <Eye aria-hidden="true" className="size-3.5" />
              Espiar
            </Button>
          ) : null}
          {onCompare ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onCompare(product)}
              className="flex-1"
            >
              <ArrowLeftRight aria-hidden="true" className="size-3.5" />
              Comparar
            </Button>
          ) : null}
        </Inline>
      ) : null}
    </Stack>
  )

  if (isList) {
    return (
      <Article
        aria-label={product.title}
        className={cn('h-full', className)}
        onMouseEnter={() => setIsHoveredOrFocused(true)}
        onMouseLeave={() => setIsHoveredOrFocused(false)}
        onFocus={() => setIsHoveredOrFocused(true)}
        onBlur={() => setIsHoveredOrFocused(false)}
      >
        <Card className="flex h-full flex-col overflow-hidden sm:flex-row">
          <Box
            data-testid="product-card-media"
            className="shrink-0 bg-am-surface-muted sm:w-44 md:w-48"
          >
            <CardMedia src={displayImage} alt={product.imageAlt} aspectRatio="1/1" />
          </Box>

          <Box
            data-testid="product-card-meta"
            className="flex min-w-0 flex-1 flex-col justify-center p-4"
          >
            <Stack space={2}>
              {product.badges && product.badges.length > 0 ? (
                <Inline className="gap-1">
                  {product.badges.map((badge) => (
                    <Badge key={badge} tone="primary">
                      {badge}
                    </Badge>
                  ))}
                </Inline>
              ) : null}

              {product.category ? (
                <Text variant="caption" color="muted">
                  {product.category}
                </Text>
              ) : null}

              <Heading level={3} variant="title-3" className="text-base">
                {product.title}
              </Heading>

              {typeof product.rating === 'number' ? (
                <Inline align="center" className="gap-1.5">
                  <Rating
                    label={`Avaliação de ${product.title}`}
                    hideLabel
                    value={Math.round(product.rating)}
                    readOnly
                  />
                  {typeof product.reviewCount === 'number' ? (
                    <Text variant="caption" color="muted">
                      ({product.reviewCount})
                    </Text>
                  ) : null}
                </Inline>
              ) : null}

              {product.swatches && product.swatches.length > 0 ? (
                <Inline align="center" className="gap-1.5 pt-1">
                  {product.swatches.map((swatch) => {
                    const isSelected = swatch.id === selectedSwatchId
                    return (
                      <Button
                        key={swatch.id}
                        size="sm"
                        variant={isSelected ? 'secondary' : 'tertiary'}
                        aria-pressed={isSelected}
                        aria-label={`Cor ${swatch.label}`}
                        onClick={() => setSelectedSwatchId(swatch.id)}
                        className="h-7 px-2 text-xs"
                      >
                        <Span
                          className="size-3 rounded-am-full border border-am-border"
                          style={{ backgroundColor: swatch.colorHex }}
                        />
                        <Span>{swatch.label}</Span>
                      </Button>
                    )
                  })}
                </Inline>
              ) : null}

              {product.freeShipping ? (
                <Box>
                  <Badge tone="neutral">Frete grátis</Badge>
                </Box>
              ) : null}
            </Stack>
          </Box>

          <Box
            data-testid="product-card-actions"
            className="flex shrink-0 flex-col justify-between gap-3 border-t border-am-border p-4 sm:w-56 sm:border-t-0 sm:border-l"
          >
            <Inline justify="between" align="start" wrap={false} className="gap-2">
              {priceBlock}
              {wishlistButton}
            </Inline>
            {actionsBlock}
          </Box>
        </Card>
      </Article>
    )
  }

  return (
    <Article
      aria-label={product.title}
      className={cn('h-full', className)}
      onMouseEnter={() => setIsHoveredOrFocused(true)}
      onMouseLeave={() => setIsHoveredOrFocused(false)}
      onFocus={() => setIsHoveredOrFocused(true)}
      onBlur={() => setIsHoveredOrFocused(false)}
    >
      <Card className="flex h-full flex-col overflow-hidden">
        <Box className="relative bg-am-surface-muted">
          <CardMedia src={displayImage} alt={product.imageAlt} aspectRatio="4/3" />
          {product.badges && product.badges.length > 0 ? (
            <Inline className="absolute top-2 left-2 flex-wrap gap-1">
              {product.badges.map((badge) => (
                <Badge key={badge} tone="primary">
                  {badge}
                </Badge>
              ))}
            </Inline>
          ) : null}

          <Box className="absolute top-2 right-2">{wishlistButton}</Box>
        </Box>

        <Box className="flex flex-1 flex-col justify-between p-4">
          <CardContent className="p-0">
            <Stack space={2}>
              {product.category ? (
                <Text variant="caption" color="muted">
                  {product.category}
                </Text>
              ) : null}

              <Heading level={3} variant="title-3" className="text-base">
                {product.title}
              </Heading>

              {typeof product.rating === 'number' ? (
                <Inline align="center" className="gap-1.5">
                  <Rating
                    label={`Avaliação de ${product.title}`}
                    hideLabel
                    value={Math.round(product.rating)}
                    readOnly
                  />
                  {typeof product.reviewCount === 'number' ? (
                    <Text variant="caption" color="muted">
                      ({product.reviewCount})
                    </Text>
                  ) : null}
                </Inline>
              ) : null}

              {product.swatches && product.swatches.length > 0 ? (
                <Inline align="center" className="gap-1.5 pt-1">
                  {product.swatches.map((swatch) => {
                    const isSelected = swatch.id === selectedSwatchId
                    return (
                      <Button
                        key={swatch.id}
                        size="sm"
                        variant={isSelected ? 'secondary' : 'tertiary'}
                        aria-pressed={isSelected}
                        aria-label={`Cor ${swatch.label}`}
                        onClick={() => setSelectedSwatchId(swatch.id)}
                        className="h-7 px-2 text-xs"
                      >
                        <Span
                          className="size-3 rounded-am-full border border-am-border"
                          style={{ backgroundColor: swatch.colorHex }}
                        />
                        <Span>{swatch.label}</Span>
                      </Button>
                    )
                  })}
                </Inline>
              ) : null}

              <Box className="pt-1">{priceBlock}</Box>

              {product.freeShipping ? (
                <Box>
                  <Badge tone="neutral">Frete grátis</Badge>
                </Box>
              ) : null}
            </Stack>
          </CardContent>

          <CardFooter className="mt-4 pt-3 border-t border-am-border">{actionsBlock}</CardFooter>
        </Box>
      </Card>
    </Article>
  )
}

export interface ActiveCatalogChip {
  id: string
  label: string
}

export type StorefrontSortOption = 'relevance' | 'price-asc' | 'bestsellers' | 'top-rated'

export interface StorefrontShowcaseProps {
  title?: string
  products: readonly StorefrontProduct[]
  activeFilters?: readonly ActiveCatalogChip[]
  onRemoveFilter?: (chipId: string) => void
  onClearFilters?: () => void
  sortBy?: StorefrontSortOption
  onSortChange?: (sort: StorefrontSortOption) => void
  viewMode?: 'grid' | 'list'
  onViewModeChange?: (mode: 'grid' | 'list') => void
  onWishlistToggle?: (productId: string, wishlisted: boolean) => void
  onCompare?: (product: StorefrontProduct) => void
  onQuickView?: (product: StorefrontProduct) => void
  onAddToCart?: (product: StorefrontProduct, swatchId?: string) => void
  className?: string
}

const sortOptions = [
  { value: 'relevance', label: 'Relevância' },
  { value: 'price-asc', label: 'Menor preço' },
  { value: 'bestsellers', label: 'Mais vendidos' },
  { value: 'top-rated', label: 'Melhor avaliados' },
]

/**
 * Product showcase toolbar + grid/list catalog with removable active filter chips,
 * sorting, and responsive ProductCard rendering.
 */
export function StorefrontShowcase({
  title = 'Vitrine em destaque',
  products,
  activeFilters = [],
  onRemoveFilter,
  onClearFilters,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  onWishlistToggle,
  onCompare,
  onQuickView,
  onAddToCart,
  className,
}: StorefrontShowcaseProps) {
  const [currentSort, setCurrentSort] = useControllableState<StorefrontSortOption>({
    value: sortBy,
    defaultValue: 'relevance',
    onChange: onSortChange,
  })

  const [currentView, setCurrentView] = useControllableState<'grid' | 'list'>({
    value: viewMode,
    defaultValue: 'grid',
    onChange: onViewModeChange,
  })

  const sortedProducts = useMemo(() => {
    const items = [...products]
    if (currentSort === 'price-asc') {
      items.sort((a, b) => a.pixPrice - b.pixPrice)
    } else if (currentSort === 'top-rated') {
      items.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    } else if (currentSort === 'bestsellers') {
      items.sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0))
    }
    return items
  }, [products, currentSort])

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={4}>
        <Box padding={4} background="surface" radius="lg" border>
          <Stack space={3}>
            <Inline align="center" className="flex-wrap justify-between gap-3">
              <Stack space={0}>
                <Heading level={2} variant="title-2">
                  {title}
                </Heading>
                <Text variant="caption" color="muted">
                  {sortedProducts.length} produtos encontrados
                </Text>
              </Stack>

              <Inline align="center" className="flex-wrap gap-3">
                <Box className="w-48">
                  <Select
                    label="Ordenar por"
                    options={sortOptions}
                    value={currentSort}
                    onValueChange={(next) => {
                      if (next) {
                        setCurrentSort(next as StorefrontSortOption)
                      }
                    }}
                  />
                </Box>

                <Inline align="center" className="gap-1 pt-5">
                  <Button
                    aria-label="Visualização em grade"
                    aria-pressed={currentView === 'grid'}
                    variant={currentView === 'grid' ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setCurrentView('grid')}
                  >
                    <LayoutGrid aria-hidden="true" className="size-4" />
                  </Button>
                  <Button
                    aria-label="Visualização em lista"
                    aria-pressed={currentView === 'list'}
                    variant={currentView === 'list' ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setCurrentView('list')}
                  >
                    <ListIcon aria-hidden="true" className="size-4" />
                  </Button>
                </Inline>
              </Inline>
            </Inline>

            {activeFilters.length > 0 ? (
              <>
                <Divider />
                <Inline align="center" className="flex-wrap gap-2">
                  <Text variant="caption" color="muted">
                    Filtros ativos:
                  </Text>
                  <List aria-label="Filtros ativos da vitrine" className="flex flex-wrap gap-1.5">
                    {activeFilters.map((chip) => (
                      <ListItem key={chip.id}>
                        <Button
                          size="sm"
                          variant="secondary"
                          aria-label={`Remover filtro ${chip.label}`}
                          onClick={() => onRemoveFilter?.(chip.id)}
                          className="h-7 rounded-am-full px-2.5 text-xs"
                        >
                          <Span>{chip.label}</Span>
                          <X aria-hidden="true" className="size-3.5" />
                        </Button>
                      </ListItem>
                    ))}
                  </List>
                  {onClearFilters ? (
                    <Button size="sm" variant="link" onClick={onClearFilters}>
                      Limpar todos
                    </Button>
                  ) : null}
                </Inline>
              </>
            ) : null}
          </Stack>
        </Box>

        <Grid
          columns={currentView === 'list' ? 1 : 3}
          space={4}
          className={cn(currentView === 'grid' && 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3')}
        >
          {sortedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              layout={currentView}
              onWishlistToggle={onWishlistToggle}
              onCompare={onCompare}
              onQuickView={onQuickView}
              onAddToCart={onAddToCart}
            />
          ))}
        </Grid>
      </Stack>
    </Region>
  )
}
