import { CupSoda, ShoppingBag } from 'lucide-react'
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

export type AcaiBase = 'Açaí Tradicional' | 'Açaí Zero' | 'Cupuaçu'

export interface AcaiSize {
  /** Unique size identifier. */
  id: string
  /** Display name of the bowl or cup (e.g. "Copo 500ml"). */
  label: string
  /** Volume description (e.g. "500ml"). */
  volume: string
  /** Base price in BRL for this size. */
  basePrice: number
  /** Number of included toppings shown as a guideline for this size. */
  includedToppingsCount?: number
}

export interface AcaiTopping {
  /** Unique topping identifier. */
  id: string
  /** Topping name (e.g. "Granola", "Leite em pó"). */
  label: string
  /** Additional price in BRL (0 when included). */
  price: number
  /** Whether this topping is included at no extra cost. */
  included?: boolean
}

export interface AcaiBuilderProps {
  /** Card heading title. */
  title?: string
  /** Available bowl/cup sizes. */
  sizes: readonly AcaiSize[]
  /** Available included and paid extra toppings. */
  toppings: readonly AcaiTopping[]
  /** Maximum number of toppings a customer can select. */
  maxToppings?: number
  /** Callback invoked when adding the custom bowl to the cart. */
  onAddToCart?: (payload: {
    size: AcaiSize
    base: AcaiBase
    toppings: AcaiTopping[]
    totalPrice: number
  }) => void
  className?: string
}

const ACAI_BASES: readonly AcaiBase[] = ['Açaí Tradicional', 'Açaí Zero', 'Cupuaçu']

/**
 * Custom açaí and cupuaçu bowl builder with size selection, base selection,
 * included vs paid extra toppings with max limit, live total calculation,
 * and `CartProvider` synchronization.
 */
export function AcaiBuilder({
  title = 'Monte seu açaí',
  sizes,
  toppings,
  maxToppings = 6,
  onAddToCart,
  className,
}: AcaiBuilderProps) {
  const cart = useCart()
  const [selectedSizeId, setSelectedSizeId] = useState<string>(() => sizes[0]?.id ?? '')
  const [selectedBase, setSelectedBase] = useState<AcaiBase>('Açaí Tradicional')
  const [selectedToppingIds, setSelectedToppingIds] = useState<string[]>([])

  const activeSize = useMemo(
    () => sizes.find((size) => size.id === selectedSizeId) ?? sizes[0],
    [selectedSizeId, sizes],
  )

  const includedToppings = useMemo(
    () => toppings.filter((topping) => topping.included || topping.price === 0),
    [toppings],
  )

  const extraToppings = useMemo(
    () => toppings.filter((topping) => !topping.included && topping.price > 0),
    [toppings],
  )

  const selectedToppings = useMemo(
    () => toppings.filter((topping) => selectedToppingIds.includes(topping.id)),
    [selectedToppingIds, toppings],
  )

  const totalPrice = useMemo(() => {
    const base = activeSize?.basePrice ?? 0
    const extrasTotal = selectedToppings.reduce(
      (sum, topping) => sum + (topping.included ? 0 : topping.price),
      0,
    )
    return base + extrasTotal
  }, [activeSize, selectedToppings])

  const limitReached = selectedToppingIds.length >= maxToppings

  const handleToppingToggle = (toppingId: string, checked: boolean) => {
    setSelectedToppingIds((prev) => {
      if (checked) {
        if (prev.length >= maxToppings) return prev
        return [...prev, toppingId]
      }
      return prev.filter((id) => id !== toppingId)
    })
  }

  const handleAddToCart = () => {
    if (!activeSize) return

    const toppingsSummary =
      selectedToppings.length > 0
        ? selectedToppings.map((t) => t.label).join(', ')
        : 'Sem adicionais'

    cart?.addItem({
      id: `acai:${activeSize.id}:${selectedBase}:${selectedToppingIds.join('+')}`,
      name: `${selectedBase} ${activeSize.label}`,
      price: totalPrice,
      subtitle: `${activeSize.volume} • ${toppingsSummary}`,
    })

    onAddToCart?.({
      size: activeSize,
      base: selectedBase,
      toppings: selectedToppings,
      totalPrice,
    })
  }

  const renderToppingList = (items: readonly AcaiTopping[], groupTitle: string) => {
    if (items.length === 0) return null

    return (
      <Region aria-label={groupTitle}>
        <Stack space={2.5}>
          <Text className="text-sm font-medium text-am-foreground">{groupTitle}</Text>
          <List className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {items.map((topping) => {
              const isChecked = selectedToppingIds.includes(topping.id)
              const isDisabled = !isChecked && limitReached
              const isIncluded = topping.included || topping.price === 0

              return (
                <ListItem
                  key={topping.id}
                  className="flex items-center justify-between gap-2 rounded-am-md border border-am-border bg-am-surface px-3 py-2"
                >
                  <Checkbox
                    label={topping.label}
                    checked={isChecked}
                    disabled={isDisabled}
                    onChange={(event) => handleToppingToggle(topping.id, event.target.checked)}
                  />
                  <Badge tone={isIncluded ? 'success' : 'neutral'} className="shrink-0">
                    {isIncluded ? 'Incluso' : `+ ${brlFormatter.format(topping.price)}`}
                  </Badge>
                </ListItem>
              )
            })}
          </List>
        </Stack>
      </Region>
    )
  }

  return (
    <Card className={cn('w-full max-w-2xl p-6', className)}>
      <Stack space={6}>
        <Inline align="center" space={3} className="justify-between">
          <Inline align="center" space={2.5}>
            <Box className="flex size-10 items-center justify-center rounded-am-full bg-am-secondary text-am-secondary-fg">
              <CupSoda aria-hidden="true" className="size-5" />
            </Box>
            <Stack space={0.5}>
              <Heading level={3} className="text-xl font-bold text-am-foreground">
                {title}
              </Heading>
              <Text variant="caption" className="text-am-muted">
                Escolha o tamanho, a base e até {maxToppings} acompanhamentos.
              </Text>
            </Stack>
          </Inline>
          <Badge tone={limitReached ? 'warning' : 'primary'}>
            {selectedToppingIds.length}/{maxToppings} adicionais
          </Badge>
        </Inline>

        {sizes.length > 0 ? (
          <RadioGroup
            label="1. Tamanho do copo ou tigela"
            variant="card"
            orientation="horizontal"
            value={activeSize?.id}
            onValueChange={setSelectedSizeId}
            options={sizes.map((size) => ({
              value: size.id,
              label: `${size.label} (${size.volume})`,
              description: brlFormatter.format(size.basePrice),
            }))}
          />
        ) : null}

        <RadioGroup
          label="2. Escolha a base"
          variant="card"
          orientation="horizontal"
          value={selectedBase}
          onValueChange={(value) => setSelectedBase(value as AcaiBase)}
          options={ACAI_BASES.map((base) => ({
            value: base,
            label: base,
          }))}
        />

        <Stack space={4}>
          {renderToppingList(includedToppings, '3. Acompanhamentos inclusos')}
          {renderToppingList(extraToppings, '4. Adicionais extras')}
        </Stack>

        <Inline
          align="center"
          space={4}
          className="justify-between border-t border-am-border pt-4"
        >
          <Stack space={0.5}>
            <Text variant="caption" className="text-am-muted">
              {selectedBase} • {activeSize?.label}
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
            Adicionar açaí
          </Button>
        </Inline>
      </Stack>
    </Card>
  )
}
