import { Minus, Package, Plus, ShoppingBag } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Dialog } from '../../components/dialog/dialog'
import { IconButton } from '../../components/icon-button/icon-button'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, Span, Stack, Text } from '../../primitives'
import { useCart } from '../../providers'

export interface QuickViewVariant {
  /** Unique variant identifier. */
  id: string
  /** Display label for the variant (e.g. size or color). */
  label: string
  /** Disables selection of this variant. */
  disabled?: boolean
}

export interface QuickViewProduct {
  /** Unique product identifier. */
  id: string
  /** Product title. */
  title: string
  /** Formatted display price. */
  price: string
  /** Numeric unit price used when syncing with CartProvider. */
  unitPrice?: number
  /** Optional strikethrough original price. */
  originalPrice?: string
  /** Optional highlight badge label. */
  badge?: string
  /** Product description copy. */
  description: string
  /** Gallery images for the product. */
  images: Array<{ src: string; alt: string }>
  /** Optional selectable variants. */
  variants?: QuickViewVariant[]
}

export interface ProductQuickViewModalProps {
  /** Product details displayed inside the quick-view modal. */
  product: QuickViewProduct | null
  /** Controlled open state. */
  open?: boolean
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean
  /** Callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void
  /** Optional trigger element passed to Dialog. */
  trigger?: ReactNode
  /** Callback fired when adding the product to the bag. */
  onAddToCart?: (payload: {
    product: QuickViewProduct
    variantId?: string
    quantity: number
  }) => void
  /** Label for the add-to-cart button. */
  addToCartLabel?: string
  className?: string
}

function parseFormattedPrice(price: string): number {
  const normalized = price
    .replace(/[^\d,.-]/g, '')
    .replace(/\.(?=\d{3}(?:[,.]|$))/g, '')
    .replace(',', '.')
  const parsed = Number.parseFloat(normalized)
  return Number.isFinite(parsed) ? parsed : 0
}

/** Quick-view product modal built on Dialog with gallery, variant selector, quantity stepper, and CartProvider sync. */
export function ProductQuickViewModal({
  product,
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  onAddToCart,
  addToCartLabel = 'Adicionar à sacola',
  className,
}: ProductQuickViewModalProps) {
  const cart = useCart()
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    product?.variants?.find((variant) => !variant.disabled)?.id,
  )
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    setActiveImageIndex(0)
    setSelectedVariantId(product?.variants?.find((variant) => !variant.disabled)?.id)
    setQuantity(1)
  }, [product?.id, product?.variants])

  if (!product) {
    return null
  }

  const activeImage = product.images[activeImageIndex] ?? product.images[0]
  const selectedVariant = product.variants?.find((variant) => variant.id === selectedVariantId)

  const handleAddToCart = () => {
    if (cart) {
      const unitPrice = product.unitPrice ?? parseFormattedPrice(product.price)
      cart.addItem(
        {
          id: selectedVariantId ? `${product.id}:${selectedVariantId}` : product.id,
          name: product.title,
          price: unitPrice,
          subtitle: selectedVariant?.label,
        },
        quantity,
      )
    }

    onAddToCart?.({
      product,
      variantId: selectedVariantId,
      quantity,
    })
  }

  return (
    <Dialog
      title={product.title}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      trigger={trigger}
      size="lg"
      className={className}
    >
      <Grid columns={{ mobile: 1, tablet: 2 }} space={6}>
        <Stack space={3}>
          {activeImage ? (
            <Box radius="md" border background="muted" className="overflow-hidden">
              <img
                src={activeImage.src}
                alt={activeImage.alt}
                className="aspect-square w-full object-cover"
              />
            </Box>
          ) : (
            <Box
              radius="md"
              border
              background="muted"
              className="flex aspect-square w-full items-center justify-center text-am-muted"
            >
              <Package aria-hidden="true" className="size-12" />
            </Box>
          )}

          {product.images.length > 1 ? (
            <Inline space={2} role="group" aria-label="Galeria de imagens">
              {product.images.map((image, index) => {
                const isActive = index === activeImageIndex
                return (
                  <button
                    key={`${image.src}-${index}`}
                    type="button"
                    aria-label={`Ver imagem ${index + 1}: ${image.alt}`}
                    aria-pressed={isActive}
                    onClick={() => setActiveImageIndex(index)}
                    className={cn(
                      'size-14 overflow-hidden rounded-am-sm border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                      isActive
                        ? 'border-am-primary'
                        : 'border-am-border opacity-75 hover:opacity-100',
                    )}
                  >
                    <img src={image.src} alt="" className="size-full object-cover" />
                  </button>
                )
              })}
            </Inline>
          ) : null}
        </Stack>

        <Stack space={4}>
          {product.badge ? (
            <Box>
              <Badge tone="primary">{product.badge}</Badge>
            </Box>
          ) : null}

          <Inline space={2} align="baseline">
            <Text className="text-2xl font-bold text-am-primary">{product.price}</Text>
            {product.originalPrice ? (
              <Span className="text-sm text-am-muted line-through">{product.originalPrice}</Span>
            ) : null}
          </Inline>

          <Text variant="body-small" color="muted">
            {product.description}
          </Text>

          {product.variants && product.variants.length > 0 ? (
            <Stack space={2}>
              <Heading level={3} variant="body-small" className="font-semibold">
                Opções
              </Heading>
              <Inline space={2} role="radiogroup" aria-label="Selecionar opção">
                {product.variants.map((variant) => {
                  const isSelected = selectedVariantId === variant.id
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={variant.disabled}
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={cn(
                        'rounded-am-md border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:opacity-50',
                        isSelected
                          ? 'border-am-primary bg-am-secondary text-am-secondary-fg'
                          : 'border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted',
                      )}
                    >
                      {variant.label}
                    </button>
                  )
                })}
              </Inline>
            </Stack>
          ) : null}

          <Stack space={1.5}>
            <Text variant="body-small" className="font-semibold">
              Quantidade
            </Text>
            <Inline space={2} align="center">
              <IconButton
                label="Diminuir quantidade"
                icon={<Minus aria-hidden="true" className="size-4" />}
                size="sm"
                variant="tertiary"
                disabled={quantity <= 1}
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
              />
              <Span
                aria-live="polite"
                className="min-w-8 text-center text-sm font-semibold tabular-nums"
              >
                {quantity}
              </Span>
              <IconButton
                label="Aumentar quantidade"
                icon={<Plus aria-hidden="true" className="size-4" />}
                size="sm"
                variant="tertiary"
                onClick={() => setQuantity((prev) => prev + 1)}
              />
            </Inline>
          </Stack>

          <Button
            fullWidth
            size="lg"
            startIcon={<ShoppingBag aria-hidden="true" className="size-5" />}
            onClick={handleAddToCart}
          >
            {addToCartLabel}
          </Button>
        </Stack>
      </Grid>
    </Dialog>
  )
}
