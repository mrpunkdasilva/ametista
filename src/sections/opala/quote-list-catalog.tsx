import { Calculator, MapPin, MessageCircle, Minus, Plus, Store, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { EmptyState } from '../../components/empty-state/empty-state'
import { Input } from '../../components/input/input'
import { Link } from '../../components/link/link'
import { Select } from '../../components/select/select'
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
  Span,
  Stack,
  Text,
} from '../../primitives'

export type MaterialUnit = 'unidade' | 'm2' | 'saco' | 'caixa' | 'metro'

export interface StoreBranch {
  id: string
  name: string
  address: string
  hours: string
  phone: string
  whatsappNumber: string
  distanceLabel?: string
}

export interface ConstructionMaterial {
  id: string
  name: string
  category: string
  unit: MaterialUnit
  unitLabel: string
  price: number
  /** Coverage per unit in m2 or linear meters, enabling the quantity calculator. */
  coveragePerUnit?: number
  coverageLabel?: string
  sku?: string
}

export interface QuoteListItem {
  material: ConstructionMaterial
  quantity: number
}

export interface QuoteListCatalogProps {
  /** Available store branches for local pickup or regional quote routing. */
  stores: readonly StoreBranch[]
  /** Construction materials catalog items. */
  materials: readonly ConstructionMaterial[]
  /** Initial selected store ID. */
  defaultStoreId?: string
  /** Initial quote items. */
  defaultQuoteItems?: readonly QuoteListItem[]
  /** Callback invoked when the user changes the active branch. */
  onStoreChange?: (store: StoreBranch) => void
  /** Callback invoked when the quote list changes. */
  onQuoteChange?: (items: QuoteListItem[]) => void
  className?: string
}

