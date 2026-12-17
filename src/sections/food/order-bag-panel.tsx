import {
  Bike,
  CheckCircle2,
  Gift,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { CopyButton } from '../../components/copy-button/copy-button'
import { Divider } from '../../components/divider/divider'
import { Drawer } from '../../components/drawer/drawer'
import { EmptyState } from '../../components/empty-state/empty-state'
import { IconButton } from '../../components/icon-button/icon-button'
import { Input } from '../../components/input/input'
import { MaskedInput } from '../../components/masked-input/masked-input'
import { Progress } from '../../components/progress/progress'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Select, type SelectOption } from '../../components/select/select'
import { Switch } from '../../components/switch/switch'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import { cn } from '../../lib/cn'
import {
  Article,
  Aside,
  Box,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Heading,
  Inline,
  List,
  ListItem,
  Region,
  Span,
  Stack,
  Text,
} from '../../primitives'
import { useCart, type CartProviderItem } from '../../providers'
import type { StoreOrderMode } from './store-header'

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export type PaymentMethod = 'pix' | 'card' | 'cash'

export interface BagUpsellItem {
  id: string
  name: string
  price: number
  subtitle?: string
}

export interface DeliveryNeighborhood {
  id: string
  name: string
  fee: number
  eta: string
}

export interface CouponDefinition {
  code: string
  /** Discount value: percentage (0-100) when `type === 'percent'`, or fixed BRL amount when `type === 'fixed'`. */
  value: number
  type: 'percent' | 'fixed'
  label?: string
}

export interface LoyaltyInfo {
  currentOrders: number
  targetOrders: number
  rewardLabel: string
}

export interface OrderSubmissionPayload {
  items: readonly CartProviderItem[]
  orderMode: StoreOrderMode
  customerName: string
  customerPhone: string
  address?: string
  neighborhoodId?: string
  cep?: string
  paymentMethod: PaymentMethod
  cashChangeFor?: string
  couponCode?: string
  tip: number
  cashbackApplied: number
  subtotal: number
  deliveryFee: number
  discount: number
  total: number
  whatsappSummary: string
}

export interface OrderBagPanelProps {
  /** Storefront name included in the WhatsApp order summary. */
  storeName?: string
  /** Current fulfillment mode (affects delivery fee & address fields). */
  orderMode?: StoreOrderMode
  /** Optional standalone items (when not wrapped in `CartProvider`). */
  items?: readonly CartProviderItem[]
  /** Minimum order value in BRL for the progress bar. */
  minOrderValue?: number
  /** Suggested cross-sell / upsell items ("Complete seu pedido"). */
  upsellItems?: readonly BagUpsellItem[]
  /** Neighborhood freight options. */
  neighborhoods?: readonly DeliveryNeighborhood[]
  /** Default CEP freight fee when CEP lookup matches. */
  defaultCepFee?: { fee: number; eta: string; neighborhoodLabel: string }
  /** Available promo coupons. */
  availableCoupons?: readonly CouponDefinition[]
  /** Tip amounts in BRL (defaults to `[0, 3, 5, 10]`). */
  tipOptions?: readonly number[]
  /** Loyalty card progress. */
  loyalty?: LoyaltyInfo
  /** Available customer cashback balance in BRL. */
  cashbackBalance?: number
  /** Pix copy-and-paste code displayed when `paymentMethod === 'pix'`. */
  pixCode?: string
  /** Optional live tracking timeline steps (shown immediately if provided, or after order placement). */
  trackingSteps?: readonly TimelineItem[]
  /** Optional callback invoked when an order is placed. */
  onSubmitOrder?: (payload: OrderSubmissionPayload) => void
  /** Optional callback when user adds an upsell item (also syncs with `CartProvider`). */
  onAddUpsell?: (item: BagUpsellItem) => void
  className?: string
}

