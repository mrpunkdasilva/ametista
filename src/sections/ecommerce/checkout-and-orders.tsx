import {
  CheckCircle2,
  CreditCard,
  MessageSquare,
  QrCode,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ThumbsUp,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Checkbox } from '../../components/checkbox/checkbox'
import { CopyButton } from '../../components/copy-button/copy-button'
import { Dialog } from '../../components/dialog/dialog'
import { Divider } from '../../components/divider/divider'
import { FileUpload, type UploadedFileItem } from '../../components/file-upload/file-upload'
import { Input } from '../../components/input/input'
import { MaskedInput } from '../../components/masked-input/masked-input'
import { Progress } from '../../components/progress/progress'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Rating } from '../../components/rating/rating'
import { Select } from '../../components/select/select'
import { Stepper, type StepperStep } from '../../components/stepper/stepper'
import { Textarea } from '../../components/textarea/textarea'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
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

function formatBrl(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

export interface CheckoutOrderItem {
  id: string
  title: string
  quantity: number
  unitPrice: number
}

export interface CheckoutFlowProps {
  items: readonly CheckoutOrderItem[]
  shippingCost?: number
  availableCashback?: number
  onConfirmOrder?: (payload: {
    document: string
    cep: string
    paymentMethod: 'pix' | 'card' | 'boleto'
    total: number
  }) => void
  className?: string
}

const checkoutSteps: StepperStep[] = [
  { id: 'id', title: 'Identificação', description: 'CPF/CNPJ e contato' },
  { id: 'address', title: 'Entrega', description: 'CEP e agendamento' },
  { id: 'payment', title: 'Pagamento', description: 'Pix, cartão ou boleto' },
  { id: 'done', title: 'Confirmação', description: 'Pedido realizado' },
]

/**
 * 4-step transparent checkout flow with Stepper, CPF/CNPJ and CEP MaskedInputs,
 * Pix CopyButton with instant discount, 2-card split option, boleto, coupon/cashback,
 * and sticky order summary.
 */
export function CheckoutFlow({
  items,
  shippingCost = 18.9,
  availableCashback = 25,
  onConfirmOrder,
  className,
}: CheckoutFlowProps) {
  const [step, setStep] = useState(0)
  const [docType, setDocType] = useState<'cpf' | 'cnpj'>('cpf')
  const [documentValue, setDocumentValue] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')

  const [cep, setCep] = useState('')
  const [street, setStreet] = useState('')
  const [deliveryWindow, setDeliveryWindow] = useState('standard')

  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card' | 'boleto'>('pix')
  const [useTwoCards, setUseTwoCards] = useState(false)
  const [installments, setInstallments] = useState('1')

  const [couponCode, setCouponCode] = useState('')
  const [appliedCouponDiscount, setAppliedCouponDiscount] = useState(0)
  const [useCashback, setUseCashback] = useState(false)
  const [useGiftCard, setUseGiftCard] = useState(false)

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items],
  )

  const pixDiscount = paymentMethod === 'pix' ? subtotal * 0.1 : 0
  const cashbackDiscount = useCashback ? Math.min(availableCashback, subtotal) : 0
  const giftCardDiscount = useGiftCard ? 50 : 0
  const finalTotal = Math.max(
    0,
    subtotal +
      shippingCost -
      pixDiscount -
      appliedCouponDiscount -
      cashbackDiscount -
      giftCardDiscount,
  )

  const pixCode =
    '00020126580014br.gov.bcb.pix0136ametista-store-pix-checkout-20265204000053039865802BR5914AMETISTA STORE6009SAO PAULO62070503***6304A1B2'

  const handleCepChange = (masked: string) => {
    setCep(masked)
    if (masked.replace(/\D/g, '').length === 8 && !street) {
      setStreet('Av. Paulista, 1578 - Bela Vista, São Paulo - SP')
    }
  }

  const handleFinish = () => {
    setStep(3)
    onConfirmOrder?.({
      document: documentValue,
      cep,
      paymentMethod,
      total: finalTotal,
    })
  }

  return (
    <Region aria-label="Checkout do pedido" className={cn('w-full', className)}>
      <Stack space={6}>
        <Stepper
          steps={checkoutSteps}
          currentStep={step}
          onStepClick={(index) => {
            if (index <= step) setStep(index)
          }}
        />

        <Grid columns={3} space={6} className="grid-cols-1 lg:grid-cols-3">
          <Box className="lg:col-span-2" padding={5} background="surface" radius="lg" border>
            {step === 0 ? (
              <Stack space={4}>
                <Heading level={2} variant="title-3">
                  1. Identificação
                </Heading>
                <RadioGroup
                  label="Tipo de documento"
                  orientation="horizontal"
                  value={docType}
                  onValueChange={(val) => setDocType(val as 'cpf' | 'cnpj')}
                  options={[
                    { value: 'cpf', label: 'Pessoa Física (CPF)' },
                    { value: 'cnpj', label: 'Pessoa Jurídica (CNPJ)' },
                  ]}
                />
                <Grid columns={2} space={3} className="grid-cols-1 sm:grid-cols-2">
                  <MaskedInput
                    mask={docType}
                    label={docType === 'cpf' ? 'CPF' : 'CNPJ'}
                    placeholder={docType === 'cpf' ? '000.000.000-00' : '00.000.000/0000-00'}
                    value={documentValue}
                    onValueChange={(masked) => setDocumentValue(masked)}
                  />
                  <Input
                    label="Nome completo"
                    placeholder="Maria Silva"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </Grid>
                <Input
                  label="E-mail para acompanhamento"
                  type="email"
                  placeholder="maria@exemplo.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
                <Inline className="justify-end">
                  <Button variant="primary" onClick={() => setStep(1)}>
                    Continuar para entrega
                  </Button>
                </Inline>
              </Stack>
            ) : null}

            {step === 1 ? (
              <Stack space={4}>
                <Heading level={2} variant="title-3">
                  2. Endereço e Entrega
                </Heading>
                <Grid columns={2} space={3} className="grid-cols-1 sm:grid-cols-2">
                  <MaskedInput
                    mask="cep"
                    label="CEP"
                    placeholder="01310-200"
                    value={cep}
                    onValueChange={handleCepChange}
                  />
                  <Input
                    label="Endereço completo"
                    placeholder="Rua, número e bairro"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                  />
                </Grid>
                <RadioGroup
                  label="Janela de entrega"
                  variant="card"
                  value={deliveryWindow}
                  onValueChange={setDeliveryWindow}
                  options={[
                    {
                      value: 'standard',
                      label: 'Entrega padrão (3 a 5 dias úteis)',
                      description: 'Horário comercial — R$ 18,90',
                    },
                    {
                      value: 'scheduled',
                      label: 'Entrega agendada (Amanhã, 14h às 18h)',
                      description: 'Receba no período da tarde',
                    },
                  ]}
                />
                <Inline className="justify-between">
                  <Button variant="secondary" onClick={() => setStep(0)}>
                    Voltar
                  </Button>
                  <Button variant="primary" onClick={() => setStep(2)}>
                    Ir para pagamento
                  </Button>
                </Inline>
              </Stack>
            ) : null}

            {step === 2 ? (
              <Stack space={4}>
                <Heading level={2} variant="title-3">
                  3. Forma de Pagamento
                </Heading>
                <RadioGroup
                  label="Método de pagamento"
                  variant="card"
                  value={paymentMethod}
                  onValueChange={(val) => setPaymentMethod(val as 'pix' | 'card' | 'boleto')}
                  options={[
                    {
                      value: 'pix',
                      label: 'Pix (10% de desconto instantâneo)',
                      description: 'Aprovação imediata via código copia-e-cola',
                    },
                    {
                      value: 'card',
                      label: 'Cartão de crédito (até 10x sem juros)',
                      description: 'Pague com 1 ou 2 cartões',
                    },
                    {
                      value: 'boleto',
                      label: 'Boleto bancário',
                      description: 'Compensação em até 2 dias úteis',
                    },
                  ]}
                />

                {paymentMethod === 'pix' ? (
                  <Box padding={4} background="muted" radius="md" border>
                    <Stack space={2}>
                      <Inline align="center" className="gap-2">
                        <QrCode aria-hidden="true" className="size-4 text-am-primary" />
                        <Text variant="body" className="font-semibold">
                          Pix Copia e Cola
                        </Text>
                      </Inline>
                      <Text variant="caption" color="muted" className="break-all">
                        {pixCode}
                      </Text>
                      <Box>
                        <CopyButton
                          value={pixCode}
                          label="Copiar código Pix"
                          copiedLabel="Código copiado"
                        />
                      </Box>
                    </Stack>
                  </Box>
                ) : null}

                {paymentMethod === 'card' ? (
                  <Box padding={4} background="muted" radius="md" border>
                    <Stack space={3}>
                      <Inline align="center" className="gap-2">
                        <CreditCard aria-hidden="true" className="size-4 text-am-primary" />
                        <Text variant="body" className="font-semibold">
                          Dados do cartão
                        </Text>
                      </Inline>
                      <Checkbox
                        label="Dividir pagamento em 2 cartões"
                        checked={useTwoCards}
                        onChange={(e) => setUseTwoCards(e.target.checked)}
                      />
                      <Select
                        label="Parcelamento"
                        value={installments}
                        onValueChange={(val) => val && setInstallments(val)}
                        options={[
                          { value: '1', label: `1x de ${formatBrl(finalTotal)} sem juros` },
                          { value: '3', label: `3x de ${formatBrl(finalTotal / 3)} sem juros` },
                          { value: '6', label: `6x de ${formatBrl(finalTotal / 6)} sem juros` },
                          { value: '10', label: `10x de ${formatBrl(finalTotal / 10)} sem juros` },
                        ]}
                      />
                      {useTwoCards ? (
                        <Text variant="caption" color="muted">
                          Cartão 1: {formatBrl(finalTotal / 2)} • Cartão 2:{' '}
                          {formatBrl(finalTotal / 2)}
                        </Text>
                      ) : null}
                    </Stack>
                  </Box>
                ) : null}

                {paymentMethod === 'boleto' ? (
                  <Alert tone="info" title="Boleto gerado na confirmação">
                    O código de barras e o PDF do boleto estarão disponíveis imediatamente após
                    concluir.
                  </Alert>
                ) : null}

                <Inline className="justify-between">
                  <Button variant="secondary" onClick={() => setStep(1)}>
                    Voltar
                  </Button>
                  <Button variant="primary" onClick={handleFinish}>
                    Finalizar pedido
                  </Button>
                </Inline>
              </Stack>
            ) : null}

            {step === 3 ? (
              <Stack space={4}>
                <Inline align="center" className="gap-2">
                  <CheckCircle2 aria-hidden="true" className="size-6 text-am-success" />
                  <Heading level={2} variant="title-2">
                    Pedido #AM-90421 confirmado!
                  </Heading>
                </Inline>
                <Text variant="body" color="muted">
                  Enviamos os detalhes para {customerEmail || 'seu e-mail cadastrado'}. Total pago:{' '}
                  {formatBrl(finalTotal)}.
                </Text>
                <Inline align="center" className="gap-2">
                  <Badge tone="success">Pagamento confirmado</Badge>
                  <CopyButton value="AM-90421" label="Copiar número do pedido" />
                </Inline>
              </Stack>
            ) : null}
          </Box>

          <Box
            padding={5}
            background="surface"
            radius="lg"
            border
            className="h-fit lg:sticky lg:top-4"
          >
            <Stack space={4}>
              <Heading level={3} variant="title-3">
                Resumo do pedido
              </Heading>

              <List aria-label="Itens do pedido" className="space-y-2">
                {items.map((item) => (
                  <ListItem key={item.id}>
                    <Inline className="justify-between gap-2 text-sm">
                      <Text variant="caption">
                        {item.quantity}x {item.title}
                      </Text>
                      <Text variant="caption" className="font-semibold">
                        {formatBrl(item.unitPrice * item.quantity)}
                      </Text>
                    </Inline>
                  </ListItem>
                ))}
              </List>

              <Divider />

              <Inline align="end" className="gap-2">
                <Box className="flex-1">
                  <Input
                    label="Cupom de desconto"
                    placeholder="AMETISTA10"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                  />
                </Box>
                <Button
                  variant="secondary"
                  onClick={() => {
                    if (couponCode.trim()) setAppliedCouponDiscount(20)
                  }}
                >
                  Aplicar
                </Button>
              </Inline>

              <Checkbox
                label={`Usar cashback disponível (${formatBrl(availableCashback)})`}
                checked={useCashback}
                onChange={(e) => setUseCashback(e.target.checked)}
              />
              <Checkbox
                label="Aplicar vale-presente (R$ 50,00)"
                checked={useGiftCard}
                onChange={(e) => setUseGiftCard(e.target.checked)}
              />

              <Divider />

              <Stack space={1}>
                <Inline className="justify-between">
                  <Text variant="caption" color="muted">
                    Subtotal
                  </Text>
                  <Text variant="caption">{formatBrl(subtotal)}</Text>
                </Inline>
                <Inline className="justify-between">
                  <Text variant="caption" color="muted">
                    Frete
                  </Text>
                  <Text variant="caption">{formatBrl(shippingCost)}</Text>
                </Inline>
                {pixDiscount > 0 ? (
                  <Inline className="justify-between text-am-success">
                    <Text variant="caption">Desconto Pix (10%)</Text>
                    <Text variant="caption">-{formatBrl(pixDiscount)}</Text>
                  </Inline>
                ) : null}
                {appliedCouponDiscount > 0 ? (
                  <Inline className="justify-between text-am-success">
                    <Text variant="caption">Cupom</Text>
                    <Text variant="caption">-{formatBrl(appliedCouponDiscount)}</Text>
                  </Inline>
                ) : null}
                <Inline className="justify-between pt-2">
                  <Text variant="body" className="font-bold">
                    Total
                  </Text>
                  <Text variant="body" className="text-lg font-bold text-am-primary">
                    {formatBrl(finalTotal)}
                  </Text>
                </Inline>
              </Stack>
            </Stack>
          </Box>
        </Grid>
      </Stack>
    </Region>
  )
}