function formatBrl(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

function buildWhatsAppLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

/**
 * Multi-branch construction materials catalog with unit/m²/bag calculator,
 * quote list builder, and formatted WhatsApp quote generator.
 */
export function QuoteListCatalog({
  stores,
  materials,
  defaultStoreId,
  defaultQuoteItems = [],
  onStoreChange,
  onQuoteChange,
  className,
}: QuoteListCatalogProps) {
  const [selectedStoreId, setSelectedStoreId] = useState<string>(
    defaultStoreId ?? stores[0]?.id ?? '',
  )
  const [activeCategory, setActiveCategory] = useState<string>('Todas')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [calcInputs, setCalcInputs] = useState<Record<string, string>>({})
  const [quoteItems, setQuoteItems] = useState<QuoteListItem[]>([...defaultQuoteItems])
  const [customerNote, setCustomerNote] = useState<string>('')

  const activeStore = useMemo(
    () => stores.find((s) => s.id === selectedStoreId) ?? stores[0],
    [stores, selectedStoreId],
  )

  const categories = useMemo(() => {
    const unique = Array.from(new Set(materials.map((m) => m.category)))
    return ['Todas', ...unique]
  }, [materials])

  const filteredMaterials = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return materials.filter((item) => {
      const matchesCategory = activeCategory === 'Todas' || item.category === activeCategory
      const matchesQuery =
        query.length === 0 ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.sku?.toLowerCase().includes(query) ?? false)
      return matchesCategory && matchesQuery
    })
  }, [materials, activeCategory, searchQuery])

  const updateQuoteItems = (next: QuoteListItem[]) => {
    setQuoteItems(next)
    onQuoteChange?.(next)
  }

  const addMaterialToQuote = (material: ConstructionMaterial, quantityToAdd = 1) => {
    const safeQty = Math.max(1, Math.round(quantityToAdd))
    const existing = quoteItems.find((entry) => entry.material.id === material.id)
    if (existing) {
      updateQuoteItems(
        quoteItems.map((entry) =>
          entry.material.id === material.id
            ? { ...entry, quantity: entry.quantity + safeQty }
            : entry,
        ),
      )
      return
    }
    updateQuoteItems([...quoteItems, { material, quantity: safeQty }])
  }

  const updateItemQuantity = (materialId: string, nextQty: number) => {
    if (nextQty <= 0) {
      updateQuoteItems(quoteItems.filter((entry) => entry.material.id !== materialId))
      return
    }
    updateQuoteItems(
      quoteItems.map((entry) =>
        entry.material.id === materialId ? { ...entry, quantity: nextQty } : entry,
      ),
    )
  }

  const estimatedTotal = useMemo(
    () => quoteItems.reduce((sum, item) => sum + item.material.price * item.quantity, 0),
    [quoteItems],
  )

  const formattedQuoteMessage = useMemo(() => {
    const storeHeader = activeStore
      ? `Olá! Gostaria de solicitar um orçamento na unidade *${activeStore.name}* (${activeStore.address}).`
      : 'Olá! Gostaria de solicitar um orçamento.'

    if (quoteItems.length === 0) {
      return storeHeader
    }

    const lines = quoteItems.map(
      (item, index) =>
        `${index + 1}. ${item.material.name} — ${item.quantity} ${item.material.unitLabel} (est. ${formatBrl(item.material.price * item.quantity)})`,
    )

    const noteLine = customerNote.trim() ? `\nObservações: ${customerNote.trim()}` : ''
    return `${storeHeader}\n\n*Itens da Lista de Orçamento:*\n${lines.join('\n')}\n\n*Total estimado:* ${formatBrl(estimatedTotal)}${noteLine}`
  }, [activeStore, quoteItems, estimatedTotal, customerNote])

  const storeOptions = useMemo(
    () =>
      stores.map((store) => ({
        value: store.id,
        label: store.distanceLabel ? `${store.name} (${store.distanceLabel})` : store.name,
      })),
    [stores],
  )

  return (
    <Region
      aria-label="Catálogo de orçamento para materiais de construção"
      className={cn('w-full', className)}
    >
      <Stack space={6}>
        {/* Top Store / Branch Selector */}
        <Card>
          <Card.Content className="p-5">
            <Grid columns={1} space={4} className="lg:grid-cols-12 lg:items-end">
              <Box className="lg:col-span-5">
                <Select
                  label="Unidade mais próxima"
                  options={storeOptions}
                  value={activeStore?.id ?? null}
                  onValueChange={(value) => {
                    if (!value) return
                    setSelectedStoreId(value)
                    const found = stores.find((s) => s.id === value)
                    if (found) onStoreChange?.(found)
                  }}
                />
              </Box>
              {activeStore ? (
                <Box className="lg:col-span-7">
                  <Stack
                    space={1.5}
                    className="rounded-am-md border border-am-border bg-am-surface-muted p-3.5"
                  >
                    <Inline space={2} align="center" wrap>
                      <Store aria-hidden="true" className="size-4 text-am-primary" />
                      <Text className="text-sm font-semibold text-am-foreground">
                        {activeStore.name}
                      </Text>
                      {activeStore.distanceLabel ? (
                        <Badge tone="primary">{activeStore.distanceLabel}</Badge>
                      ) : null}
                    </Inline>
                    <Inline space={4} wrap className="text-xs text-am-muted">
                      <Inline space={1} align="center">
                        <MapPin aria-hidden="true" className="size-3.5" />
                        <Span>{activeStore.address}</Span>
                      </Inline>
                      <Span>{activeStore.hours}</Span>
                      <Span>{activeStore.phone}</Span>
                    </Inline>
                  </Stack>
                </Box>
              ) : null}
            </Grid>
          </Card.Content>
        </Card>

        {/* Main Workspace: Catalog + Quote List Builder */}
        <Grid columns={1} space={6} className="lg:grid-cols-12 lg:items-start">
          <Stack space={4} className="lg:col-span-7">
            <Inline space={3} align="end" className="w-full justify-between" wrap>
              <Box className="min-w-[220px] flex-1">
                <Input
                  label="Buscar material"
                  placeholder="Ex.: Cimento, porcelanato, tubo PVC..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </Box>
            </Inline>

            <Inline space={2} wrap role="group" aria-label="Categorias de materiais">
              {categories.map((category) => {
                const isActive = activeCategory === category
                return (
                  <Button
                    key={category}
                    variant={isActive ? 'primary' : 'secondary'}
                    size="sm"
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </Button>
                )
              })}
            </Inline>

            {filteredMaterials.length === 0 ? (
              <EmptyState
                title="Nenhum material encontrado"
                description="Tente limpar os filtros ou buscar por outro nome ou código."
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setActiveCategory('Todas')
                      setSearchQuery('')
                    }}
                  >
                    Limpar filtros
                  </Button>
                }
              />
            ) : (
              <Grid columns={1} space={4} className="sm:grid-cols-2">
                {filteredMaterials.map((material) => {
                  const rawInput = calcInputs[material.id] ?? ''
                  const numericArea = Number(rawInput.replace(',', '.'))
                  const suggestedUnits =
                    material.coveragePerUnit && numericArea > 0
                      ? Math.ceil(numericArea / material.coveragePerUnit)
                      : null

                  return (
                    <Article
                      key={material.id}
                      className="flex flex-col justify-between rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-sm"
                    >
                      <Stack space={3}>
                        <Inline space={2} align="center" className="w-full justify-between">
                          <Badge tone="neutral">{material.category}</Badge>
                          {material.sku ? (
                            <Text variant="caption" className="text-am-muted">
                              SKU {material.sku}
                            </Text>
                          ) : null}
                        </Inline>

                        <Stack space={1}>
                          <Heading level={3} className="text-base font-semibold text-am-foreground">
                            {material.name}
                          </Heading>
                          <Text variant="caption" className="text-am-muted">
                            {formatBrl(material.price)} / {material.unitLabel}
                          </Text>
                        </Stack>

                        {material.coveragePerUnit ? (
                          <Stack
                            space={2}
                            className="rounded-am-md border border-am-border bg-am-surface-muted p-3"
                          >
                            <Inline space={1.5} align="center">
                              <Calculator aria-hidden="true" className="size-3.5 text-am-primary" />
                              <Text variant="caption" className="font-semibold text-am-foreground">
                                Calculadora (
                                {material.coverageLabel ??
                                  `${material.coveragePerUnit} por ${material.unitLabel}`}
                                )
                              </Text>
                            </Inline>
                            <Input
                              label={`Área ou medida para ${material.name}`}
                              placeholder="Ex.: 24"
                              value={rawInput}
                              onChange={(e) =>
                                setCalcInputs((prev) => ({
                                  ...prev,
                                  [material.id]: e.target.value,
                                }))
                              }
                            />
                            {suggestedUnits !== null ? (
                              <Text variant="caption" className="font-medium text-am-primary">
                                Sugestão: {suggestedUnits} {material.unitLabel}
                              </Text>
                            ) : null}
                          </Stack>
                        ) : null}
                      </Stack>

                      <Box className="mt-4 border-t border-am-border pt-3">
                        <Button
                          variant="primary"
                          size="sm"
                          className="w-full"
                          onClick={() => addMaterialToQuote(material, suggestedUnits ?? 1)}
                        >
                          {suggestedUnits !== null
                            ? `Adicionar ${suggestedUnits} ${material.unitLabel} ao orçamento`
                            : 'Adicionar ao orçamento'}
                        </Button>
                      </Box>
                    </Article>
                  )
                })}
              </Grid>
            )}
          </Stack>

          {/* Quote List Builder & WhatsApp Generator */}
          <Card className="lg:col-span-5">
            <Card.Content className="p-5">
              <Stack space={4}>
                <Inline space={2} align="center" className="w-full justify-between">
                  <Heading level={2} className="text-lg font-semibold text-am-foreground">
                    Lista de Orçamento
                  </Heading>
                  <Badge tone="primary">{quoteItems.length} itens</Badge>
                </Inline>

                {quoteItems.length === 0 ? (
                  <EmptyState
                    title="Sua lista está vazia"
                    description="Adicione materiais ao lado para gerar seu orçamento formatado via WhatsApp."
                  />
                ) : (
                  <List className="divide-y divide-am-border">
                    {quoteItems.map((entry) => (
                      <ListItem key={entry.material.id} className="py-3">
                        <Stack space={2}>
                          <Inline space={2} align="start" className="w-full justify-between">
                            <Stack space={0.5}>
                              <Text className="text-sm font-semibold text-am-foreground">
                                {entry.material.name}
                              </Text>
                              <Text variant="caption" className="text-am-muted">
                                {formatBrl(entry.material.price)} × {entry.quantity}{' '}
                                {entry.material.unitLabel}
                              </Text>
                            </Stack>
                            <Text className="text-sm font-semibold text-am-foreground">
                              {formatBrl(entry.material.price * entry.quantity)}
                            </Text>
                          </Inline>

                          <Inline space={2} align="center" className="w-full justify-between">
                            <Inline space={1.5} align="center">
                              <Button
                                variant="secondary"
                                size="sm"
                                aria-label={`Diminuir quantidade de ${entry.material.name}`}
                                onClick={() =>
                                  updateItemQuantity(entry.material.id, entry.quantity - 1)
                                }
                              >
                                <Minus aria-hidden="true" className="size-3.5" />
                              </Button>
                              <Span className="min-w-8 text-center text-sm font-medium">
                                {entry.quantity}
                              </Span>
                              <Button
                                variant="secondary"
                                size="sm"
                                aria-label={`Aumentar quantidade de ${entry.material.name}`}
                                onClick={() =>
                                  updateItemQuantity(entry.material.id, entry.quantity + 1)
                                }
                              >
                                <Plus aria-hidden="true" className="size-3.5" />
                              </Button>
                            </Inline>

                            <Button
                              variant="tertiary"
                              size="sm"
                              aria-label={`Remover ${entry.material.name} da lista`}
                              onClick={() => updateItemQuantity(entry.material.id, 0)}
                            >
                              <Trash2 aria-hidden="true" className="size-4 text-am-danger" />
                            </Button>
                          </Inline>
                        </Stack>
                      </ListItem>
                    ))}
                  </List>
                )}

                <Input
                  label="Observações para a loja (opcional)"
                  placeholder="Ex.: Entrega no bairro Centro, precisa de nota fiscal"
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                />

                <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-3.5">
                  <Inline space={2} align="center" className="w-full justify-between">
                    <Text className="text-sm font-medium text-am-muted">Total estimado</Text>
                    <Text className="text-lg font-bold text-am-foreground">
                      {formatBrl(estimatedTotal)}
                    </Text>
                  </Inline>
                </Box>

                <Stack space={2}>
                  <Text variant="caption" className="font-medium text-am-muted">
                    Prévia da mensagem para WhatsApp
                  </Text>
                  <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-3">
                    <Text variant="caption" className="whitespace-pre-line text-am-foreground">
                      {formattedQuoteMessage}
                    </Text>
                  </Box>
                </Stack>

                <Inline space={2} wrap>
                  <CopyButton
                    value={formattedQuoteMessage}
                    label="Copiar orçamento"
                    copiedLabel="Orçamento copiado"
                    variant="secondary"
                    size="md"
                  />
                  {activeStore ? (
                    <Link
                      href={buildWhatsAppLink(activeStore.whatsappNumber, formattedQuoteMessage)}
                      external
                      className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-am-md bg-am-primary px-4 py-2 text-sm font-semibold text-am-primary-fg no-underline hover:bg-am-primary-hover"
                    >
                      <MessageCircle aria-hidden="true" className="size-4" />
                      <Span>Enviar orçamento no WhatsApp</Span>
                    </Link>
                  ) : null}
                </Inline>
              </Stack>
            </Card.Content>
          </Card>
        </Grid>
      </Stack>
    </Region>
  )
}
