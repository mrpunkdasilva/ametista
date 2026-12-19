import { AlertTriangle, Check, Minus, Plus, Users } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Dialog } from '../../components/dialog/dialog'
import { Divider } from '../../components/divider/divider'
import { IconButton } from '../../components/icon-button/icon-button'
import { Switch } from '../../components/switch/switch'
import { Textarea } from '../../components/textarea/textarea'
import { cn } from '../../lib/cn'
import {
  Article,
  Box,
  Heading,
  Inline,
  List,
  ListItem,
  Region,
  Span,
  Stack,
  Text,
} from '../../primitives'
import { useCart } from '../../providers'

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export interface ComplementOption {
  /** Unique option identifier. */
  id: string
  /** Display name (e.g. "Bacon crocante", "Gelo e Limão"). */
  label: string
  /** Optional helper description. */
  description?: string
  /** Additional price per unit in BRL. */
  priceDelta?: number
  /** Per-option max quantity when `allowItemQuantity` is enabled. */
  maxQuantity?: number
  /** Disables selection when out of stock. */
  disabled?: boolean
}

export interface ComplementGroup {
  /** Unique group identifier. */
  id: string
  /** Group heading (e.g. "Escolha o ponto da carne", "Adicionais"). */
  title: string
  /** Minimum required selections (`0` = optional, `>= 1` = required). */
  min?: number
  /** Maximum allowed selections (`1` = single choice when `allowItemQuantity` is false). */
  max?: number
  /** Enables quantity counters per option (e.g. `+2 Bacon`). */
  allowItemQuantity?: boolean
  /** Available options in this group. */
  options: readonly ComplementOption[]
}

export interface ModalPizzaSize {
  id: string
  label: string
  slices: number
  basePrice: number
}

export interface ModalPizzaCrust {
  id: string
  label: string
  priceDelta: number
}

export interface ModalPizzaFlavor {
  id: string
  name: string
  description?: string
  priceDelta: number
}

export interface MenuItemPizzaConfig {
  sizes: readonly ModalPizzaSize[]
  crusts: readonly ModalPizzaCrust[]
  stuffedBorders?: readonly ModalPizzaCrust[]
  flavors: readonly ModalPizzaFlavor[]
  /** `'highest'` charges the highest flavor delta; `'average'` charges the proportional mean. */
  pricingRule?: 'highest' | 'average'
  /** Enables half-and-half flavor selection (defaults to `true`). */
  allowHalfAndHalf?: boolean
  /** Maximum flavors allowed in half-and-half mode (defaults to `2`). */
  maxFlavors?: number
}

export interface MenuItemModalSelection {
  itemId: string
  itemName: string
  quantity: number
  unitPrice: number
  totalPrice: number
  notes: string
  complements: readonly {
    groupId: string
    optionId: string
    label: string
    quantity: number
    priceDelta: number
  }[]
  pizza?: {
    sizeId: string
    crustId: string
    borderId?: string
    flavorIds: readonly string[]
    isHalfAndHalf: boolean
  }
}

export interface MenuItemModalProps {
  /** Unique menu item identifier. */
  id: string
  /** Item display name. */
  name: string
  /** Detailed description of ingredients or preparation. */
  description?: string
  /** Base unit price in BRL (for pizza mode, size `basePrice` is used). */
  basePrice: number
  /** Optional strikethrough original price label. */
  originalPrice?: string
  /** Serving size badge (e.g. "Serve 2 pessoas"). */
  servingSize?: string
  /** Allergen warnings (e.g. `['Glúten', 'Lactose']`). */
  allergens?: readonly string[]
  /** Complement groups with `min`/`max` and optional per-item counters. */
  complementGroups?: readonly ComplementGroup[]
  /** Optional pizza customization configuration (half-and-half, dough, stuffed border). */
  pizzaConfig?: MenuItemPizzaConfig
  /** Controlled open state. */
  open?: boolean
  /** Initial uncontrolled open state. */
  defaultOpen?: boolean
  /** Callback when modal open state changes. */
  onOpenChange?: (open: boolean) => void
  /** Optional trigger element passed to `Dialog`. */
  trigger?: ReactNode
  /** Callback invoked with the complete customized item payload. */
  onAddToCart?: (selection: MenuItemModalSelection) => void
  className?: string
}

