import { Bell, CheckCircle2, MapPin, Package, Ruler, ShoppingBag, Truck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { MediaGallery, type MediaGalleryImage } from '../../components/carousel/media-gallery'
import { Checkbox } from '../../components/checkbox/checkbox'
import { Dialog } from '../../components/dialog/dialog'
import { Divider } from '../../components/divider/divider'
import { Input } from '../../components/input/input'
import { MaskedInput } from '../../components/masked-input/masked-input'
import { Progress } from '../../components/progress/progress'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Rating } from '../../components/rating/rating'
import { cn } from '../../lib/cn'
import {
  Article,
  Box,
  Grid,
  Heading,
  Inline,
  List,
  ListItem,
  Region,
  Stack,
  Text,
} from '../../primitives'
import { useCart } from '../../providers'
import { KeyValueList, type KeyValueItem } from '../data/key-value-list'

export interface ProductVariantOption {
  id: string
  label: string
  outOfStock?: boolean
}

export interface ProductSizeGuideRow {
  size: string
  chest: string
  waist: string
  length: string
}

export interface ShippingQuoteOption {
  id: string
  label: string
  eta: string
  price: number
  branchInfo?: string
}

export interface BundleAddonItem {
  id: string
  title: string
  price: number
  subtitle?: string
}

export interface ProductDetailData {
  id: string
  title: string
  sku: string
  brand?: string
  description: string
  images: readonly MediaGalleryImage[]
  pixPrice: number
  installmentPrice: number
  installmentCount?: number
  stockCount?: number
  rating?: number
  reviewCount?: number
  colors?: readonly ProductVariantOption[]
  sizes?: readonly ProductVariantOption[]
  voltages?: readonly ProductVariantOption[]
  kits?: readonly ProductVariantOption[]
  specs: readonly KeyValueItem[]
  sizeGuideRows?: readonly ProductSizeGuideRow[]
  bundleAddons?: readonly BundleAddonItem[]
}

export interface ProductDetailPanelProps {
  product: ProductDetailData
  freeShippingThreshold?: number
  onAddToCart?: (payload: {
    productId: string
    variants: Record<string, string>
    quantity: number
  }) => void
  onNotifyRequest?: (contact: string, variantSummary: string) => void
  onAddBundle?: (itemIds: string[], totalWithDiscount: number) => void
  className?: string
}

function formatBrl(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

function VariantSelectorGroup({
  title,
  options,
  selectedId,
  onSelect,
}: {
  title: string
  options: readonly ProductVariantOption[]
  selectedId: string
  onSelect: (id: string) => void
}) {
  return (
    <Stack space={1.5}>
      <Text variant="caption" className="font-semibold">
        {title}
      </Text>
      <Inline className="flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = option.id === selectedId
          return (
            <Button
              key={option.id}
              size="sm"
              variant={isSelected ? 'primary' : 'secondary'}
              aria-pressed={isSelected}
              onClick={() => onSelect(option.id)}
            >
              {option.label}
              {option.outOfStock ? ' (Esgotado)' : ''}
            </Button>
          )
        })}
      </Inline>
    </Stack>
  )
}

/**
 * Full Product Detail Page (PDP) panel featuring MediaGallery, multi-dimension variants,
 * out-of-stock notify-me flow, Size Guide dialog, KeyValueList specs, CEP shipping
 * calculator with omnichannel pickup, free-shipping progress bar, and Bundle Builder.
 */
