import { Check, Minus, Package, ShoppingBag, Sparkles, X } from 'lucide-react'
import { useMemo } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { EmptyState } from '../../components/empty-state/empty-state'
import { IconButton } from '../../components/icon-button/icon-button'
import { Rating } from '../../components/rating/rating'
import { Switch } from '../../components/switch/switch'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Box, Heading, Inline, Region, Span, Stack, Text, VisuallyHidden } from '../../primitives'

export interface ComparedProduct {
  /** Unique product identifier. */
  id: string
  /** Product title. */
  title: string
  /** Formatted display price. */
  price: string
  /** Optional crossed-out original price. */
  originalPrice?: string
  /** Numeric rating from 0 to 5. */
  rating?: number
  /** Total review count shown next to the rating. */
  reviewCount?: number
  /** Optional product thumbnail URL. */
  imageUrl?: string
  /** Alternative text for the product image. */
  imageAlt?: string
  /** Optional highlight badge label. */
  badge?: string
  /** Marks a product column as recommended / best value. */
  recommended?: boolean
  /** Map of specification label to value for comparison rows. */
  features: Record<string, string | boolean>
}

export interface ProductComparatorProps {
  /** Products to compare side by side (typically 2 to 4). */
  products: ComparedProduct[]
  /** Optional explicit ordered list of feature keys to display. */
  featureKeys?: string[]
  /** Controlled state for highlighting differing feature rows. */
  highlightDifferences?: boolean
  /** Initial state for highlighting differences when uncontrolled. */
  defaultHighlightDifferences?: boolean
  /** Callback fired when the highlight-differences toggle changes. */
  onHighlightDifferencesChange?: (highlight: boolean) => void
  /** Controlled state for hiding identical feature rows. */
  showOnlyDifferences?: boolean
  /** Initial state for hiding identical feature rows when uncontrolled. */
  defaultShowOnlyDifferences?: boolean
  /** Callback fired when the show-only-differences toggle changes. */
  onShowOnlyDifferencesChange?: (onlyDifferences: boolean) => void
  /** Callback fired when a product is removed from comparison. */
  onRemoveProduct?: (productId: string) => void
  /** Callback fired when adding a product to the bag/cart. */
  onAddToCart?: (product: ComparedProduct) => void
  /** Section heading title. */
  title?: string
  /** Accessible label for the `<section>` landmark. */
  ariaLabel?: string
  /** Label for the add-to-cart button. */
  addToCartLabel?: string
  className?: string
}

function renderFeatureValue(value: string | boolean | undefined) {
  if (typeof value === 'boolean') {
    return value ? (
      <Inline space={1.5} align="center">
        <Check aria-hidden="true" className="size-4 shrink-0 text-am-success" />
        <Span className="font-medium text-am-foreground">Sim</Span>
      </Inline>
    ) : (
      <Inline space={1.5} align="center">
        <Minus aria-hidden="true" className="size-4 shrink-0 text-am-muted" />
        <Span className="text-am-muted">Não</Span>
      </Inline>
    )
  }

  if (value === undefined || value === '') {
    return (
      <Span aria-label="Não informado" className="text-am-muted">
        —
      </Span>
    )
  }

  return <Span className="text-am-foreground">{value}</Span>
}

