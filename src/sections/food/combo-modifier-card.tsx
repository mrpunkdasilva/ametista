import { Minus, Plus, ShoppingBag, Utensils } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Textarea } from '../../components/textarea/textarea'
import { cn } from '../../lib/cn'
import { Box, Heading, Inline, List, ListItem, Region, Span, Stack, Text } from '../../primitives'
import { useCart } from '../../providers'

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export interface ComboOption {
  /** Unique option identifier within the group. */
  id: string
  /** Display label for the modifier option. */
  label: string
  /** Additional price added to the combo base price. */
  priceDelta?: number
  /** Optional supporting description. */
  description?: string
}

export interface ComboOptionGroup {
  /** Unique modifier group identifier. */
  id: string
  /** Group title shown to the customer. */
  title: string
  /** Whether at least one option must be selected. */
  required?: boolean
  /** Single-choice radio group or multi-choice checkboxes. */
  selectionType: 'single' | 'multiple'
  /** Maximum number of selections allowed when `selectionType` is `multiple`. */
  maxSelections?: number
  /** Available options for this modifier group. */
  options: readonly ComboOption[]
}

export interface ComboModifierCardProps {
  /** Unique identifier of the combo. */
  id: string
  /** Combo display title. */
  name: string
  /** Short description of what is included in the combo. */
  description?: string
  /** Base price in BRL before modifiers. */
  basePrice: number
  /** Optional combo image URL. */
  imageUrl?: string
  /** Accessible alternative text for the image. */
  imageAlt?: string
  /** Modifier groups for customizing sides, drinks, and extras. */
  groups: readonly ComboOptionGroup[]
  /** Callback invoked when adding the customized combo to the cart. */
  onAddToCart?: (payload: {
    id: string
    name: string
    unitPrice: number
    totalPrice: number
    quantity: number
    selectedOptions: Record<string, string[]>
    notes: string
  }) => void
  className?: string
}

/**
 * Customizable snack-bar combo builder with required/optional modifier groups,
 * notes, quantity stepper, live total calculation, and `CartProvider` sync.
 */
