import {
  MessageCircle,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { DataTable, type DataTableColumn } from '../../components/data-table/data-table'
import { Drawer } from '../../components/drawer/drawer'
import { EmptyState } from '../../components/empty-state/empty-state'
import { Input } from '../../components/input/input'
import { Link } from '../../components/link/link'
import { Switch } from '../../components/switch/switch'
import { Tabs } from '../../components/tabs/tabs'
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
import { MetricStrip } from '../data/metric-strip'

export interface LocalStoreProduct {
  id: string
  name: string
  category: string
  price: number
  unit: string
  available: boolean
  highlighted?: boolean
}

export type LocalOrderStatus = 'recebido' | 'confirmado' | 'entregue'

export interface LocalStoreOrder {
  id: string
  customerName: string
  neighborhood: string
  itemsSummary: string
  total: number
  status: LocalOrderStatus
  receivedAt: string
}

export interface LocalStoreAdminProps {
  /** Store display name. */
  storeName: string
  /** Store WhatsApp number (digits with country code, e.g. "5511999999999"). */
  whatsappNumber: string
  /** Initial catalog products. */
  initialProducts: readonly LocalStoreProduct[]
  /** Initial received order queue for `/gestao`. */
  initialOrders?: readonly LocalStoreOrder[]
  /** Initial active tab (`public` or `gestao`). */
  defaultView?: 'public' | 'gestao'
  /** Optional callback when products list changes. */
  onProductsChange?: (products: LocalStoreProduct[]) => void
  /** Optional callback when order queue changes. */
  onOrdersChange?: (orders: LocalStoreOrder[]) => void
  className?: string
}

interface BagEntry {
  product: LocalStoreProduct
  quantity: number
}

function formatBrl(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

const orderStatusMeta: Record<
  LocalOrderStatus,
  { label: string; tone: 'warning' | 'primary' | 'success' }
> = {
  recebido: { label: 'Recebido', tone: 'warning' },
  confirmado: { label: 'Confirmado', tone: 'primary' },
  entregue: { label: 'Entregue', tone: 'success' },
}

/**
 * No-login local store catalog-to-WhatsApp flow paired with a compact `/gestao`
 * admin panel (`MetricStrip`, `DataTable` + `Drawer` product CRUD, availability/highlight
 * toggles, and order queue).
 */
export function LocalStoreAdmin({
  storeName,
  whatsappNumber,
  initialProducts,
  initialOrders = [],
  defaultView = 'public',
  onProductsChange,
  onOrdersChange,
  className,
}: LocalStoreAdminProps) {
  const [activeView, setActiveView] = useState<'public' | 'gestao'>(defaultView)
  const [products, setProducts] = useState<LocalStoreProduct[]>([...initialProducts])
  const [orders, setOrders] = useState<LocalStoreOrder[]>([...initialOrders])
  const [searchQuery, setSearchQuery] = useState('')
  const [bag, setBag] = useState<BagEntry[]>([])
  const [customerName, setCustomerName] = useState('')
  const [customerNeighborhood, setCustomerNeighborhood] = useState('')

  // Drawer state for product CRUD
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftName, setDraftName] = useState('')
  const [draftCategory, setDraftCategory] = useState('')
  const [draftPrice, setDraftPrice] = useState('')
  const [draftUnit, setDraftUnit] = useState('un')
  const [draftAvailable, setDraftAvailable] = useState(true)
  const [draftHighlighted, setDraftHighlighted] = useState(false)

  const updateProducts = (next: LocalStoreProduct[]) => {
    setProducts(next)
    onProductsChange?.(next)
  }

  const updateOrders = (next: LocalStoreOrder[]) => {
    setOrders(next)
    onOrdersChange?.(next)
  }

  const publicProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return products.filter(
      (p) =>
        p.available &&
        (query.length === 0 ||
          p.name.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query)),
    )
  }, [products, searchQuery])

  const addToBag = (product: LocalStoreProduct) => {
    setBag((prev) => {
      const existing = prev.find((item) => item.product.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        )
      }
      return [...prev, { product, quantity: 1 }]
    })
  }

  const updateBagQuantity = (productId: string, nextQty: number) => {
    if (nextQty <= 0) {
      setBag((prev) => prev.filter((item) => item.product.id !== productId))
      return
    }
    setBag((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity: nextQty } : item)),
    )
  }

  const bagTotal = useMemo(
    () => bag.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0),
    [bag],
  )

  const whatsappOrderMessage = useMemo(() => {
    const header = `Olá, *${storeName}*! Gostaria de fazer um pedido:`
    const itemsText =
      bag.length > 0
        ? bag
            .map(
              (entry, i) =>
                `${i + 1}. ${entry.product.name} (${entry.quantity} ${entry.product.unit}) — ${formatBrl(entry.product.price * entry.quantity)}`,
            )
            .join('\n')
        : 'Nenhum item selecionado.'
    const customerLine =
      customerName.trim() || customerNeighborhood.trim()
        ? `\nCliente: ${customerName.trim() || 'Não informado'} | Bairro: ${customerNeighborhood.trim() || 'A combinar'}`
        : ''
    return `${header}\n\n${itemsText}\n\n*Subtotal estimado:* ${formatBrl(bagTotal)}${customerLine}\n_(Sujeito à confirmação de estoque e entrega no atendimento)_`
  }, [storeName, bag, bagTotal, customerName, customerNeighborhood])

  const whatsappHref = useMemo(() => {
    const digits = whatsappNumber.replace(/\D/g, '')
    return `https://wa.me/${digits}?text=${encodeURIComponent(whatsappOrderMessage)}`
  }, [whatsappNumber, whatsappOrderMessage])

  const openCreateDrawer = () => {
    setEditingId(null)
    setDraftName('')
    setDraftCategory('')
    setDraftPrice('')
    setDraftUnit('un')
    setDraftAvailable(true)
    setDraftHighlighted(false)
    setDrawerOpen(true)
  }

  const openEditDrawer = (product: LocalStoreProduct) => {
    setEditingId(product.id)
    setDraftName(product.name)
    setDraftCategory(product.category)
    setDraftPrice(String(product.price))
    setDraftUnit(product.unit)
    setDraftAvailable(product.available)
    setDraftHighlighted(Boolean(product.highlighted))
    setDrawerOpen(true)
  }

  const saveProduct = () => {
    const parsedPrice = Number(draftPrice.replace(',', '.'))
    if (!draftName.trim() || Number.isNaN(parsedPrice) || parsedPrice < 0) return

    if (editingId) {
      updateProducts(
        products.map((p) =>
          p.id === editingId
            ? {
                ...p,
                name: draftName.trim(),
                category: draftCategory.trim() || 'Geral',
                price: parsedPrice,
                unit: draftUnit.trim() || 'un',
                available: draftAvailable,
                highlighted: draftHighlighted,
              }
            : p,
        ),
      )
    } else {
      const nextProduct: LocalStoreProduct = {
        id: `prod-${Date.now()}`,
        name: draftName.trim(),
        category: draftCategory.trim() || 'Geral',
        price: parsedPrice,
        unit: draftUnit.trim() || 'un',
        available: draftAvailable,
        highlighted: draftHighlighted,
      }
      updateProducts([nextProduct, ...products])
    }
    setDrawerOpen(false)
  }

  const toggleProductFlag = (id: string, field: 'available' | 'highlighted', value: boolean) => {
    updateProducts(products.map((p) => (p.id === id ? { ...p, [field]: value } : p)))
  }

  const advanceOrderStatus = (orderId: string) => {
    updateOrders(
      orders.map((order) => {
        if (order.id !== orderId) return order
        const nextStatus: LocalOrderStatus = order.status === 'recebido' ? 'confirmado' : 'entregue'
        return { ...order, status: nextStatus }
      }),
    )
  }

  const adminMetrics = useMemo(() => {
    const activeCount = products.filter((p) => p.available).length
    const highlightedCount = products.filter((p) => p.highlighted).length
    const pendingCount = orders.filter((o) => o.status !== 'entregue').length
    const queueValue = orders.reduce((sum, o) => sum + o.total, 0)
    return [
      { id: 'active', label: 'Produtos ativos', value: activeCount, trend: 'up' as const },
      {
        id: 'highlighted',
        label: 'Em destaque',
        value: highlightedCount,
        trend: 'neutral' as const,
      },
      { id: 'pending', label: 'Pedidos na fila', value: pendingCount, trend: 'neutral' as const },
      {
        id: 'queue-total',
        label: 'Volume da fila',
        value: formatBrl(queueValue),
        trend: 'up' as const,
      },
    ]
  }, [products, orders])

  const columns: DataTableColumn<LocalStoreProduct>[] = [
    {
      key: 'name',
      header: 'Produto',
      cell: (row) => (
        <Stack space={0.5}>
          <Text className="text-sm font-semibold text-am-foreground">{row.name}</Text>
          <Text variant="caption" className="text-am-muted">
            {row.category} • {row.unit}
          </Text>
        </Stack>
      ),
    },
    {
      key: 'price',
      header: 'Preço',
      numeric: true,
      cell: (row) => <Span className="font-medium">{formatBrl(row.price)}</Span>,
    },
    {
      key: 'available',
      header: 'Disponível',
      cell: (row) => (
        <Switch
          label={`Disponibilidade de ${row.name}`}
          checked={row.available}
          onChange={(e) => toggleProductFlag(row.id, 'available', e.target.checked)}
        />
      ),
    },
    {
      key: 'highlighted',
      header: 'Destaque',
      cell: (row) => (
        <Switch
          label={`Destaque de ${row.name}`}
          checked={Boolean(row.highlighted)}
          onChange={(e) => toggleProductFlag(row.id, 'highlighted', e.target.checked)}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Ações',
      align: 'right',
      cell: (row) => (
        <Button variant="secondary" size="sm" onClick={() => openEditDrawer(row)}>
          Editar
        </Button>
      ),
    },
  ]

  const publicContent = (
    <Grid columns={1} space={6} className="pt-4 lg:grid-cols-12 lg:items-start">
      <Stack space={4} className="lg:col-span-7">
        <Alert tone="info" title="Compra rápida sem cadastro">
          Monte sua sacola sem login e envie pelo WhatsApp. A loja confirma estoque, preço e entrega
          no atendimento.
        </Alert>

        <Input
          label="Buscar no catálogo"
          placeholder="Digite o nome ou categoria do produto..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        {publicProducts.length === 0 ? (
          <EmptyState
            title="Nenhum produto disponível"
            description="Tente outro termo de busca ou verifique mais tarde."
          />
        ) : (
          <Grid columns={1} space={4} className="sm:grid-cols-2">
            {publicProducts.map((product) => (
              <Article
                key={product.id}
                className="flex flex-col justify-between rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-sm"
              >
                <Stack space={2}>
                  <Inline space={2} align="center" className="w-full justify-between">
                    <Badge tone="neutral">{product.category}</Badge>
                    {product.highlighted ? (
                      <Badge tone="primary">
                        <Sparkles aria-hidden="true" className="size-3" />
                        Destaque
                      </Badge>
                    ) : null}
                  </Inline>
                  <Heading level={3} className="text-base font-semibold text-am-foreground">
                    {product.name}
                  </Heading>
                  <Text className="text-lg font-bold text-am-foreground">
                    {formatBrl(product.price)}{' '}
                    <Span className="text-xs font-normal text-am-muted">/ {product.unit}</Span>
                  </Text>
                </Stack>

                <Box className="mt-4 border-t border-am-border pt-3">
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full"
                    onClick={() => addToBag(product)}
                  >
                    Adicionar à sacola
                  </Button>
                </Box>
              </Article>
            ))}
          </Grid>
        )}
      </Stack>

      {/* Public Bag to WhatsApp */}
      <Card className="lg:col-span-5">
        <Card.Content className="p-5">
          <Stack space={4}>
            <Inline space={2} align="center" className="w-full justify-between">
              <Inline space={2} align="center">
                <ShoppingBag aria-hidden="true" className="size-5 text-am-primary" />
                <Heading level={2} className="text-lg font-semibold text-am-foreground">
                  Sacola WhatsApp
                </Heading>
              </Inline>
              <Badge tone="primary">{bag.length} itens</Badge>
            </Inline>

            {bag.length === 0 ? (
              <EmptyState
                title="Sacola vazia"
                description="Adicione itens do catálogo para enviar seu pedido pelo WhatsApp."
              />
            ) : (
              <List className="divide-y divide-am-border">
                {bag.map((entry) => (
                  <ListItem key={entry.product.id} className="py-2.5">
                    <Inline space={2} align="center" className="w-full justify-between">
                      <Stack space={0.5}>
                        <Text className="text-sm font-medium text-am-foreground">
                          {entry.product.name}
                        </Text>
                        <Text variant="caption" className="text-am-muted">
                          {formatBrl(entry.product.price)} × {entry.quantity}
                        </Text>
                      </Stack>
                      <Inline space={1.5} align="center">
                        <Button
                          variant="secondary"
                          size="sm"
                          aria-label={`Diminuir quantidade de ${entry.product.name}`}
                          onClick={() => updateBagQuantity(entry.product.id, entry.quantity - 1)}
                        >
                          <Minus aria-hidden="true" className="size-3.5" />
                        </Button>
                        <Span className="min-w-6 text-center text-sm">{entry.quantity}</Span>
                        <Button
                          variant="secondary"
                          size="sm"
                          aria-label={`Aumentar quantidade de ${entry.product.name}`}
                          onClick={() => updateBagQuantity(entry.product.id, entry.quantity + 1)}
                        >
                          <Plus aria-hidden="true" className="size-3.5" />
                        </Button>
                        <Button
                          variant="tertiary"
                          size="sm"
                          aria-label={`Remover ${entry.product.name}`}
                          onClick={() => updateBagQuantity(entry.product.id, 0)}
                        >
                          <Trash2 aria-hidden="true" className="size-4 text-am-danger" />
                        </Button>
                      </Inline>
                    </Inline>
                  </ListItem>
                ))}
              </List>
            )}

            <Grid columns={1} space={3} className="sm:grid-cols-2">
              <Input
                label="Seu nome (opcional)"
                placeholder="Ex.: Maria"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <Input
                label="Bairro (opcional)"
                placeholder="Ex.: Jardim América"
                value={customerNeighborhood}
                onChange={(e) => setCustomerNeighborhood(e.target.value)}
              />
            </Grid>

            <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-3">
              <Inline space={2} align="center" className="w-full justify-between">
                <Text className="text-sm font-medium text-am-muted">Subtotal estimado</Text>
                <Text className="text-lg font-bold text-am-foreground">{formatBrl(bagTotal)}</Text>
              </Inline>
            </Box>

            <Inline space={2} wrap>
              <CopyButton
                value={whatsappOrderMessage}
                label="Copiar pedido"
                copiedLabel="Pedido copiado"
                variant="secondary"
                size="md"
              />
              <Link
                href={whatsappHref}
                external
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-am-md bg-am-primary px-4 py-2 text-sm font-semibold text-am-primary-fg no-underline hover:bg-am-primary-hover"
              >
                <MessageCircle aria-hidden="true" className="size-4" />
                <Span>Enviar pedido no WhatsApp</Span>
              </Link>
            </Inline>
          </Stack>
        </Card.Content>
      </Card>
    </Grid>
  )

  const gestaoContent = (
    <Stack space={6} className="pt-4">
      <MetricStrip items={adminMetrics} label="Indicadores do painel de gestão" />

      <Card>
        <Card.Content className="p-5">
          <Stack space={4}>
            <Inline space={3} align="center" className="w-full justify-between" wrap>
              <Inline space={2} align="center">
                <Package aria-hidden="true" className="size-5 text-am-primary" />
                <Heading level={2} className="text-lg font-semibold text-am-foreground">
                  Produtos (/gestao)
                </Heading>
              </Inline>
              <Button variant="primary" size="sm" onClick={openCreateDrawer}>
                Novo produto
              </Button>
            </Inline>

            <DataTable
              data={products}
              columns={columns}
              getRowId={(row) => row.id}
              regionLabel="Tabela de gestão de produtos"
            />
          </Stack>
        </Card.Content>
      </Card>

      <Card>
        <Card.Content className="p-5">
          <Stack space={4}>
            <Heading level={2} className="text-lg font-semibold text-am-foreground">
              Fila de Pedidos Recebidos
            </Heading>

            {orders.length === 0 ? (
              <EmptyState
                title="Sem pedidos na fila"
                description="Os pedidos enviados pelo WhatsApp registrados no atendimento aparecerão aqui."
              />
            ) : (
              <List className="space-y-3">
                {orders.map((order) => {
                  const statusInfo = orderStatusMeta[order.status]
                  return (
                    <ListItem
                      key={order.id}
                      className="rounded-am-md border border-am-border bg-am-surface-muted p-4"
                    >
                      <Inline space={3} align="center" className="w-full justify-between" wrap>
                        <Stack space={1}>
                          <Inline space={2} align="center">
                            <Text className="text-sm font-semibold text-am-foreground">
                              {order.customerName} • {order.neighborhood}
                            </Text>
                            <Badge tone={statusInfo.tone}>{statusInfo.label}</Badge>
                          </Inline>
                          <Text variant="caption" className="text-am-muted">
                            {order.itemsSummary} • {order.receivedAt}
                          </Text>
                        </Stack>

                        <Inline space={3} align="center">
                          <Text className="text-sm font-bold text-am-foreground">
                            {formatBrl(order.total)}
                          </Text>
                          {order.status !== 'entregue' ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => advanceOrderStatus(order.id)}
                            >
                              {order.status === 'recebido' ? 'Confirmar pedido' : 'Marcar entregue'}
                            </Button>
                          ) : null}
                        </Inline>
                      </Inline>
                    </ListItem>
                  )
                })}
              </List>
            )}
          </Stack>
        </Card.Content>
      </Card>
    </Stack>
  )

  return (
    <Region aria-label={`Catálogo e gestão de ${storeName}`} className={cn('w-full', className)}>
      <Stack space={4}>
        <Inline space={3} align="center" className="w-full justify-between" wrap>
          <Inline space={2} align="center">
            <Store aria-hidden="true" className="size-5 text-am-primary" />
            <Heading level={1} className="text-xl font-bold text-am-foreground">
              {storeName}
            </Heading>
          </Inline>
          <Badge tone="neutral">Fluxo sem login + /gestao</Badge>
        </Inline>

        <Tabs
          label="Alternar entre catálogo público e painel de gestão"
          value={activeView}
          onValueChange={(value) => setActiveView(value as 'public' | 'gestao')}
          items={[
            { value: 'public', label: 'Catálogo Público', content: publicContent },
            { value: 'gestao', label: 'Painel /gestao', content: gestaoContent },
          ]}
        />
      </Stack>

      <Drawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        side="right"
        title={editingId ? 'Editar produto' : 'Novo produto'}
        description="Atualize os dados do item exibido no catálogo público."
        footer={
          <Inline space={2} className="w-full justify-end">
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={saveProduct}>
              Salvar produto
            </Button>
          </Inline>
        }
      >
        <Stack space={4}>
          <Input
            label="Nome do produto"
            placeholder="Ex.: Dipirona 500mg"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            required
          />
          <Input
            label="Categoria"
            placeholder="Ex.: Analgésicos"
            value={draftCategory}
            onChange={(e) => setDraftCategory(e.target.value)}
          />
          <Grid columns={2} space={3}>
            <Input
              label="Preço (R$)"
              placeholder="12.90"
              value={draftPrice}
              onChange={(e) => setDraftPrice(e.target.value)}
              required
            />
            <Input
              label="Unidade"
              placeholder="cx, un, frasco"
              value={draftUnit}
              onChange={(e) => setDraftUnit(e.target.value)}
            />
          </Grid>
          <Switch
            label="Disponível no catálogo"
            checked={draftAvailable}
            onChange={(e) => setDraftAvailable(e.target.checked)}
          />
          <Switch
            label="Exibir em destaque"
            checked={draftHighlighted}
            onChange={(e) => setDraftHighlighted(e.target.checked)}
          />
        </Stack>
      </Drawer>
    </Region>
  )
}