/** Side-by-side product comparison matrix with difference filtering, sticky spec column, and cart actions. */
export function ProductComparator({
  products,
  featureKeys,
  highlightDifferences,
  defaultHighlightDifferences = false,
  onHighlightDifferencesChange,
  showOnlyDifferences,
  defaultShowOnlyDifferences = false,
  onShowOnlyDifferencesChange,
  onRemoveProduct,
  onAddToCart,
  title = 'Comparar produtos',
  ariaLabel = 'Comparação de produtos',
  addToCartLabel = 'Adicionar',
  className,
}: ProductComparatorProps) {
  const [isHighlighting, setIsHighlighting] = useControllableState<boolean>({
    value: highlightDifferences,
    defaultValue: defaultHighlightDifferences,
    onChange: onHighlightDifferencesChange,
  })

  const [onlyDifferences, setOnlyDifferences] = useControllableState<boolean>({
    value: showOnlyDifferences,
    defaultValue: defaultShowOnlyDifferences,
    onChange: onShowOnlyDifferencesChange,
  })

  const featureRows = useMemo(() => {
    const keys =
      featureKeys && featureKeys.length > 0
        ? featureKeys
        : Array.from(
            products.reduce((acc, product) => {
              for (const key of Object.keys(product.features)) {
                acc.add(key)
              }
              return acc
            }, new Set<string>()),
          )

    return keys.map((key) => {
      const normalized = products.map((product) => {
        const val = product.features[key]
        return val === undefined ? '' : String(val)
      })
      const hasDifference = new Set(normalized).size > 1
      return { key, hasDifference }
    })
  }, [featureKeys, products])

  const visibleRows = useMemo(
    () => (onlyDifferences ? featureRows.filter((row) => row.hasDifference) : featureRows),
    [featureRows, onlyDifferences],
  )

  const differenceCount = useMemo(
    () => featureRows.filter((row) => row.hasDifference).length,
    [featureRows],
  )

  return (
    <Region
      aria-label={ariaLabel}
      padding={5}
      background="surface"
      radius="lg"
      border
      className={cn('w-full shadow-am-sm', className)}
    >
      <Stack space={5}>
        <Stack
          direction={{ mobile: 'column', desktop: 'row' }}
          align="start"
          justify="between"
          space={3}
          className="lg:items-center"
        >
          <Stack space={1}>
            <Inline space={2} align="center">
              <Heading level={2} variant="title-3">
                {title}
              </Heading>
              {products.length > 0 ? (
                <Badge tone="neutral">
                  {products.length} {products.length === 1 ? 'produto' : 'produtos'}
                </Badge>
              ) : null}
            </Inline>
            {products.length > 1 ? (
              <Text variant="body-small" color="muted">
                {differenceCount}{' '}
                {differenceCount === 1
                  ? 'especificação com diferença encontrada'
                  : 'especificações com diferenças encontradas'}
              </Text>
            ) : null}
          </Stack>

          {products.length > 1 ? (
            <Inline space={4} align="center" className="shrink-0">
              <Switch
                label="Destacar diferenças"
                checked={isHighlighting}
                onChange={(event) => setIsHighlighting(event.target.checked)}
              />
              <Switch
                label="Somente diferenças"
                checked={onlyDifferences}
                onChange={(event) => setOnlyDifferences(event.target.checked)}
              />
            </Inline>
          ) : null}
        </Stack>

        <VisuallyHidden role="status" aria-live="polite">
          {onlyDifferences
            ? `Exibindo ${visibleRows.length} especificações com diferenças.`
            : `Exibindo todas as ${visibleRows.length} especificações.`}
        </VisuallyHidden>

        {products.length === 0 ? (
          <EmptyState
            title="Nenhum produto selecionado para comparação"
            description="Adicione dois ou mais produtos da vitrine para comparar especificações lado a lado."
          />
        ) : (
          <Box
            role="region"
            aria-label="Tabela comparativa de especificações"
            tabIndex={0}
            className="overflow-x-auto rounded-am-lg border border-am-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
          >
            <table className="w-full min-w-[680px] border-collapse text-left">
              <caption className="sr-only">
                Comparação de {products.length} produtos em {visibleRows.length} especificações
              </caption>
              <thead>
                <tr className="border-b border-am-border bg-am-surface-muted/30">
                  <th
                    scope="col"
                    className="sticky left-0 z-10 w-52 min-w-48 bg-am-surface p-4 align-bottom text-xs font-semibold uppercase tracking-wider text-am-muted"
                  >
                    Especificação
                  </th>
                  {products.map((product) => (
                    <th
                      key={product.id}
                      scope="col"
                      className="w-64 min-w-60 border-l border-am-border p-4 align-top font-normal"
                    >
                      <Box
                        padding={4}
                        radius="md"
                        border
                        background="surface"
                        className={cn(
                          'flex h-full flex-col justify-between gap-3.5 shadow-am-sm',
                          product.recommended && 'border-am-primary ring-1 ring-am-primary/25',
                        )}
                      >
                        <Stack space={3}>
                          <Inline space={2} align="center" className="min-h-7 justify-between">
                            {product.recommended ? (
                              <Badge tone="primary">
                                <Sparkles aria-hidden="true" className="size-3" />
                                <Span>{product.badge ?? 'Recomendado'}</Span>
                              </Badge>
                            ) : product.badge ? (
                              <Badge tone="neutral">{product.badge}</Badge>
                            ) : (
                              <Span />
                            )}
                            {onRemoveProduct ? (
                              <IconButton
                                label={`Remover ${product.title}`}
                                icon={<X aria-hidden="true" className="size-4" />}
                                size="sm"
                                variant="tertiary"
                                onClick={() => onRemoveProduct(product.id)}
                              />
                            ) : null}
                          </Inline>

                          {product.imageUrl ? (
                            <Box
                              radius="md"
                              background="muted"
                              className="h-32 w-full overflow-hidden"
                            >
                              <img
                                src={product.imageUrl}
                                alt={product.imageAlt ?? product.title}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover"
                              />
                            </Box>
                          ) : (
                            <Box
                              background="muted"
                              radius="md"
                              className="flex h-32 w-full items-center justify-center text-am-muted"
                            >
                              <Package aria-hidden="true" className="size-8" />
                            </Box>
                          )}

                          <Stack space={1.5}>
                            <Heading
                              level={3}
                              variant="body-small"
                              className="line-clamp-2 font-semibold"
                            >
                              {product.title}
                            </Heading>
                            <Inline space={2} align="baseline">
                              <Text variant="body" className="font-bold text-am-primary">
                                {product.price}
                              </Text>
                              {product.originalPrice ? (
                                <Span className="text-xs text-am-muted line-through">
                                  {product.originalPrice}
                                </Span>
                              ) : null}
                            </Inline>
                            {product.rating !== undefined ? (
                              <Inline space={1.5} align="center">
                                <Rating
                                  label={`Avaliação de ${product.title}`}
                                  hideLabel
                                  value={Math.round(product.rating)}
                                  readOnly
                                />
                                <Span className="text-xs text-am-muted">
                                  {product.rating.toFixed(1)}
                                  {product.reviewCount !== undefined
                                    ? ` (${product.reviewCount})`
                                    : ''}
                                </Span>
                              </Inline>
                            ) : null}
                          </Stack>
                        </Stack>

                        {onAddToCart ? (
                          <Button
                            size="sm"
                            variant={product.recommended ? 'primary' : 'secondary'}
                            fullWidth
                            startIcon={<ShoppingBag aria-hidden="true" className="size-4" />}
                            onClick={() => onAddToCart(product)}
                          >
                            {addToCartLabel}
                          </Button>
                        ) : null}
                      </Box>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={products.length + 1}
                      className="p-6 text-center text-sm text-am-muted"
                    >
                      Todas as especificações comparadas são idênticas.
                    </td>
                  </tr>
                ) : (
                  visibleRows.map(({ key, hasDifference }) => (
                    <tr
                      key={key}
                      data-different={hasDifference ? 'true' : undefined}
                      className={cn(
                        'border-t border-am-border transition-colors',
                        isHighlighting && hasDifference && 'bg-am-surface-selected',
                      )}
                    >
                      <th
                        scope="row"
                        className={cn(
                          'sticky left-0 z-10 bg-am-surface px-4 py-3.5 text-sm font-medium text-am-foreground',
                          isHighlighting && hasDifference && 'bg-am-surface-selected',
                        )}
                      >
                        <Inline space={2} align="center" className="justify-between">
                          <Span>{key}</Span>
                          {isHighlighting && hasDifference ? (
                            <Badge tone="primary">Diferente</Badge>
                          ) : null}
                        </Inline>
                      </th>
                      {products.map((product) => (
                        <td
                          key={product.id}
                          className={cn(
                            'border-l border-am-border px-5 py-3.5 text-sm',
                            product.recommended && 'bg-am-surface-selected/60',
                          )}
                        >
                          {renderFeatureValue(product.features[key])}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Box>
        )}
      </Stack>
    </Region>
  )
}
