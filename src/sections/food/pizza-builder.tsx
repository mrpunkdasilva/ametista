import { Pizza, ShoppingBag } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { cn } from '../../lib/cn'
import { Box, Heading, Inline, List, ListItem, Region, Span, Stack, Text } from '../../primitives'
import { useCart } from '../../providers'

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export interface PizzaSize {
  /** Unique size identifier. */
  id: string
  /** Display name of the size (e.g. "Grande"). */
  label: string
  /** Number of slices in this size. */
  slices: number
  /** Base price in BRL for this size. */
  basePrice: number
}

export interface PizzaCrust {
  /** Unique crust identifier. */
  id: string
  /** Display name of the crust or stuffed edge. */
  label: string
  /** Additional price in BRL for this crust. */
  priceDelta: number
}

export interface PizzaFlavor {
  /** Unique flavor identifier. */
  id: string
  /** Flavor name. */
  name: string
  /** Ingredients or flavor description. */
  description?: string
  /** Additional price delta (highest selected flavor delta applies for half-and-half). */
  priceDelta: number
  /** Optional category label (e.g. "Tradicional", "Especial"). */
  category?: string
}

export interface PizzaBuilderProps {
  /** Card heading title. */
  title?: string
  /** Available pizza sizes. */
  sizes: readonly PizzaSize[]
  /** Available crust options. */
  crusts: readonly PizzaCrust[]
  /** Available pizza flavors (customers can pick 1 or 2 for half-and-half). */
  flavors: readonly PizzaFlavor[]
  /** Callback invoked when adding the built pizza to the cart. */
  onAddToCart?: (payload: {
    size: PizzaSize
    crust: PizzaCrust
    flavors: PizzaFlavor[]
    totalPrice: number
  }) => void
  className?: string
}

/**
 * Interactive pizzeria builder supporting size selection, half-and-half up to
 * 2 flavors, crust selection, live price calculation, and `CartProvider` sync.
 */