export function ComboModifierCard({
  id,
  name,
  description,
  basePrice,
  imageUrl,
  imageAlt,
  groups,
  onAddToCart,
  className,
}: ComboModifierCardProps) {
  const cart = useCart()
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string[]>>(() => {
    const initial: Record<string, string[]> = {}
    for (const group of groups) {
      if (group.required && group.selectionType === 'single' && group.options.length > 0) {
        initial[group.id] = [group.options[0].id]
      } else {
        initial[group.id] = []
      }
    }
    return initial
  })
  const [notes, setNotes] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [validationError, setValidationError] = useState<string | null>(null)

  const optionPriceMap = useMemo(() => {
    const map = new Map<string, number>()
    for (const group of groups) {
      for (const option of group.options) {
        map.set(`${group.id}:${option.id}`, option.priceDelta ?? 0)
      }
    }
    return map
  }, [groups])

  const unitPrice = useMemo(() => {
    let delta = 0
    for (const [groupId, optionIds] of Object.entries(selectedOptions)) {
      for (const optionId of optionIds) {
        delta += optionPriceMap.get(`${groupId}:${optionId}`) ?? 0
      }
    }
    return basePrice + delta
  }, [basePrice, optionPriceMap, selectedOptions])

  const totalPrice = unitPrice * quantity

  const handleSingleChange = (groupId: string, optionId: string) => {
    setValidationError(null)
    setSelectedOptions((prev) => ({
      ...prev,
      [groupId]: [optionId],
    }))
  }

  const handleMultipleToggle = (group: ComboOptionGroup, optionId: string, checked: boolean) => {
    setValidationError(null)
    setSelectedOptions((prev) => {
      const current = prev[group.id] ?? []
      if (checked) {
        if (group.maxSelections && current.length >= group.maxSelections) {
          return prev
        }
        return {
          ...prev,
          [group.id]: [...current, optionId],
        }
      }
      return {
        ...prev,
        [group.id]: current.filter((item) => item !== optionId),
      }
    })
  }

  const handleAdd = () => {
    const missingGroup = groups.find(
      (group) => group.required && (selectedOptions[group.id]?.length ?? 0) === 0,
    )
    if (missingGroup) {
      setValidationError(`Selecione uma opção em "${missingGroup.title}".`)
      return
    }

    const summaryParts = groups
      .map((group) => {
        const chosen = selectedOptions[group.id] ?? []
        if (chosen.length === 0) return null
        const labels = chosen
          .map((optId) => group.options.find((o) => o.id === optId)?.label)
          .filter(Boolean)
        return labels.join(', ')
      })
      .filter(Boolean)

    const subtitle = [summaryParts.join(' • '), notes.trim() ? `Obs.: ${notes.trim()}` : '']
      .filter(Boolean)
      .join(' | ')

    const selectionKey = groups
      .map((g) => `${g.id}=${(selectedOptions[g.id] ?? []).join(',')}`)
      .join(';')

    cart?.addItem(
      {
        id: `${id}:${selectionKey}:${notes.trim()}`,
        name,
        price: unitPrice,
        subtitle: subtitle || undefined,
      },
      quantity,
    )

    onAddToCart?.({
      id,
      name,
      unitPrice,
      totalPrice,
      quantity,
      selectedOptions,
      notes,
    })
  }

  return (
    <Card className={cn('w-full max-w-2xl overflow-hidden', className)}>
      <Card.MediaFrame className="flex h-44 items-center justify-center bg-am-surface-muted">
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
            <Utensils aria-hidden="true" className="size-10" />
          </Stack>
        )}
      </Card.MediaFrame>

      <Card.Content className="p-6">
        <Stack space={6}>
          <Stack space={1.5}>
            <Inline align="center" space={3} className="justify-between">
              <Heading level={3} className="text-xl font-bold text-am-foreground">
                {name}
              </Heading>
              <Span className="text-base font-semibold text-am-primary">
                A partir de {brlFormatter.format(basePrice)}
              </Span>
            </Inline>
            {description ? (
              <Text variant="caption" className="text-am-muted">
                {description}
              </Text>
            ) : null}
          </Stack>

          <Stack space={5}>
            {groups.map((group) => {
              const currentSelection = selectedOptions[group.id] ?? []
              const limitReached =
                group.selectionType === 'multiple' &&
                group.maxSelections !== undefined &&
                currentSelection.length >= group.maxSelections

              return (
                <Region
                  key={group.id}
                  aria-label={group.title}
                  className="rounded-am-md border border-am-border bg-am-surface p-4"
                >
                  <Stack space={3}>
                    <Inline align="center" space={2} className="justify-between">
                      <Text className="text-sm font-semibold text-am-foreground">
                        {group.title}
                      </Text>
                      <Inline space={1.5} align="center">
                        {group.maxSelections ? (
                          <Span className="text-xs text-am-muted">
                            Até {group.maxSelections}
                          </Span>
                        ) : null}
                        <Badge tone={group.required ? 'primary' : 'neutral'}>
                          {group.required ? 'Obrigatório' : 'Opcional'}
                        </Badge>
                      </Inline>
                    </Inline>

                    {group.selectionType === 'single' ? (
                      <RadioGroup
                        label={group.title}
                        name={`combo-${id}-${group.id}`}
                        value={currentSelection[0] ?? ''}
                        onValueChange={(value) => handleSingleChange(group.id, value)}
                        options={group.options.map((option) => ({
                          value: option.id,
                          label: option.priceDelta
                            ? `${option.label} (+ ${brlFormatter.format(option.priceDelta)})`
                            : option.label,
                          description: option.description,
                        }))}
                      />
                    ) : (
                      <List className="flex flex-col gap-2">
                        {group.options.map((option) => {
                          const isChecked = currentSelection.includes(option.id)
                          const isDisabled = !isChecked && limitReached
                          const optionLabel = option.priceDelta
                            ? `${option.label} (+ ${brlFormatter.format(option.priceDelta)})`
                            : option.label

                          return (
                            <ListItem key={option.id}>
                              <Checkbox
                                label={optionLabel}
                                hint={option.description}
                                checked={isChecked}
                                disabled={isDisabled}
                                onChange={(event) =>
                                  handleMultipleToggle(group, option.id, event.target.checked)
                                }
                              />
                            </ListItem>
                          )
                        })}
                      </List>
                    )}
                  </Stack>
                </Region>
              )
            })}
          </Stack>

          <Textarea
            label="Observações do pedido"
            placeholder="Ex.: tirar cebola, ponto da carne bem passado, maionese à parte"
            rows={2}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />

          {validationError ? (
            <Box
              role="alert"
              className="rounded-am-md border border-am-danger/30 bg-am-danger-surface px-3.5 py-2.5"
            >
              <Text variant="caption" className="font-medium text-am-danger">
                {validationError}
              </Text>
            </Box>
          ) : null}

          <Inline
            align="center"
            space={4}
            className="justify-between border-t border-am-border pt-4"
          >
            <Inline align="center" space={2}>
              <Button
                variant="tertiary"
                size="sm"
                aria-label="Diminuir quantidade"
                disabled={quantity <= 1}
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
              >
                <Minus aria-hidden="true" className="size-4" />
              </Button>
              <Span
                aria-live="polite"
                className="min-w-8 text-center text-sm font-semibold text-am-foreground"
              >
                {quantity}
              </Span>
              <Button
                variant="tertiary"
                size="sm"
                aria-label="Aumentar quantidade"
                onClick={() => setQuantity((prev) => prev + 1)}
              >
                <Plus aria-hidden="true" className="size-4" />
              </Button>
            </Inline>

            <Button
              size="lg"
              onClick={handleAdd}
              startIcon={<ShoppingBag aria-hidden="true" className="size-4" />}
            >
              Adicionar • {brlFormatter.format(totalPrice)}
            </Button>
          </Inline>
        </Stack>
      </Card.Content>
    </Card>
  )
}