export interface CustomerOrderRecord {
  id: string
  date: string
  total: number
  trackingCode: string
  itemsSummary: string
  timeline: readonly TimelineItem[]
}

export interface OrderHistoryPanelProps {
  orders: readonly CustomerOrderRecord[]
  onReorder?: (orderId: string) => void
  onSubmitReturn?: (payload: {
    orderId: string
    reason: string
    resolution: 'voucher' | 'refund'
    files: UploadedFileItem[]
  }) => void
  className?: string
}

/**
 * Post-sale order history featuring delivery Timeline, tracking CopyButton,
 * 1-click reorder, and guided exchange/return workflow with FileUpload.
 */
export function OrderHistoryPanel({
  orders,
  onReorder,
  onSubmitReturn,
  className,
}: OrderHistoryPanelProps) {
  const [returnOrderId, setReturnOrderId] = useState<string | null>(null)
  const [returnReason, setReturnReason] = useState('size')
  const [returnResolution, setReturnResolution] = useState<'voucher' | 'refund'>('voucher')
  const [returnFiles, setReturnFiles] = useState<UploadedFileItem[]>([])
  const [returnCode, setReturnCode] = useState<string | null>(null)

  const handleConfirmReturn = () => {
    if (!returnOrderId) return
    const generatedCode = `POST-${returnOrderId.replace(/\D/g, '') || '8821'}`
    setReturnCode(generatedCode)
    onSubmitReturn?.({
      orderId: returnOrderId,
      reason: returnReason,
      resolution: returnResolution,
      files: returnFiles,
    })
  }

  return (
    <Region aria-label="Meus pedidos e devoluções" className={cn('w-full', className)}>
      <Stack space={4}>
        <Heading level={2} variant="title-2">
          Meus Pedidos
        </Heading>

        <Stack space={4}>
          {orders.map((order) => (
            <Article key={order.id} aria-label={`Pedido ${order.id}`}>
              <Box padding={5} background="surface" radius="lg" border>
                <Stack space={4}>
                  <Inline align="center" className="flex-wrap justify-between gap-3">
                    <Stack space={0}>
                      <Inline align="center" className="gap-2">
                        <Heading level={3} variant="title-3">
                          Pedido {order.id}
                        </Heading>
                        <Badge tone="neutral">{order.date}</Badge>
                      </Inline>
                      <Text variant="caption" color="muted">
                        {order.itemsSummary} • Total: {formatBrl(order.total)}
                      </Text>
                    </Stack>

                    <Inline align="center" className="flex-wrap gap-2">
                      <CopyButton
                        value={order.trackingCode}
                        label={`Rastreio: ${order.trackingCode}`}
                        copiedLabel="Rastreio copiado"
                      />
                      <Button size="sm" variant="secondary" onClick={() => onReorder?.(order.id)}>
                        <RefreshCw aria-hidden="true" className="size-3.5" />
                        Recomprar com 1 clique
                      </Button>
                      <Button
                        size="sm"
                        variant="tertiary"
                        onClick={() => {
                          setReturnOrderId(order.id)
                          setReturnCode(null)
                        }}
                      >
                        <RotateCcw aria-hidden="true" className="size-3.5" />
                        Trocar ou devolver
                      </Button>
                    </Inline>
                  </Inline>

                  <Timeline
                    items={order.timeline}
                    variant="compact"
                    ariaLabel={`Entrega do pedido ${order.id}`}
                  />
                </Stack>
              </Box>
            </Article>
          ))}
        </Stack>
      </Stack>

      <Dialog
        open={Boolean(returnOrderId)}
        onOpenChange={(open) => {
          if (!open) setReturnOrderId(null)
        }}
        title={`Solicitar troca ou devolução (${returnOrderId ?? ''})`}
        description="Prazo de 7 dias para arrependimento ou garantia de fábrica."
        size="md"
      >
        {returnCode ? (
          <Stack space={3}>
            <Alert tone="success" title="Código de postagem gerado">
              Apresente este código nos Correios sem custo para enviar o produto.
            </Alert>
            <CopyButton value={returnCode} label={`Copiar código ${returnCode}`} />
          </Stack>
        ) : (
          <Stack space={4}>
            <Select
              label="Motivo da solicitação"
              value={returnReason}
              onValueChange={(val) => val && setReturnReason(val)}
              options={[
                { value: 'size', label: 'Tamanho não serviu' },
                { value: 'defect', label: 'Produto com defeito ou avaria' },
                { value: 'regret', label: 'Arrependimento (7 dias)' },
              ]}
            />

            <RadioGroup
              label="Preferência de ressarcimento"
              value={returnResolution}
              onValueChange={(val) => setReturnResolution(val as 'voucher' | 'refund')}
              options={[
                {
                  value: 'voucher',
                  label: 'Vale-troca instantâneo',
                  description: 'Crédito liberado na hora para novo pedido',
                },
                {
                  value: 'refund',
                  label: 'Estorno no mesmo meio de pagamento',
                  description: 'Processado após conferência do item',
                },
              ]}
            />

            <FileUpload
              label="Fotos do produto"
              hint="Envie até 3 fotos mostrando o item e a embalagem."
              accept="image/*"
              multiple
              maxFiles={3}
              files={returnFiles}
              onFilesChange={setReturnFiles}
            />

            <Inline className="justify-end gap-2">
              <Button variant="secondary" onClick={() => setReturnOrderId(null)}>
                Cancelar
              </Button>
              <Button variant="primary" onClick={handleConfirmReturn}>
                Gerar código de postagem
              </Button>
            </Inline>
          </Stack>
        )}
      </Dialog>
    </Region>
  )
}