const DEFAULT_TRACKING_STEPS: readonly TimelineItem[] = [
  {
    id: 'received',
    title: 'Pedido recebido',
    description: 'Aguardando confirmação da cozinha.',
    timestamp: 'Agora',
    status: 'completed',
  },
  {
    id: 'preparing',
    title: 'Em preparo',
    description: 'Seus itens estão sendo preparados com cuidado.',
    timestamp: 'Em andamento',
    status: 'current',
  },
  {
    id: 'out-for-delivery',
    title: 'Saiu para entrega',
    description: 'Entregador a caminho do seu endereço.',
    status: 'upcoming',
  },
  {
    id: 'delivered',
    title: 'Entregue',
    description: 'Bom apetite!',
    status: 'upcoming',
  },
]

export function OrderBagPanel({
  storeName = 'Cardápio Web',
  orderMode = 'delivery',
  items: standaloneItems,
  minOrderValue = 30,
  upsellItems = [],
  neighborhoods = [],
  defaultCepFee = { fee: 7.5, eta: '30-40 min', neighborhoodLabel: 'Centro' },
  availableCoupons = [],
  tipOptions = [0, 3, 5, 10],
  loyalty,
  cashbackBalance = 0,
  pixCode = '00020126580014br.gov.bcb.pix0136ametista-food-pix-checkout5204000053039865802BR5913CARDAPIO WEB6009SAO PAULO62070503***6304ABCD',
  trackingSteps,
  onSubmitOrder,
  onAddUpsell,
  className,
}: OrderBagPanelProps) {
  const cart = useCart()
  const [mobileOpen, setMobileOpen] = useState(false)

  // Local fallback items state if used without CartProvider and without controlled items
  const [localItems, setLocalItems] = useState<CartProviderItem[]>([])
  const activeItems = cart ? cart.items : (standaloneItems ?? localItems)

  // Freight & neighborhood
  const [selectedNeighborhoodId, setSelectedNeighborhoodId] = useState<string | null>(
    neighborhoods[0]?.id ?? null,
  )
  const [cepInput, setCepInput] = useState('')
  const [cepResolved, setCepResolved] = useState<{
    fee: number
    eta: string
    label: string
  } | null>(null)

  // Coupon & cashback & tip
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<CouponDefinition | null>(null)
  const [couponError, setCouponError] = useState('')
  const [tip, setTip] = useState<number>(0)
  const [useCashback, setUseCashback] = useState(false)

  // Checkout fields
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [addressLine, setAddressLine] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix')
  const [cashChangeFor, setCashChangeFor] = useState('')
  const [noChangeNeeded, setNoChangeNeeded] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)

  const subtotal = useMemo(
    () => activeItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [activeItems],
  )
  const totalCount = useMemo(
    () => activeItems.reduce((sum, item) => sum + item.quantity, 0),
    [activeItems],
  )

  const selectedNeighborhood = neighborhoods.find((n) => n.id === selectedNeighborhoodId)

  const deliveryFee = useMemo(() => {
    if (orderMode !== 'delivery') return 0
    if (cepResolved) return cepResolved.fee
    if (selectedNeighborhood) return selectedNeighborhood.fee
    return 0
  }, [cepResolved, orderMode, selectedNeighborhood])

  const deliveryEta = useMemo(() => {
    if (orderMode !== 'delivery') return null
    if (cepResolved) return cepResolved.eta
    return selectedNeighborhood?.eta ?? null
  }, [cepResolved, orderMode, selectedNeighborhood])

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon) return 0
    if (appliedCoupon.type === 'percent') {
      return Math.min(subtotal, (subtotal * appliedCoupon.value) / 100)
    }
    return Math.min(subtotal, appliedCoupon.value)
  }, [appliedCoupon, subtotal])

  const cashbackApplied = useMemo(() => {
    if (!useCashback || cashbackBalance <= 0) return 0
    return Math.min(cashbackBalance, Math.max(0, subtotal - couponDiscount))
  }, [cashbackBalance, couponDiscount, subtotal, useCashback])

  const total = Math.max(0, subtotal + deliveryFee + tip - couponDiscount - cashbackApplied)
  const missingForMinOrder = Math.max(0, minOrderValue - subtotal)
  const minOrderReached = subtotal >= minOrderValue

  const whatsappSummary = useMemo(() => {
    const lines = [
      `*Pedido - ${storeName}*`,
      `Modalidade: ${orderMode === 'delivery' ? 'Entrega' : orderMode === 'pickup' ? 'Retirada' : 'Salão / Mesa'}`,
      ...activeItems.map(
        (item) =>
          `• ${item.quantity}x ${item.name}${item.subtitle ? ` (${item.subtitle})` : ''} — ${brlFormatter.format(item.price * item.quantity)}`,
      ),
      `Subtotal: ${brlFormatter.format(subtotal)}`,
    ]
    if (deliveryFee > 0) lines.push(`Taxa de entrega: ${brlFormatter.format(deliveryFee)}`)
    if (tip > 0) lines.push(`Gorjeta: ${brlFormatter.format(tip)}`)
    if (couponDiscount > 0) lines.push(`Desconto: -${brlFormatter.format(couponDiscount)}`)
    if (cashbackApplied > 0) lines.push(`Cashback: -${brlFormatter.format(cashbackApplied)}`)
    lines.push(`*Total: ${brlFormatter.format(total)}*`)
    if (customerName) lines.push(`Cliente: ${customerName} (${customerPhone || 'sem telefone'})`)
    if (orderMode === 'delivery' && addressLine) lines.push(`Endereço: ${addressLine}`)
    lines.push(
      `Pagamento: ${paymentMethod === 'pix' ? 'Pix' : paymentMethod === 'card' ? 'Cartão na entrega' : `Dinheiro${noChangeNeeded ? ' (sem troco)' : cashChangeFor ? ` (troco p/ ${cashChangeFor})` : ''}`}`,
    )
    return lines.join('\n')
  }, [
    activeItems,
    addressLine,
    cashChangeFor,
    cashbackApplied,
    couponDiscount,
    customerName,
    customerPhone,
    deliveryFee,
    noChangeNeeded,
    orderMode,
    paymentMethod,
    storeName,
    subtotal,
    tip,
    total,
  ])

  const handleUpdateQty = (itemId: string, nextQty: number) => {
    if (cart) {
      cart.updateQuantity(itemId, nextQty)
      return
    }
    setLocalItems((prev) =>
      nextQty <= 0
        ? prev.filter((item) => item.id !== itemId)
        : prev.map((item) => (item.id === itemId ? { ...item, quantity: nextQty } : item)),
    )
  }

  const handleAddUpsellItem = (upsell: BagUpsellItem) => {
    if (cart) {
      cart.addItem(
        {
          id: upsell.id,
          name: upsell.name,
          price: upsell.price,
          subtitle: upsell.subtitle,
        },
        1,
      )
    } else if (!standaloneItems) {
      setLocalItems((prev) => {
        const existing = prev.find((i) => i.id === upsell.id)
        if (existing) {
          return prev.map((i) => (i.id === upsell.id ? { ...i, quantity: i.quantity + 1 } : i))
        }
        return [...prev, { ...upsell, quantity: 1 }]
      })
    }
    onAddUpsell?.(upsell)
  }

  const handleApplyCoupon = () => {
    const normalized = couponInput.trim().toUpperCase()
    if (!normalized) return
    const match = availableCoupons.find((c) => c.code.toUpperCase() === normalized)
    if (!match) {
      setCouponError('Cupom inválido ou expirado.')
      return
    }
    setAppliedCoupon(match)
    setCouponError('')
    setCouponInput('')
  }

  const handleCalculateCep = () => {
    const digits = cepInput.replace(/\D/g, '')
    if (digits.length < 8) return
    setCepResolved({
      fee: defaultCepFee.fee,
      eta: defaultCepFee.eta,
      label: `${defaultCepFee.neighborhoodLabel} (CEP ${cepInput})`,
    })
  }

  const handlePlaceOrder = () => {
    if (activeItems.length === 0 || !minOrderReached) return
    setOrderPlaced(true)
    onSubmitOrder?.({
      items: activeItems,
      orderMode,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      address: addressLine.trim() || undefined,
      neighborhoodId: selectedNeighborhoodId ?? undefined,
      cep: cepInput.trim() || undefined,
      paymentMethod,
      cashChangeFor: paymentMethod === 'cash' && !noChangeNeeded ? cashChangeFor : undefined,
      couponCode: appliedCoupon?.code,
      tip,
      cashbackApplied,
      subtotal,
      deliveryFee,
      discount: couponDiscount,
      total,
      whatsappSummary,
    })
  }

  const neighborhoodOptions: SelectOption[] = neighborhoods.map((n) => ({
    value: n.id,
    label: `${n.name} (${brlFormatter.format(n.fee)} • ${n.eta})`,
  }))

  const activeTracking = trackingSteps ?? (orderPlaced ? DEFAULT_TRACKING_STEPS : null)

  const bagContent = (
    <Stack space={4}>
      {/* Minimum Order Progress */}
      {minOrderValue > 0 ? (
        <Box padding={3} background="muted" radius="md" border>
          <Stack space={1.5}>
            <Progress
              value={Math.min(subtotal, minOrderValue)}
              max={minOrderValue}
              label={
                minOrderReached
                  ? 'Pedido mínimo atingido!'
                  : `Faltam ${brlFormatter.format(missingForMinOrder)} para o pedido mínimo`
              }
              showValue
            />
          </Stack>
        </Box>
      ) : null}

      {/* Loyalty Progress */}
      {loyalty ? (
        <Box padding={3} background="muted" radius="md" border>
          <Stack space={1.5}>
            <Inline align="center" space={1.5}>
              <Gift aria-hidden="true" className="size-4 text-am-primary" />
              <Span className="text-xs font-semibold text-am-foreground">
                Fidelidade: {loyalty.rewardLabel}
              </Span>
            </Inline>
            <Progress
              value={loyalty.currentOrders}
              max={loyalty.targetOrders}
              label={`${loyalty.currentOrders} de ${loyalty.targetOrders} pedidos`}
            />
          </Stack>
        </Box>
      ) : null}

      {/* Items List */}
      {activeItems.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag aria-hidden="true" className="size-6" />}
          title="Sua sacola está vazia"
          description="Adicione itens do cardápio para começar seu pedido."
        />
      ) : (
        <List className="divide-y divide-am-border rounded-am-md border border-am-border bg-am-surface">
          {activeItems.map((item) => (
            <ListItem key={item.id} className="p-3">
              <Inline align="start" space={3} className="justify-between">
                <Stack space={0.5} className="min-w-0 flex-1">
                  <Span className="text-sm font-semibold text-am-foreground">{item.name}</Span>
                  {item.subtitle ? (
                    <Span className="text-xs text-am-muted">{item.subtitle}</Span>
                  ) : null}
                  <Span className="text-xs font-semibold text-am-primary">
                    {brlFormatter.format(item.price * item.quantity)}
                  </Span>
                </Stack>

                <Inline align="center" space={1}>
                  <IconButton
                    label={
                      item.quantity <= 1 ? `Remover ${item.name}` : `Diminuir ${item.name}`
                    }
                    icon={
                      item.quantity <= 1 ? (
                        <Trash2 aria-hidden="true" className="size-3.5" />
                      ) : (
                        <Minus aria-hidden="true" className="size-3.5" />
                      )
                    }
                    variant="secondary"
                    size="sm"
                    onClick={() => handleUpdateQty(item.id, item.quantity - 1)}
                  />
                  <Span className="min-w-5 text-center text-xs font-semibold">
                    {item.quantity}
                  </Span>
                  <IconButton
                    label={`Aumentar ${item.name}`}
                    icon={<Plus aria-hidden="true" className="size-3.5" />}
                    variant="secondary"
                    size="sm"
                    onClick={() => handleUpdateQty(item.id, item.quantity + 1)}
                  />
                </Inline>
              </Inline>
            </ListItem>
          ))}
        </List>
      )}

      {/* Upsell / Cross-sell Strip */}
      {upsellItems.length > 0 ? (
        <Region aria-label="Complete seu pedido">
          <Stack space={2}>
            <Inline align="center" space={1.5}>
              <Sparkles aria-hidden="true" className="size-4 text-am-primary" />
              <Heading level={3} className="text-xs font-semibold uppercase tracking-wide text-am-muted">
                Complete seu pedido
              </Heading>
            </Inline>
            <List className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {upsellItems.map((upsell) => (
                <ListItem key={upsell.id}>
                  <Article padding={2.5} background="muted" radius="md" border>
                    <Inline align="center" space={2} className="justify-between">
                      <Stack space={0.5} className="min-w-0 flex-1">
                        <Span className="truncate text-xs font-semibold text-am-foreground">
                          {upsell.name}
                        </Span>
                        <Span className="text-xs text-am-muted">
                          {brlFormatter.format(upsell.price)}
                        </Span>
                      </Stack>
                      <Button
                        size="sm"
                        variant="secondary"
                        startIcon={<Plus aria-hidden="true" className="size-3.5" />}
                        onClick={() => handleAddUpsellItem(upsell)}
                      >
                        Adicionar
                      </Button>
                    </Inline>
                  </Article>
                </ListItem>
              ))}
            </List>
          </Stack>
        </Region>
      ) : null}

      {/* Delivery Freight Calculator */}
      {orderMode === 'delivery' && (neighborhoods.length > 0 || defaultCepFee) ? (
        <Stack space={2.5}>
          <Inline align="center" space={1.5}>
            <Truck aria-hidden="true" className="size-4 text-am-primary" />
            <Heading level={3} className="text-xs font-semibold uppercase tracking-wide text-am-muted">
              Frete por bairro ou CEP
            </Heading>
          </Inline>

          {neighborhoods.length > 0 ? (
            <Select
              label="Bairro"
              options={neighborhoodOptions}
              value={selectedNeighborhoodId}
              onValueChange={(next) => {
                setSelectedNeighborhoodId(next)
                setCepResolved(null)
              }}
              placeholder="Selecione o bairro"
            />
          ) : null}

          <Inline align="end" space={2}>
            <Box className="flex-1">
              <MaskedInput
                label="CEP"
                mask="cep"
                value={cepInput}
                onValueChange={(masked) => setCepInput(masked)}
                placeholder="00000-000"
              />
            </Box>
            <Button size="md" variant="secondary" onClick={handleCalculateCep}>
              Calcular
            </Button>
          </Inline>

          {cepResolved ? (
            <Text variant="caption" className="text-xs text-am-success">
              {`${cepResolved.label}: ${brlFormatter.format(cepResolved.fee)} • ${cepResolved.eta}`}
            </Text>
          ) : deliveryEta ? (
            <Text variant="caption" className="text-xs text-am-muted">
              {`Previsão de entrega: ${deliveryEta}`}
            </Text>
          ) : null}
        </Stack>
      ) : null}

      {/* Coupon & Cashback */}
      <Stack space={2.5}>
        <Inline align="end" space={2}>
          <Box className="flex-1">
            <Input
              label="Cupom de desconto"
              value={couponInput}
              onChange={(event) => {
                setCouponInput(event.target.value)
                setCouponError('')
              }}
              placeholder="Ex: PRIMEIRA10"
              error={couponError || undefined}
            />
          </Box>
          <Button size="md" variant="secondary" onClick={handleApplyCoupon}>
            Aplicar
          </Button>
        </Inline>

        {appliedCoupon ? (
          <Inline align="center" space={2} className="justify-between">
            <Badge tone="success" appearance="soft">
              <Tag aria-hidden="true" className="size-3" />
              {`${appliedCoupon.code} aplicado`}
            </Badge>
            <Button
              size="sm"
              variant="tertiary"
              onClick={() => setAppliedCoupon(null)}
            >
              Remover
            </Button>
          </Inline>
        ) : null}

        {cashbackBalance > 0 ? (
          <Switch
            label={`Usar cashback (${brlFormatter.format(cashbackBalance)})`}
            checked={useCashback}
            onChange={(event) => setUseCashback(event.target.checked)}
          />
        ) : null}
      </Stack>

      {/* Tip Selector */}
      <Stack space={2}>
        <Inline align="center" space={1.5}>
          <Bike aria-hidden="true" className="size-4 text-am-primary" />
          <Span className="text-xs font-semibold text-am-foreground">
            Gorjeta para o entregador
          </Span>
        </Inline>
        <Inline align="center" space={1.5} className="flex-wrap">
          {tipOptions.map((amount) => {
            const active = tip === amount
            return (
              <Button
                key={amount}
                size="sm"
                variant={active ? 'primary' : 'secondary'}
                aria-pressed={active}
                onClick={() => setTip(amount)}
              >
                {amount === 0 ? 'Sem gorjeta' : brlFormatter.format(amount)}
              </Button>
            )
          })}
        </Inline>
      </Stack>

      <Divider />

      {/* Totals Breakdown */}
      <DescriptionList className="space-y-1.5 text-sm">
        <Inline align="center" space={2} className="justify-between">
          <DescriptionTerm className="text-am-muted">Subtotal</DescriptionTerm>
          <DescriptionDetails className="font-medium text-am-foreground">
            {brlFormatter.format(subtotal)}
          </DescriptionDetails>
        </Inline>
        {orderMode === 'delivery' ? (
          <Inline align="center" space={2} className="justify-between">
            <DescriptionTerm className="text-am-muted">Taxa de entrega</DescriptionTerm>
            <DescriptionDetails className="font-medium text-am-foreground">
              {deliveryFee > 0 ? brlFormatter.format(deliveryFee) : 'Grátis'}
            </DescriptionDetails>
          </Inline>
        ) : null}
        {tip > 0 ? (
          <Inline align="center" space={2} className="justify-between">
            <DescriptionTerm className="text-am-muted">Gorjeta</DescriptionTerm>
            <DescriptionDetails className="font-medium text-am-foreground">
              {brlFormatter.format(tip)}
            </DescriptionDetails>
          </Inline>
        ) : null}
        {couponDiscount > 0 ? (
          <Inline align="center" space={2} className="justify-between text-am-success">
            <DescriptionTerm>Cupom</DescriptionTerm>
            <DescriptionDetails className="font-medium">
              {`- ${brlFormatter.format(couponDiscount)}`}
            </DescriptionDetails>
          </Inline>
        ) : null}
        {cashbackApplied > 0 ? (
          <Inline align="center" space={2} className="justify-between text-am-success">
            <DescriptionTerm>Cashback</DescriptionTerm>
            <DescriptionDetails className="font-medium">
              {`- ${brlFormatter.format(cashbackApplied)}`}
            </DescriptionDetails>
          </Inline>
        ) : null}
        <Inline align="center" space={2} className="justify-between pt-2 text-base font-bold">
          <DescriptionTerm className="text-am-foreground">Total</DescriptionTerm>
          <DescriptionDetails className="text-am-foreground">
            {brlFormatter.format(total)}
          </DescriptionDetails>
        </Inline>
      </DescriptionList>

      <Divider />

      {/* Customer & Payment Checkout */}
      <Stack space={3}>
        <Heading level={3} className="text-sm font-semibold text-am-foreground">
          Dados e pagamento
        </Heading>

        <Input
          label="Seu nome"
          value={customerName}
          onChange={(event) => setCustomerName(event.target.value)}
          placeholder="Ex: Maria Silva"
        />

        <MaskedInput
          label="WhatsApp"
          mask="phone"
          value={customerPhone}
          onValueChange={(masked) => setCustomerPhone(masked)}
          placeholder="(11) 99999-9999"
        />

        {orderMode === 'delivery' ? (
          <Input
            label="Endereço de entrega"
            value={addressLine}
            onChange={(event) => setAddressLine(event.target.value)}
            placeholder="Rua, número e complemento"
          />
        ) : null}

        <RadioGroup
          label="Forma de pagamento"
          value={paymentMethod}
          onValueChange={(val) => setPaymentMethod(val as PaymentMethod)}
          options={[
            { value: 'pix', label: 'Pix (copia e cola)' },
            { value: 'card', label: 'Cartão na entrega' },
            { value: 'cash', label: 'Dinheiro' },
          ]}
        />

        {paymentMethod === 'pix' ? (
          <Box padding={3} background="muted" radius="md" border>
            <Stack space={2}>
              <Text variant="caption" className="text-xs text-am-muted">
                Copie o código Pix abaixo para pagar no app do seu banco:
              </Text>
              <Inline align="center" space={2} className="justify-between">
                <Span className="truncate font-mono text-xs text-am-foreground">{pixCode}</Span>
                <CopyButton value={pixCode} label="Copiar Pix" copiedLabel="Pix copiado" />
              </Inline>
            </Stack>
          </Box>
        ) : null}

        {paymentMethod === 'cash' ? (
          <Stack space={2}>
            <Switch
              label="Não preciso de troco"
              checked={noChangeNeeded}
              onChange={(event) => setNoChangeNeeded(event.target.checked)}
            />
            {!noChangeNeeded ? (
              <MaskedInput
                label="Troco para quanto?"
                mask="currency"
                value={cashChangeFor}
                onValueChange={(masked) => setCashChangeFor(masked)}
                placeholder="R$ 100,00"
              />
            ) : null}
          </Stack>
        ) : null}

        <Stack space={2}>
          <Button
            variant="primary"
            disabled={activeItems.length === 0 || !minOrderReached}
            onClick={handlePlaceOrder}
            startIcon={<CheckCircle2 aria-hidden="true" className="size-4" />}
          >
            {`Finalizar pedido • ${brlFormatter.format(total)}`}
          </Button>

          <Inline align="center" space={2} className="justify-between">
            <Inline align="center" space={1.5} className="text-xs text-am-muted">
              <MessageCircle aria-hidden="true" className="size-3.5 text-am-success" />
              <Span>Resumo para WhatsApp</Span>
            </Inline>
            <CopyButton
              value={whatsappSummary}
              label="Copiar resumo"
              copiedLabel="Resumo copiado"
              variant="tertiary"
            />
          </Inline>
        </Stack>
      </Stack>

      {/* Live Order Tracking Timeline */}
      {activeTracking ? (
        <Stack space={3} className="pt-2">
          <Divider />
          <Alert tone="success" title="Pedido em acompanhamento">
            Acompanhe cada etapa em tempo real abaixo.
          </Alert>
          <Timeline items={activeTracking} ariaLabel="Acompanhamento do pedido" variant="compact" />
        </Stack>
      ) : null}
    </Stack>
  )

  return (
    <Box className={cn('w-full', className)}>
      {/* Desktop Side Bag */}
      <Aside
        aria-label="Sacola do pedido"
        padding={5}
        background="surface"
        radius="lg"
        border
        className="hidden shadow-am-sm lg:block"
      >
        <Stack space={4}>
          <Inline align="center" space={2} className="justify-between">
            <Inline align="center" space={2}>
              <ShoppingBag aria-hidden="true" className="size-5 text-am-primary" />
              <Heading level={2} className="text-lg font-bold text-am-foreground">
                Sua sacola
              </Heading>
            </Inline>
            <Badge tone="primary" appearance="soft">
              {`${totalCount} ${totalCount === 1 ? 'item' : 'itens'}`}
            </Badge>
          </Inline>
          {bagContent}
        </Stack>
      </Aside>

      {/* Mobile Floating Bar + Drawer */}
      <Box className="lg:hidden">
        <Box
          padding={3}
          background="surface"
          radius="lg"
          border
          className="fixed inset-x-4 bottom-4 z-40 shadow-am-md"
        >
          <Drawer
            open={mobileOpen}
            onOpenChange={setMobileOpen}
            side="bottom"
            title={`Sua sacola (${totalCount})`}
            description={`Total: ${brlFormatter.format(total)}`}
            trigger={
              <Button variant="primary" className="w-full justify-between">
                <Span>{`Ver sacola (${totalCount})`}</Span>
                <Span>{brlFormatter.format(total)}</Span>
              </Button>
            }
          >
            <Box className="max-h-[70dvh] overflow-y-auto pr-1">{bagContent}</Box>
          </Drawer>
        </Box>
      </Box>
    </Box>
  )
}