export function PizzaBuilder({
  title = 'Monte sua pizza',
  sizes,
  crusts,
  flavors,
  onAddToCart,
  className,
}: PizzaBuilderProps) {
  const cart = useCart()
  const [selectedSizeId, setSelectedSizeId] = useState<string>(() => sizes[0]?.id ?? '')
  const [selectedCrustId, setSelectedCrustId] = useState<string>(() => crusts[0]?.id ?? '')
  const [selectedFlavorIds, setSelectedFlavorIds] = useState<string[]>(() =>
    flavors[0] ? [flavors[0].id] : [],
  )
  const [error, setError] = useState<string | null>(null)

  const activeSize = useMemo(
    () => sizes.find((size) => size.id === selectedSizeId) ?? sizes[0],
    [selectedSizeId, sizes],
  )

  const activeCrust = useMemo(
    () => crusts.find((crust) => crust.id === selectedCrustId) ?? crusts[0],
    [crusts, selectedCrustId],
  )

  const selectedFlavors = useMemo(
    () => flavors.filter((flavor) => selectedFlavorIds.includes(flavor.id)),
    [flavors, selectedFlavorIds],
  )

  const totalPrice = useMemo(() => {
    const base = activeSize?.basePrice ?? 0
    const crustDelta = activeCrust?.priceDelta ?? 0
    const flavorDelta =
      selectedFlavors.length > 0
        ? Math.max(...selectedFlavors.map((flavor) => flavor.priceDelta))
        : 0
    return base + crustDelta + flavorDelta
  }, [activeCrust, activeSize, selectedFlavors])

  const handleFlavorToggle = (flavorId: string, checked: boolean) => {
    setError(null)
    setSelectedFlavorIds((prev) => {
      if (checked) {
        if (prev.length >= 2) return prev
        return [...prev, flavorId]
      }
      return prev.filter((id) => id !== flavorId)
    })
  }

  const handleAddToCart = () => {
    if (!activeSize || !activeCrust) return
    if (selectedFlavors.length === 0) {
      setError('Escolha pelo menos 1 sabor para montar sua pizza.')
      return
    }

    const flavorNames = selectedFlavors.map((f) => f.name).join(' / ')
    const modeLabel = selectedFlavors.length === 2 ? 'Meio a meio' : 'Inteira'
    const itemName = `Pizza ${activeSize.label} (${flavorNames})`
    const subtitle = `${modeLabel} • ${activeSize.slices} fatias • ${activeCrust.label}`

    cart?.addItem({
      id: `pizza:${activeSize.id}:${activeCrust.id}:${selectedFlavors.map((f) => f.id).join('+')}`,
      name: itemName,
      price: totalPrice,
      subtitle,
    })

    onAddToCart?.({
      size: activeSize,
      crust: activeCrust,
      flavors: selectedFlavors,
      totalPrice,
    })
  }

  return (
    <Card className={cn('w-full max-w-2xl p-6', className)}>
      <Stack space={6}>
        <Inline align="center" space={3} className="justify-between">
          <Inline align="center" space={2.5}>
            <Box className="flex size-10 items-center justify-center rounded-am-full bg-am-secondary text-am-secondary-fg">
              <Pizza aria-hidden="true" className="size-5" />
            </Box>
            <Stack space={0.5}>
              <Heading level={3} className="text-xl font-bold text-am-foreground">
                {title}
              </Heading>
              <Text variant="caption" className="text-am-muted">
                Escolha o tamanho, até 2 sabores (meio a meio) e a borda.
              </Text>
            </Stack>
          </Inline>
          <Badge tone="primary">
            {selectedFlavors.length === 2 ? 'Meio a meio (2/2)' : `${selectedFlavors.length}/2 sabores`}
          </Badge>
        </Inline>

        {sizes.length > 0 ? (
          <RadioGroup
            label="1. Tamanho da pizza"
            variant="card"
            orientation="horizontal"
            value={activeSize?.id}
            onValueChange={setSelectedSizeId}
            options={sizes.map((size) => ({
              value: size.id,
              label: `${size.label} (${size.slices} fatias)`,
              description: brlFormatter.format(size.basePrice),
            }))}
          />
        ) : null}

        <Region aria-label="Escolha dos sabores">
          <Stack space={3}>
            <Inline align="center" space={2} className="justify-between">
              <Text className="text-sm font-medium text-am-foreground">
                2. Sabores (escolha 1 ou 2 para meio a meio)
              </Text>
              <Span className="text-xs text-am-muted">
                {selectedFlavors.length === 2
                  ? 'Limite de 2 sabores atingido'
                  : 'Você pode combinar até 2 sabores'}
              </Span>
            </Inline>

            <List className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {flavors.map((flavor) => {
                const isChecked = selectedFlavorIds.includes(flavor.id)
                const isDisabled = !isChecked && selectedFlavorIds.length >= 2
                const labelText =
                  flavor.priceDelta > 0
                    ? `${flavor.name} (+ ${brlFormatter.format(flavor.priceDelta)})`
                    : flavor.name

                return (
                  <ListItem
                    key={flavor.id}
                    className="rounded-am-md border border-am-border bg-am-surface p-3"
                  >
                    <Checkbox
                      label={labelText}
                      hint={flavor.description}
                      checked={isChecked}
                      disabled={isDisabled}
                      onChange={(event) => handleFlavorToggle(flavor.id, event.target.checked)}
                    />
                  </ListItem>
                )
              })}
            </List>
          </Stack>
        </Region>

        {crusts.length > 0 ? (
          <RadioGroup
            label="3. Borda e massa"
            variant="card"
            orientation="horizontal"
            value={activeCrust?.id}
            onValueChange={setSelectedCrustId}
            options={crusts.map((crust) => ({
              value: crust.id,
              label: crust.label,
              description:
                crust.priceDelta > 0
                  ? `+ ${brlFormatter.format(crust.priceDelta)}`
                  : 'Sem custo adicional',
            }))}
          />
        ) : null}

        {error ? (
          <Box
            role="alert"
            className="rounded-am-md border border-am-danger/30 bg-am-danger-surface px-3.5 py-2.5"
          >
            <Text variant="caption" className="font-medium text-am-danger">
              {error}
            </Text>
          </Box>
        ) : null}

        <Inline
          align="center"
          space={4}
          className="justify-between border-t border-am-border pt-4"
        >
          <Stack space={0.5}>
            <Text variant="caption" className="text-am-muted">
              {selectedFlavors.length > 0
                ? selectedFlavors.map((f) => f.name).join(' / ')
                : 'Nenhum sabor selecionado'}
            </Text>
            <Span
              aria-live="polite"
              className="text-xl font-bold text-am-foreground"
            >
              {brlFormatter.format(totalPrice)}
            </Span>
          </Stack>

          <Button
            size="lg"
            onClick={handleAddToCart}
            startIcon={<ShoppingBag aria-hidden="true" className="size-4" />}
          >
            Adicionar pizza
          </Button>
        </Inline>
      </Stack>
    </Card>
  )
}