export function MenuItemModal({
  id,
  name,
  description,
  basePrice,
  originalPrice,
  servingSize,
  allergens,
  complementGroups = [],
  pizzaConfig,
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  onAddToCart,
  className,
}: MenuItemModalProps) {
  const cart = useCart()

  // Map<groupId, Record<optionId, quantity>>
  const [groupSelections, setGroupSelections] = useState<Record<string, Record<string, number>>>({})
  const [notes, setNotes] = useState('')
  const [quantity, setQuantity] = useState(1)

  // Pizza-specific state
  const [selectedSizeId, setSelectedSizeId] = useState(pizzaConfig?.sizes[0]?.id ?? '')
  const [selectedCrustId, setSelectedCrustId] = useState(pizzaConfig?.crusts[0]?.id ?? '')
  const [selectedBorderId, setSelectedBorderId] = useState(
    pizzaConfig?.stuffedBorders?.[0]?.id ?? '',
  )
  const [isHalfAndHalf, setIsHalfAndHalf] = useState(false)
  const [selectedFlavorIds, setSelectedFlavorIds] = useState<string[]>(() =>
    pizzaConfig?.flavors[0] ? [pizzaConfig.flavors[0].id] : [],
  )

  const maxPizzaFlavors = isHalfAndHalf ? (pizzaConfig?.maxFlavors ?? 2) : 1

  const handleToggleOption = (group: ComplementGroup, option: ComplementOption) => {
    if (option.disabled) return
    const min = group.min ?? 0
    const max = group.max ?? Infinity
    const currentGroup = groupSelections[group.id] ?? {}
    const currentQty = currentGroup[option.id] ?? 0
    const totalSelected = Object.values(currentGroup).reduce((sum, q) => sum + q, 0)

    // Single-choice radio behavior when max === 1 and no per-item quantity
    if (max === 1 && !group.allowItemQuantity) {
      if (currentQty > 0 && min === 0) {
        setGroupSelections((prev) => ({ ...prev, [group.id]: {} }))
      } else {
        setGroupSelections((prev) => ({
          ...prev,
          [group.id]: { [option.id]: 1 },
        }))
      }
      return
    }

    if (currentQty > 0) {
      const nextGroup = { ...currentGroup }
      delete nextGroup[option.id]
      setGroupSelections((prev) => ({ ...prev, [group.id]: nextGroup }))
    } else if (totalSelected < max) {
      setGroupSelections((prev) => ({
        ...prev,
        [group.id]: { ...currentGroup, [option.id]: 1 },
      }))
    }
  }

  const handleStepOption = (group: ComplementGroup, option: ComplementOption, delta: number) => {
    if (option.disabled) return
    const maxGroup = group.max ?? Infinity
    const maxOption = option.maxQuantity ?? Infinity
    const currentGroup = groupSelections[group.id] ?? {}
    const currentQty = currentGroup[option.id] ?? 0
    const totalSelected = Object.values(currentGroup).reduce((sum, q) => sum + q, 0)

    const nextQty = currentQty + delta
    if (nextQty < 0 || nextQty > maxOption) return
    if (delta > 0 && totalSelected >= maxGroup) return

    const nextGroup = { ...currentGroup }
    if (nextQty === 0) {
      delete nextGroup[option.id]
    } else {
      nextGroup[option.id] = nextQty
    }

    setGroupSelections((prev) => ({ ...prev, [group.id]: nextGroup }))
  }

  const handleToggleFlavor = (flavorId: string) => {
    setSelectedFlavorIds((prev) => {
      if (prev.includes(flavorId)) {
        return prev.filter((item) => item !== flavorId)
      }
      if (!isHalfAndHalf) {
        return [flavorId]
      }
      if (prev.length >= maxPizzaFlavors) {
        return [...prev.slice(1), flavorId]
      }
      return [...prev, flavorId]
    })
  }

  const handleHalfAndHalfChange = (checked: boolean) => {
    setIsHalfAndHalf(checked)
    if (!checked && selectedFlavorIds.length > 1) {
      setSelectedFlavorIds((prev) => prev.slice(0, 1))
    }
  }

  const { unitPrice, isValid, selectedComplements } = useMemo(() => {
    let computedUnit = basePrice

    if (pizzaConfig) {
      const sizeObj = pizzaConfig.sizes.find((s) => s.id === selectedSizeId) ?? pizzaConfig.sizes[0]
      const crustObj =
        pizzaConfig.crusts.find((c) => c.id === selectedCrustId) ?? pizzaConfig.crusts[0]
      const borderObj = pizzaConfig.stuffedBorders?.find((b) => b.id === selectedBorderId)
      const chosenFlavors = selectedFlavorIds
        .map((fId) => pizzaConfig.flavors.find((f) => f.id === fId))
        .filter((f): f is ModalPizzaFlavor => Boolean(f))

      const flavorExtra =
        chosenFlavors.length === 0
          ? 0
          : pizzaConfig.pricingRule === 'average'
            ? chosenFlavors.reduce((sum, f) => sum + f.priceDelta, 0) / chosenFlavors.length
            : Math.max(...chosenFlavors.map((f) => f.priceDelta))

      computedUnit =
        (sizeObj?.basePrice ?? basePrice) +
        (crustObj?.priceDelta ?? 0) +
        (borderObj?.priceDelta ?? 0) +
        flavorExtra
    }

    const flatComplements: {
      groupId: string
      optionId: string
      label: string
      quantity: number
      priceDelta: number
    }[] = []

    let groupsValid = true

    for (const group of complementGroups) {
      const currentGroup = groupSelections[group.id] ?? {}
      const groupTotal = Object.values(currentGroup).reduce((sum, q) => sum + q, 0)
      const min = group.min ?? 0

      if (groupTotal < min) {
        groupsValid = false
      }

      for (const option of group.options) {
        const qty = currentGroup[option.id] ?? 0
        if (qty > 0) {
          const delta = option.priceDelta ?? 0
          computedUnit += delta * qty
          flatComplements.push({
            groupId: group.id,
            optionId: option.id,
            label: qty > 1 ? `+${qty} ${option.label}` : option.label,
            quantity: qty,
            priceDelta: delta,
          })
        }
      }
    }

    const pizzaValid = pizzaConfig
      ? isHalfAndHalf
        ? selectedFlavorIds.length >= 2
        : selectedFlavorIds.length >= 1
      : true

    return {
      unitPrice: computedUnit,
      isValid: groupsValid && pizzaValid,
      selectedComplements: flatComplements,
    }
  }, [
    basePrice,
    complementGroups,
    groupSelections,
    isHalfAndHalf,
    pizzaConfig,
    selectedBorderId,
    selectedCrustId,
    selectedFlavorIds,
    selectedSizeId,
  ])

  const totalPrice = unitPrice * quantity

  const handleConfirm = () => {
    if (!isValid) return

    const flavorLabels = pizzaConfig
      ? selectedFlavorIds
          .map((fId) => pizzaConfig.flavors.find((f) => f.id === fId)?.name)
          .filter(Boolean)
          .join(' / ')
      : ''

    const complementSummary = selectedComplements.map((c) => c.label).join(', ')
    const subtitleParts = [flavorLabels, complementSummary, notes.trim()].filter(Boolean)

    cart?.addItem(
      {
        id: `${id}-${Date.now()}`,
        name,
        price: unitPrice,
        subtitle: subtitleParts.join(' • ') || undefined,
      },
      quantity,
    )

    onAddToCart?.({
      itemId: id,
      itemName: name,
      quantity,
      unitPrice,
      totalPrice,
      notes: notes.trim(),
      complements: selectedComplements,
      pizza: pizzaConfig
        ? {
            sizeId: selectedSizeId,
            crustId: selectedCrustId,
            borderId: selectedBorderId || undefined,
            flavorIds: selectedFlavorIds,
            isHalfAndHalf,
          }
        : undefined,
    })

    onOpenChange?.(false)
  }

  return (
    <Dialog
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      trigger={trigger}
      title={name}
      description={description}
      size="lg"
      className={cn('max-h-[90vh] overflow-y-auto', className)}
      footer={
        <Inline align="center" space={3} className="w-full justify-between">
          <Inline align="center" space={2} className="rounded-am-md border border-am-border p-1">
            <IconButton
              label="Diminuir quantidade"
              icon={<Minus aria-hidden="true" className="size-4" />}
              variant="tertiary"
              size="sm"
              disabled={quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            />
            <Span className="min-w-6 text-center text-sm font-semibold text-am-foreground">
              {quantity}
            </Span>
            <IconButton
              label="Aumentar quantidade"
              icon={<Plus aria-hidden="true" className="size-4" />}
              variant="tertiary"
              size="sm"
              onClick={() => setQuantity((q) => q + 1)}
            />
          </Inline>

          <Button
            variant="primary"
            disabled={!isValid}
            onClick={handleConfirm}
            className="flex-1 sm:flex-initial"
          >
            {`Adicionar • ${brlFormatter.format(totalPrice)}`}
          </Button>
        </Inline>
      }
    >
      <Stack space={5}>
        {/* Price, Serving & Allergens */}
        <Inline align="center" space={2.5} className="flex-wrap">
          <Span className="text-base font-bold text-am-foreground">
            {brlFormatter.format(
              pizzaConfig
                ? (pizzaConfig.sizes.find((s) => s.id === selectedSizeId)?.basePrice ?? basePrice)
                : basePrice,
            )}
          </Span>
          {originalPrice ? (
            <Span className="text-xs text-am-muted line-through">{originalPrice}</Span>
          ) : null}
          {servingSize ? (
            <Badge tone="neutral" appearance="soft">
              <Users aria-hidden="true" className="size-3" />
              {servingSize}
            </Badge>
          ) : null}
        </Inline>

        {allergens && allergens.length > 0 ? (
          <Alert tone="warning" title="Informação de alérgenos">
            <Inline align="center" space={1.5} className="flex-wrap">
              <AlertTriangle aria-hidden="true" className="size-3.5 shrink-0" />
              <Span>{allergens.join(' • ')}</Span>
            </Inline>
          </Alert>
        ) : null}

        {/* Pizza Builder Section */}
        {pizzaConfig ? (
          <Region aria-label="Personalização da pizza">
            <Stack space={4}>
              <Stack space={2}>
                <Inline align="center" space={2} className="justify-between">
                  <Heading level={3} className="text-sm font-semibold text-am-foreground">
                    1. Tamanho
                  </Heading>
                  <Badge tone="danger" appearance="soft">
                    Obrigatório
                  </Badge>
                </Inline>
                <Inline align="center" space={2} className="flex-wrap">
                  {pizzaConfig.sizes.map((size) => {
                    const active = selectedSizeId === size.id
                    return (
                      <Button
                        key={size.id}
                        size="sm"
                        variant={active ? 'primary' : 'secondary'}
                        aria-pressed={active}
                        onClick={() => setSelectedSizeId(size.id)}
                      >
                        {`${size.label} (${size.slices} fatias) • ${brlFormatter.format(size.basePrice)}`}
                      </Button>
                    )
                  })}
                </Inline>
              </Stack>

              <Divider />

              <Stack space={2}>
                <Inline align="center" space={2} className="justify-between">
                  <Heading level={3} className="text-sm font-semibold text-am-foreground">
                    2. Sabores
                  </Heading>
                  <Inline align="center" space={2}>
                    <Badge
                      tone={
                        (
                          isHalfAndHalf
                            ? selectedFlavorIds.length >= 2
                            : selectedFlavorIds.length >= 1
                        )
                          ? 'success'
                          : 'danger'
                      }
                      appearance="soft"
                    >
                      {`${selectedFlavorIds.length} de ${maxPizzaFlavors}`}
                    </Badge>
                  </Inline>
                </Inline>

                {pizzaConfig.allowHalfAndHalf !== false ? (
                  <Switch
                    label="Pizza meio a meio (2 sabores)"
                    checked={isHalfAndHalf}
                    onChange={(event) => handleHalfAndHalfChange(event.target.checked)}
                  />
                ) : null}

                <List className="grid gap-2 sm:grid-cols-2">
                  {pizzaConfig.flavors.map((flavor) => {
                    const selected = selectedFlavorIds.includes(flavor.id)
                    return (
                      <ListItem key={flavor.id}>
                        <Button
                          variant={selected ? 'primary' : 'secondary'}
                          size="sm"
                          aria-pressed={selected}
                          onClick={() => handleToggleFlavor(flavor.id)}
                          className="h-auto w-full justify-between py-2 text-left"
                        >
                          <Stack space={0.5} className="min-w-0 flex-1">
                            <Span className="font-semibold">{flavor.name}</Span>
                            {flavor.description ? (
                              <Span className="text-xs opacity-80">{flavor.description}</Span>
                            ) : null}
                          </Stack>
                          <Span className="shrink-0 text-xs font-semibold">
                            {flavor.priceDelta > 0
                              ? `+${brlFormatter.format(flavor.priceDelta)}`
                              : 'Incluso'}
                          </Span>
                        </Button>
                      </ListItem>
                    )
                  })}
                </List>
              </Stack>

              <Divider />

              <Stack space={2}>
                <Heading level={3} className="text-sm font-semibold text-am-foreground">
                  3. Massa e Borda
                </Heading>
                <Inline align="center" space={2} className="flex-wrap">
                  {pizzaConfig.crusts.map((crust) => {
                    const active = selectedCrustId === crust.id
                    return (
                      <Button
                        key={crust.id}
                        size="sm"
                        variant={active ? 'primary' : 'secondary'}
                        aria-pressed={active}
                        onClick={() => setSelectedCrustId(crust.id)}
                      >
                        {crust.priceDelta > 0
                          ? `${crust.label} (+${brlFormatter.format(crust.priceDelta)})`
                          : crust.label}
                      </Button>
                    )
                  })}
                </Inline>

                {pizzaConfig.stuffedBorders && pizzaConfig.stuffedBorders.length > 0 ? (
                  <Inline align="center" space={2} className="flex-wrap pt-1">
                    {pizzaConfig.stuffedBorders.map((border) => {
                      const active = selectedBorderId === border.id
                      return (
                        <Button
                          key={border.id}
                          size="sm"
                          variant={active ? 'primary' : 'tertiary'}
                          aria-pressed={active}
                          onClick={() => setSelectedBorderId(border.id)}
                        >
                          {border.priceDelta > 0
                            ? `${border.label} (+${brlFormatter.format(border.priceDelta)})`
                            : border.label}
                        </Button>
                      )
                    })}
                  </Inline>
                ) : null}
              </Stack>
            </Stack>
          </Region>
        ) : null}

        {/* Complement Groups */}
        {complementGroups.map((group) => {
          const min = group.min ?? 0
          const max = group.max
          const currentGroup = groupSelections[group.id] ?? {}
          const groupTotal = Object.values(currentGroup).reduce((sum, q) => sum + q, 0)
          const satisfied = groupTotal >= min

          return (
            <Article key={group.id} padding={3.5} background="muted" radius="md" border>
              <Stack space={3}>
                <Inline align="center" space={2} className="justify-between">
                  <Stack space={0.5}>
                    <Heading level={3} className="text-sm font-semibold text-am-foreground">
                      {group.title}
                    </Heading>
                    <Text variant="caption" className="text-xs text-am-muted">
                      {max
                        ? `Escolha ${min > 0 ? `de ${min} até ${max}` : `até ${max}`}`
                        : min > 0
                          ? `Escolha pelo menos ${min}`
                          : 'Escolha quantos quiser'}
                    </Text>
                  </Stack>

                  <Inline align="center" space={1.5}>
                    {max ? (
                      <Badge tone={satisfied ? 'success' : 'neutral'} appearance="soft">
                        {`${groupTotal} de ${max}`}
                      </Badge>
                    ) : null}
                    <Badge tone={min > 0 ? (satisfied ? 'success' : 'danger') : 'neutral'}>
                      {min > 0 ? 'Obrigatório' : 'Opcional'}
                    </Badge>
                  </Inline>
                </Inline>

                <List className="divide-y divide-am-border rounded-am-sm bg-am-surface">
                  {group.options.map((option) => {
                    const qty = currentGroup[option.id] ?? 0
                    const selected = qty > 0
                    const atGroupMax = max !== undefined && groupTotal >= max
                    const atOptionMax =
                      option.maxQuantity !== undefined && qty >= option.maxQuantity

                    return (
                      <ListItem key={option.id} className="px-3 py-2.5">
                        <Inline align="center" space={3} className="justify-between">
                          <Stack space={0.5} className="min-w-0 flex-1">
                            <Span className="text-sm font-medium text-am-foreground">
                              {qty > 1 ? `+${qty} ${option.label}` : option.label}
                            </Span>
                            {option.description ? (
                              <Span className="text-xs text-am-muted">{option.description}</Span>
                            ) : null}
                            <Span className="text-xs font-semibold text-am-primary">
                              {option.priceDelta && option.priceDelta > 0
                                ? `+ ${brlFormatter.format(option.priceDelta)}`
                                : 'Sem acréscimo'}
                            </Span>
                          </Stack>

                          {group.allowItemQuantity ? (
                            <Inline align="center" space={1.5}>
                              <IconButton
                                label={`Remover ${option.label}`}
                                icon={<Minus aria-hidden="true" className="size-3.5" />}
                                variant="secondary"
                                size="sm"
                                disabled={option.disabled || qty <= 0}
                                onClick={() => handleStepOption(group, option, -1)}
                              />
                              <Span className="min-w-5 text-center text-xs font-semibold">
                                {qty}
                              </Span>
                              <IconButton
                                label={`Adicionar ${option.label}`}
                                icon={<Plus aria-hidden="true" className="size-3.5" />}
                                variant="secondary"
                                size="sm"
                                disabled={option.disabled || atGroupMax || atOptionMax}
                                onClick={() => handleStepOption(group, option, 1)}
                              />
                            </Inline>
                          ) : (
                            <Button
                              size="sm"
                              variant={selected ? 'primary' : 'secondary'}
                              aria-pressed={selected}
                              disabled={option.disabled || (!selected && max !== 1 && atGroupMax)}
                              startIcon={
                                selected ? (
                                  <Check aria-hidden="true" className="size-3.5" />
                                ) : undefined
                              }
                              onClick={() => handleToggleOption(group, option)}
                            >
                              {selected ? 'Selecionado' : 'Selecionar'}
                            </Button>
                          )}
                        </Inline>
                      </ListItem>
                    )
                  })}
                </List>
              </Stack>
            </Article>
          )
        })}

        {/* Customer Notes */}
        <Box>
          <Textarea
            label="Observações"
            placeholder="Ex: Tirar a cebola, maionese à parte, ponto bem passado..."
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            maxLength={140}
            showCount
            rows={2}
          />
        </Box>
      </Stack>
    </Dialog>
  )
}