export interface ProductReviewItem {
  id: string
  author: string
  rating: number
  date: string
  comment: string
  verifiedPurchase?: boolean
  hasPhoto?: boolean
  helpfulCount: number
}

export interface ProductQuestionItem {
  id: string
  question: string
  answer?: string
  askedAt: string
}

export interface ProductReviewsAndQAProps {
  averageRating: number
  totalReviews: number
  distribution: ReadonlyArray<{ stars: number; percentage: number }>
  reviews: readonly ProductReviewItem[]
  questions: readonly ProductQuestionItem[]
  onAskQuestion?: (question: string) => void
  className?: string
}

/**
 * Verified customer reviews with star distribution, photo filter, helpfulness voting,
 * and interactive product Q&A block.
 */
export function ProductReviewsAndQA({
  averageRating,
  totalReviews,
  distribution,
  reviews,
  questions,
  onAskQuestion,
  className,
}: ProductReviewsAndQAProps) {
  const [onlyWithPhoto, setOnlyWithPhoto] = useState(false)
  const [helpfulVotes, setHelpfulVotes] = useState<Record<string, boolean>>({})
  const [newQuestion, setNewQuestion] = useState('')
  const [localQuestions, setLocalQuestions] = useState<ProductQuestionItem[]>([...questions])

  const filteredReviews = useMemo(
    () => (onlyWithPhoto ? reviews.filter((r) => r.hasPhoto) : reviews),
    [reviews, onlyWithPhoto],
  )

  const handleAsk = () => {
    const trimmed = newQuestion.trim()
    if (!trimmed) return
    setLocalQuestions((prev) => [
      { id: `q-${Date.now()}`, question: trimmed, askedAt: 'Agora' },
      ...prev,
    ])
    setNewQuestion('')
    onAskQuestion?.(trimmed)
  }

  return (
    <Region aria-label="Avaliações e perguntas do produto" className={cn('w-full', className)}>
      <Grid columns={2} space={6} className="grid-cols-1 lg:grid-cols-2">
        <Box padding={5} background="surface" radius="lg" border>
          <Stack space={4}>
            <Inline align="center" className="justify-between gap-2">
              <Stack space={0}>
                <Heading level={2} variant="title-3">
                  Avaliações Verificadas
                </Heading>
                <Text variant="caption" color="muted">
                  Nota {averageRating.toFixed(1)} de 5 ({totalReviews} avaliações)
                </Text>
              </Stack>
              <Button
                size="sm"
                variant={onlyWithPhoto ? 'primary' : 'secondary'}
                aria-pressed={onlyWithPhoto}
                onClick={() => setOnlyWithPhoto(!onlyWithPhoto)}
              >
                Com foto
              </Button>
            </Inline>

            <Stack space={1.5}>
              {distribution.map((row) => (
                <Inline key={row.stars} align="center" className="gap-2">
                  <Text variant="caption" className="w-12 shrink-0">
                    {row.stars} estrelas
                  </Text>
                  <Box className="flex-1">
                    <Progress value={row.percentage} label={`${row.stars} estrelas`} />
                  </Box>
                  <Text variant="caption" color="muted" className="w-10 text-right">
                    {row.percentage}%
                  </Text>
                </Inline>
              ))}
            </Stack>

            <Divider />

            <List aria-label="Lista de avaliações" className="space-y-3">
              {filteredReviews.map((review) => {
                const voted = Boolean(helpfulVotes[review.id])
                const count = review.helpfulCount + (voted ? 1 : 0)
                return (
                  <ListItem key={review.id} className="rounded-am-md border border-am-border p-3">
                    <Stack space={2}>
                      <Inline align="center" className="flex-wrap justify-between gap-2">
                        <Inline align="center" className="gap-2">
                          <Text variant="body" className="font-semibold">
                            {review.author}
                          </Text>
                          {review.verifiedPurchase ? (
                            <Badge tone="success">
                              <ShieldCheck aria-hidden="true" className="size-3" />
                              Compra Verificada
                            </Badge>
                          ) : null}
                          {review.hasPhoto ? <Badge tone="neutral">Com foto</Badge> : null}
                        </Inline>
                        <Text variant="caption" color="muted">
                          {review.date}
                        </Text>
                      </Inline>

                      <Rating
                        label={`Nota de ${review.author}`}
                        hideLabel
                        value={review.rating}
                        readOnly
                      />
                      <Text variant="body">{review.comment}</Text>

                      <Box>
                        <Button
                          size="sm"
                          variant={voted ? 'primary' : 'tertiary'}
                          aria-pressed={voted}
                          onClick={() =>
                            setHelpfulVotes((prev) => ({ ...prev, [review.id]: !voted }))
                          }
                        >
                          <ThumbsUp aria-hidden="true" className="size-3.5" />
                          Útil ({count})
                        </Button>
                      </Box>
                    </Stack>
                  </ListItem>
                )
              })}
            </List>
          </Stack>
        </Box>

        <Box padding={5} background="surface" radius="lg" border>
          <Stack space={4}>
            <Inline align="center" className="gap-2">
              <MessageSquare aria-hidden="true" className="size-5 text-am-primary" />
              <Heading level={2} variant="title-3">
                Perguntas e Respostas
              </Heading>
            </Inline>

            <Stack space={2}>
              <Textarea
                label="Escreva sua dúvida ao vendedor"
                placeholder="Ex: Este modelo acompanha cabo USB-C?"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
              />
              <Inline className="justify-end">
                <Button variant="primary" size="sm" onClick={handleAsk}>
                  Enviar pergunta
                </Button>
              </Inline>
            </Stack>

            <Divider />

            <List aria-label="Perguntas e respostas" className="space-y-3">
              {localQuestions.map((q) => (
                <ListItem key={q.id} className="rounded-am-md border border-am-border p-3">
                  <Stack space={1}>
                    <Inline className="justify-between gap-2">
                      <Text variant="body" className="font-semibold">
                        {q.question}
                      </Text>
                      <Text variant="caption" color="muted">
                        {q.askedAt}
                      </Text>
                    </Inline>
                    <Text variant="caption" color="muted">
                      {q.answer ?? 'Aguardando resposta do vendedor.'}
                    </Text>
                  </Stack>
                </ListItem>
              ))}
            </List>
          </Stack>
        </Box>
      </Grid>
    </Region>
  )
}