export function ProductDetailPanel({
  product,
  freeShippingThreshold = 199,
  onAddToCart,
  onNotifyRequest,
  onAddBundle,
  className,
}: ProductDetailPanelProps) {
  const cart = useCart()
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.id ?? '')
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0]?.id ?? '')
  const [selectedVoltage, setSelectedVoltage] = useState(product.voltages?.[0]?.id ?? '')
  const [selectedKit, setSelectedKit] = useState(product.kits?.[0]?.id ?? '')
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false)

  const [notifyContact, setNotifyContact] = useState('')
  const [notifySubmitted, setNotifySubmitted] = useState(false)

  const [cepValue, setCepValue] = useState('')
  const [shippingQuotes, setShippingQuotes] = useState<ShippingQuoteOption[]>([])
  const [selectedShippingId, setSelectedShippingId] = useState('standard')

  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>(() =>
    product.bundleAddons ? product.bundleAddons.slice(0, 1).map((item) => item.id) : [],
  )

  const isSelectedOutOfStock = useMemo(() => {
    const checks = [
      product.colors?.find((c) => c.id === selectedColor)?.outOfStock,
      product.sizes?.find((s) => s.id === selectedSize)?.outOfStock,
      product.voltages?.find((v) => v.id === selectedVoltage)?.outOfStock,
      product.kits?.find((k) => k.id === selectedKit)?.outOfStock,
    ]
    return checks.some(Boolean)
  }, [product, selectedColor, selectedSize, selectedVoltage, selectedKit])

  const variantSummary = [selectedColor, selectedSize, selectedVoltage, selectedKit]
    .filter(Boolean)
    .join(' / ')

  const currentCartSubtotal = cart?.subtotal ?? product.pixPrice
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - currentCartSubtotal)
  const freeShippingProgress = Math.min(
    100,
    Math.round((currentCartSubtotal / freeShippingThreshold) * 100),
  )

  const handleCalculateShipping = () => {
    const digits = cepValue.replace(/\D/g, '')
    if (digits.length < 8) return
    setShippingQuotes([
      { id: 'standard', label: 'Entrega Normal', eta: '3 a 5 dias úteis', price: 18.9 },
      { id: 'express', label: 'Expresso / Mesmo Dia', eta: 'Hoje até 21h', price: 34.9 },
      {
        id: 'pickup',
        label: 'Retirar na loja em 2h',
        eta: 'Pronto em 2 horas',
        price: 0,
        branchInfo: 'Loja Paulista • 4 unidades em estoque',
      },
    ])
  }

  const bundleCalculation = useMemo(() => {
    const addons = (product.bundleAddons ?? []).filter((item) => selectedAddonIds.includes(item.id))
    const totalItems = 1 + addons.length
    const rawTotal = product.pixPrice + addons.reduce((acc, item) => acc + item.price, 0)
    const discountRate = totalItems >= 3 ? 0.15 : totalItems === 2 ? 0.1 : 0
    const finalTotal = rawTotal * (1 - discountRate)
    return {
      addons,
      totalItems,
      rawTotal,
      discountRate,
      finalTotal,
      savings: rawTotal - finalTotal,
    }
  }, [product, selectedAddonIds])

  const handleAddMainProduct = () => {
    cart?.addItem(
      {
        id: variantSummary ? `${product.id}-${variantSummary}` : product.id,
        name: product.title,
        price: product.pixPrice,
        subtitle: variantSummary || undefined,
      },
      1,
    )
    onAddToCart?.({
      productId: product.id,
      variants: {
        color: selectedColor,
        size: selectedSize,
        voltage: selectedVoltage,
        kit: selectedKit,
      },
      quantity: 1,
    })
  }

  const handleAddBundle = () => {
    const ids = [product.id, ...bundleCalculation.addons.map((a) => a.id)]
    cart?.addItem(
      {
        id: `bundle-${ids.join('-')}`,
        name: `Kit ${product.title} (${bundleCalculation.totalItems} itens)`,
        price: bundleCalculation.finalTotal,
        subtitle: `${Math.round(bundleCalculation.discountRate * 100)}% OFF progressivo`,
      },
      1,
    )
    onAddBundle?.(ids, bundleCalculation.finalTotal)
  }

  return (
    <Region aria-label={`Detalhes de ${product.title}`} className={cn('w-full', className)}>
      <Stack space={6}>
        <Grid columns={2} space={6} className="grid-cols-1 lg:grid-cols-2">
          <Box>
            <MediaGallery images={product.images} allowDownload={false} />
          </Box>

          <Article aria-label="Informações e compra do produto">
            <Box padding={5} background="surface" radius="lg" border>
              <Stack space={4}>
                <Inline align="center" className="flex-wrap justify-between gap-2">
                  <Inline align="center" className="gap-2">
                    {product.brand ? (
                      <Badge tone="neutral">
                        {product.brand}
                      </Badge>
                    ) : null}
                    <Text variant="caption" color="muted">
                      SKU: {product.sku}
                    </Text>
                  </Inline>
                  {typeof product.stockCount === 'number' && product.stockCount > 0 && product.stockCount <= 5 ? (
                    <Badge tone="warning">
                      Restam apenas {product.stockCount} unidades
                    </Badge>
                  ) : null}
                </Inline>

                <Heading level={1} variant="title-2">
                  {product.title}
                </Heading>

                {typeof product.rating === 'number' ? (
                  <Inline align="center" className="gap-2">
                    <Rating
                      label="Nota média do produto"
                      hideLabel
                      value={Math.round(product.rating)}
                      readOnly
                    />
                    <Text variant="caption" color="muted">
                      {product.rating.toFixed(1)} ({product.reviewCount ?? 0} avaliações)
                    </Text>
                  </Inline>
                ) : null}

                <Text variant="body" color="muted">
                  {product.description}
                </Text>

                <Box padding={3} background="muted" radius="md">
                  <Stack space={0}>
                    <Inline align="baseline" className="gap-2">
                      <Text variant="body" className="text-2xl font-bold text-am-primary">
                        {formatBrl(product.pixPrice)}
                      </Text>
                      <Badge tone="success">
                        à vista no Pix
                      </Badge>
                    </Inline>
                    <Text variant="caption" color="muted">
                      ou {product.installmentCount ?? 10}x de{' '}
                      {formatBrl(product.installmentPrice / (product.installmentCount ?? 10))} sem
                      juros ({formatBrl(product.installmentPrice)})
                    </Text>
                  </Stack>
                </Box>

                <Stack space={3}>
                  {product.colors && product.colors.length > 0 ? (
                    <VariantSelectorGroup
                      title="Cor"
                      options={product.colors}
                      selectedId={selectedColor}
                      onSelect={setSelectedColor}
                    />
                  ) : null}

                  {product.sizes && product.sizes.length > 0 ? (
                    <Stack space={1}>
                      <VariantSelectorGroup
                        title="Tamanho"
                        options={product.sizes}
                        selectedId={selectedSize}
                        onSelect={setSelectedSize}
                      />
                      {product.sizeGuideRows && product.sizeGuideRows.length > 0 ? (
                        <Box>
                          <Button
                            size="sm"
                            variant="link"
                            onClick={() => setSizeGuideOpen(true)}
                            className="px-0"
                          >
                            <Ruler aria-hidden="true" className="size-3.5" />
                            Guia de Medidas
                          </Button>
                        </Box>
                      ) : null}
                    </Stack>
                  ) : null}

                  {product.voltages && product.voltages.length > 0 ? (
                    <VariantSelectorGroup
                      title="Voltagem"
                      options={product.voltages}
                      selectedId={selectedVoltage}
                      onSelect={setSelectedVoltage}
                    />
                  ) : null}

                  {product.kits && product.kits.length > 0 ? (
                    <VariantSelectorGroup
                      title="Kit / Unidade"
                      options={product.kits}
                      selectedId={selectedKit}
                      onSelect={setSelectedKit}
                    />
                  ) : null}
                </Stack>

                {isSelectedOutOfStock ? (
                  <Box padding={3} background="muted" radius="md" border>
                    <Stack space={2}>
                      <Inline align="center" className="gap-2">
                        <Bell aria-hidden="true" className="size-4 text-am-warning" />
                        <Text variant="body" className="font-semibold">
                          Variação esgotada — Avise-me quando chegar
                        </Text>
                      </Inline>
                      {notifySubmitted ? (
                        <Alert tone="success" title="Aviso registrado">
                          Você será notificado assim que {variantSummary} voltar ao estoque.
                        </Alert>
                      ) : (
                        <Inline align="end" className="gap-2">
                          <Box className="flex-1">
                            <Input
                              label="E-mail ou WhatsApp"
                              placeholder="voce@exemplo.com ou (11) 99999-9999"
                              value={notifyContact}
                              onChange={(e) => setNotifyContact(e.target.value)}
                            />
                          </Box>
                          <Button
                            variant="primary"
                            onClick={() => {
                              if (!notifyContact.trim()) return
                              setNotifySubmitted(true)
                              onNotifyRequest?.(notifyContact, variantSummary)
                            }}
                          >
                            Avise-me
                          </Button>
                        </Inline>
                      )}
                    </Stack>
                  </Box>
                ) : (
                  <Button variant="primary" size="lg" onClick={handleAddMainProduct} className="w-full">
                    <ShoppingBag aria-hidden="true" className="size-4" />
                    Adicionar à sacola
                  </Button>
                )}

                <Box padding={3} background="muted" radius="md">
                  <Stack space={1.5}>
                    <Inline align="center" className="justify-between gap-2">
                      <Inline align="center" className="gap-1.5">
                        <Truck aria-hidden="true" className="size-4 text-am-primary" />
                        <Text variant="caption" className="font-medium">
                          {remainingForFreeShipping === 0
                            ? 'Você ganhou Frete Grátis!'
                            : `Faltam ${formatBrl(remainingForFreeShipping)} para ganhar frete grátis`}
                        </Text>
                      </Inline>
                      <Text variant="caption" color="muted">
                        {freeShippingProgress}%
                      </Text>
                    </Inline>
                    <Progress
                      value={freeShippingProgress}
                      label="Progresso para frete grátis"
                    />
                  </Stack>
                </Box>

                <Divider />

                <Stack space={2}>
                  <Text variant="caption" className="font-semibold">
                    Calcular frete e retirada na loja
                  </Text>
                  <Inline align="end" className="gap-2">
                    <Box className="flex-1">
                      <MaskedInput
                        mask="cep"
                        label="CEP de entrega"
                        placeholder="00000-000"
                        value={cepValue}
                        onValueChange={(masked) => setCepValue(masked)}
                      />
                    </Box>
                    <Button variant="secondary" onClick={handleCalculateShipping}>
                      Calcular
                    </Button>
                  </Inline>

                  {shippingQuotes.length > 0 ? (
                    <RadioGroup
                      label="Opções de entrega"
                      variant="card"
                      value={selectedShippingId}
                      onValueChange={setSelectedShippingId}
                      options={shippingQuotes.map((quote) => ({
                        value: quote.id,
                        label: `${quote.label} — ${quote.price === 0 ? 'Grátis' : formatBrl(quote.price)}`,
                        description: quote.branchInfo
                          ? `${quote.eta} • ${quote.branchInfo}`
                          : quote.eta,
                      }))}
                    />
                  ) : null}
                </Stack>
              </Stack>
            </Box>
          </Article>
        </Grid>

        {product.bundleAddons && product.bundleAddons.length > 0 ? (
          <Box padding={5} background="surface" radius="lg" border>
            <Stack space={4}>
              <Inline align="center" className="flex-wrap justify-between gap-2">
                <Inline align="center" className="gap-2">
                  <Package aria-hidden="true" className="size-5 text-am-primary" />
                  <Heading level={2} variant="title-3">
                    Compre junto e ganhe desconto progressivo
                  </Heading>
                </Inline>
                <Badge tone="primary">
                  Leve 2: 10% OFF • Leve 3+: 15% OFF
                </Badge>
              </Inline>

              <Grid columns={2} space={4} className="grid-cols-1 lg:grid-cols-3">
                <Box className="lg:col-span-2">
                  <List aria-label="Itens do pacote" className="space-y-2">
                    <ListItem className="rounded-am-md border border-am-border bg-am-surface-muted p-3">
                      <Inline align="center" className="justify-between gap-2">
                        <Inline align="center" className="gap-2">
                          <CheckCircle2 aria-hidden="true" className="size-4 text-am-success" />
                          <Text variant="body" className="font-medium">
                            {product.title} (Item principal)
                          </Text>
                        </Inline>
                        <Text variant="body" className="font-semibold">
                          {formatBrl(product.pixPrice)}
                        </Text>
                      </Inline>
                    </ListItem>

                    {product.bundleAddons.map((addon) => {
                      const checked = selectedAddonIds.includes(addon.id)
                      return (
                        <ListItem
                          key={addon.id}
                          className="rounded-am-md border border-am-border p-3"
                        >
                          <Inline align="center" className="justify-between gap-2">
                            <Checkbox
                              label={addon.title}
                              checked={checked}
                              onChange={(e) => {
                                const next = e.target.checked
                                setSelectedAddonIds((prev) =>
                                  next ? [...prev, addon.id] : prev.filter((id) => id !== addon.id),
                                )
                              }}
                            />
                            <Text variant="body" className="font-semibold">
                              +{formatBrl(addon.price)}
                            </Text>
                          </Inline>
                        </ListItem>
                      )
                    })}
                  </List>
                </Box>

                <Box padding={4} background="muted" radius="md" border>
                  <Stack space={3}>
                    <Text variant="caption" color="muted">
                      Resumo do kit ({bundleCalculation.totalItems}{' '}
                      {bundleCalculation.totalItems === 1 ? 'item' : 'itens'})
                    </Text>
                    {bundleCalculation.discountRate > 0 ? (
                      <Inline align="center" className="gap-2">
                        <Text variant="caption" color="muted" className="line-through">
                          {formatBrl(bundleCalculation.rawTotal)}
                        </Text>
                        <Badge tone="success">
                          Economia de {formatBrl(bundleCalculation.savings)} (
                          {Math.round(bundleCalculation.discountRate * 100)}% OFF)
                        </Badge>
                      </Inline>
                    ) : null}
                    <Text variant="body" className="text-2xl font-bold text-am-primary">
                      {formatBrl(bundleCalculation.finalTotal)}
                    </Text>
                    <Button variant="primary" onClick={handleAddBundle} className="w-full">
                      Adicionar kit à sacola
                    </Button>
                  </Stack>
                </Box>
              </Grid>
            </Stack>
          </Box>
        ) : null}

        <Box>
          <Stack space={3}>
            <Heading level={2} variant="title-3">
              Especificações técnicas
            </Heading>
            <KeyValueList items={product.specs} columns={2} label="Especificações técnicas" />
          </Stack>
        </Box>
      </Stack>

      {product.sizeGuideRows && product.sizeGuideRows.length > 0 ? (
        <Dialog
          open={sizeGuideOpen}
          onOpenChange={setSizeGuideOpen}
          title="Guia de Medidas e Dimensões"
          description="Consulte as medidas aproximadas em centímetros para escolher o tamanho ideal."
          size="md"
        >
          <List aria-label="Tabela de medidas" className="divide-y divide-am-border">
            {product.sizeGuideRows.map((row) => (
              <ListItem key={row.size} className="py-2">
                <Inline align="center" className="justify-between gap-2 text-sm">
                  <Inline align="center" className="gap-2">
                    <MapPin aria-hidden="true" className="size-3.5 text-am-primary" />
                    <Text variant="body" className="font-semibold">
                      Tamanho {row.size}
                    </Text>
                  </Inline>
                  <Text variant="caption" color="muted">
                    Tórax: {row.chest} • Cintura: {row.waist} • Comprimento: {row.length}
                  </Text>
                </Inline>
              </ListItem>
            ))}
          </List>
        </Dialog>
      ) : null}
    </Region>
  )
}
