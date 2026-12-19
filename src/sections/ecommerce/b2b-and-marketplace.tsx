import {
  Building2,
  Calculator,
  Car,
  Flower2,
  Gem,
  Glasses,
  Globe,
  Lock,
  PauseCircle,
  PawPrint,
  SkipForward,
  Store,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Checkbox } from '../../components/checkbox/checkbox'
import { Divider } from '../../components/divider/divider'
import { FileUpload, type UploadedFileItem } from '../../components/file-upload/file-upload'
import { Input } from '../../components/input/input'
import { Progress } from '../../components/progress/progress'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Rating } from '../../components/rating/rating'
import { Select } from '../../components/select/select'
import { Tabs } from '../../components/tabs/tabs'
import { Textarea } from '../../components/textarea/textarea'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, List, ListItem, Region, Stack, Text } from '../../primitives'

export type EcommerceCurrencyCode = 'BRL' | 'USD' | 'EUR'

function formatCurrencyByCode(amountBrl: number, currency: EcommerceCurrencyCode): string {
  const rates: Record<EcommerceCurrencyCode, { locale: string; rate: number }> = {
    BRL: { locale: 'pt-BR', rate: 1 },
    USD: { locale: 'en-US', rate: 0.2 },
    EUR: { locale: 'de-DE', rate: 0.18 },
  }
  const { locale, rate } = rates[currency]
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amountBrl * rate)
}

export interface BulkSkuRow {
  sku: string
  name: string
  unitPrice: number
  quantity: number
}

export interface B2BCorporatePortalProps {
  companyName: string
  buyerName: string
  buyerRole: string
  spendingLimit: number
  currentCartTotal: number
  initialSkuRows?: readonly BulkSkuRow[]
  onRequestApproval?: (total: number) => void
  onSubmitRfq?: (targetPrice: number, notes: string) => void
  onBulkAddToCart?: (rows: BulkSkuRow[]) => void
  className?: string
}

/**
 * B2B corporate portal with spending limit progress, cart approval lock,
 * RFQ quote negotiation, and Bulk SKU Quick Order Matrix.
 */
export function B2BCorporatePortal({
  companyName,
  buyerName,
  buyerRole,
  spendingLimit,
  currentCartTotal,
  initialSkuRows = [
    { sku: 'SKU-1001', name: 'Monitor Pro 27" 4K (Contrato)', unitPrice: 1890, quantity: 2 },
    { sku: 'SKU-2044', name: 'Teclado Corporativo ABNT2', unitPrice: 240, quantity: 5 },
  ],
  onRequestApproval,
  onSubmitRfq,
  onBulkAddToCart,
  className,
}: B2BCorporatePortalProps) {
  const [approvalRequested, setApprovalRequested] = useState(false)
  const [rfqTargetPrice, setRfqTargetPrice] = useState(String(Math.round(currentCartTotal * 0.9)))
  const [rfqNotes, setRfqNotes] = useState('')
  const [rfqSent, setRfqSent] = useState(false)
  const [skuRows, setSkuRows] = useState<BulkSkuRow[]>([...initialSkuRows])

  const exceedsLimit = currentCartTotal > spendingLimit
  const usagePercent = Math.min(100, Math.round((currentCartTotal / spendingLimit) * 100))

  const handleQtyChange = (sku: string, nextQty: number) => {
    setSkuRows((prev) =>
      prev.map((row) => (row.sku === sku ? { ...row, quantity: Math.max(0, nextQty) } : row)),
    )
  }

  return (
    <Region aria-label="Portal Corporativo B2B" className={cn('w-full', className)}>
      <Box padding={5} background="surface" radius="lg" border>
        <Stack space={5}>
          <Inline align="center" className="flex-wrap justify-between gap-3">
            <Inline align="center" className="gap-2">
              <Building2 aria-hidden="true" className="size-5 text-am-primary" />
              <Stack space={0}>
                <Heading level={2} variant="title-3">
                  Portal B2B — {companyName}
                </Heading>
                <Text variant="caption" color="muted">
                  Comprador: {buyerName} ({buyerRole})
                </Text>
              </Stack>
            </Inline>
            <Badge tone={exceedsLimit ? 'warning' : 'success'}>
              {exceedsLimit ? 'Requer aprovação do gestor' : 'Dentro do limite'}
            </Badge>
          </Inline>

          <Box padding={4} background="muted" radius="md" border>
            <Stack space={2}>
              <Inline className="justify-between gap-2">
                <Text variant="caption" className="font-semibold">
                  Limite de gasto por pedido: {formatCurrencyByCode(spendingLimit, 'BRL')}
                </Text>
                <Text variant="caption" color="muted">
                  Carrinho atual: {formatCurrencyByCode(currentCartTotal, 'BRL')} ({usagePercent}%)
                </Text>
              </Inline>
              <Progress value={usagePercent} label="Uso do limite de gasto corporativo" />

              {exceedsLimit ? (
                <Inline align="center" className="justify-between gap-3 pt-2">
                  <Inline align="center" className="gap-2">
                    <Lock aria-hidden="true" className="size-4 text-am-warning" />
                    <Text variant="caption">
                      Pedido bloqueado para revisão financeira acima do limite.
                    </Text>
                  </Inline>
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={approvalRequested}
                    onClick={() => {
                      setApprovalRequested(true)
                      onRequestApproval?.(currentCartTotal)
                    }}
                  >
                    {approvalRequested ? 'Aprovação solicitada' : 'Solicitar aprovação'}
                  </Button>
                </Inline>
              ) : null}
            </Stack>
          </Box>

          <Grid columns={2} space={5} className="grid-cols-1 lg:grid-cols-2">
            <Box padding={4} background="muted" radius="md" border>
              <Stack space={3}>
                <Heading level={3} variant="title-3" className="text-base">
                  Cotação / Orçamento (RFQ)
                </Heading>
                {rfqSent ? (
                  <Alert tone="success" title="Cotação enviada">
                    Contraproposta de {formatCurrencyByCode(Number(rfqTargetPrice) || 0, 'BRL')}{' '}
                    enviada ao executivo de contas.
                  </Alert>
                ) : (
                  <>
                    <Input
                      label="Valor alvo da contraproposta (R$)"
                      type="number"
                      value={rfqTargetPrice}
                      onChange={(e) => setRfqTargetPrice(e.target.value)}
                    />
                    <Textarea
                      label="Condições comerciais / prazo"
                      placeholder="Ex: Pagamento faturado 30/60 dias para entrega única."
                      value={rfqNotes}
                      onChange={(e) => setRfqNotes(e.target.value)}
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setRfqSent(true)
                        onSubmitRfq?.(Number(rfqTargetPrice) || 0, rfqNotes)
                      }}
                    >
                      Enviar solicitação de cotação
                    </Button>
                  </>
                )}
              </Stack>
            </Box>

            <Box padding={4} background="muted" radius="md" border>
              <Stack space={3}>
                <Heading level={3} variant="title-3" className="text-base">
                  Pedido Rápido em Lote (Quick Order)
                </Heading>
                <List aria-label="Matriz de pedido rápido por SKU" className="space-y-2">
                  {skuRows.map((row) => (
                    <ListItem
                      key={row.sku}
                      className="rounded-am-md border border-am-border bg-am-surface p-2.5"
                    >
                      <Inline align="center" className="justify-between gap-2">
                        <Stack space={0} className="min-w-0 flex-1">
                          <Text variant="caption" className="font-semibold">
                            {row.sku} — {row.name}
                          </Text>
                          <Text variant="caption" color="muted">
                            {formatCurrencyByCode(row.unitPrice, 'BRL')} / un
                          </Text>
                        </Stack>
                        <Box className="w-24">
                          <Input
                            label={`Quantidade ${row.sku}`}
                            hideLabel
                            type="number"
                            min={0}
                            value={String(row.quantity)}
                            onChange={(e) => handleQtyChange(row.sku, Number(e.target.value))}
                          />
                        </Box>
                      </Inline>
                    </ListItem>
                  ))}
                </List>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => onBulkAddToCart?.(skuRows.filter((r) => r.quantity > 0))}
                >
                  Adicionar lote ao carrinho
                </Button>
              </Stack>
            </Box>
          </Grid>
        </Stack>
      </Box>
    </Region>
  )
}

export interface SellerOffer {
  sellerId: string
  sellerName: string
  rating: number
  priceBrl: number
  shippingBrl: number
  eta: string
}

export interface SplitCartGroup {
  sellerId: string
  sellerName: string
  shippingLabel: string
  items: ReadonlyArray<{ id: string; title: string; quantity: number; priceBrl: number }>
}

export interface MarketplaceAndSubscriptionsProps {
  offers: readonly SellerOffer[]
  splitCartGroups: readonly SplitCartGroup[]
  currency?: EcommerceCurrencyCode
  onCurrencyChange?: (currency: EcommerceCurrencyCode) => void
  onSelectOffer?: (sellerId: string) => void
  className?: string
}

/**
 * Multi-vendor PDP offer selector, Split Cart grouped by seller,
 * Region/Currency switcher, and Subscription Self-Service controls.
 */
export function MarketplaceAndSubscriptions({
  offers,
  splitCartGroups,
  currency: controlledCurrency,
  onCurrencyChange,
  onSelectOffer,
  className,
}: MarketplaceAndSubscriptionsProps) {
  const [currency, setCurrency] = useState<EcommerceCurrencyCode>(controlledCurrency ?? 'BRL')
  const [selectedSellerId, setSelectedSellerId] = useState(offers[0]?.sellerId ?? '')
  const [subscriptionStatus, setSubscriptionStatus] = useState<'active' | 'paused' | 'skipped'>(
    'active',
  )
  const [frequency, setFrequency] = useState('30')

  const activeCurrency = controlledCurrency ?? currency

  return (
    <Region
      aria-label="Marketplace Multi-Vendedor e Assinaturas"
      className={cn('w-full', className)}
    >
      <Box padding={5} background="surface" radius="lg" border>
        <Stack space={5}>
          <Inline align="center" className="flex-wrap justify-between gap-3">
            <Inline align="center" className="gap-2">
              <Store aria-hidden="true" className="size-5 text-am-primary" />
              <Heading level={2} variant="title-3">
                Marketplace Multi-Vendedor & Assinaturas
              </Heading>
            </Inline>

            <Inline align="center" className="gap-2">
              <Globe aria-hidden="true" className="size-4 text-am-muted" />
              <Box className="w-44">
                <Select
                  label="Região / Moeda"
                  value={activeCurrency}
                  onValueChange={(val) => {
                    if (!val) return
                    const next = val as EcommerceCurrencyCode
                    setCurrency(next)
                    onCurrencyChange?.(next)
                  }}
                  options={[
                    { value: 'BRL', label: 'Brasil (BRL)' },
                    { value: 'USD', label: 'Estados Unidos (USD)' },
                    { value: 'EUR', label: 'União Europeia (EUR)' },
                  ]}
                />
              </Box>
            </Inline>
          </Inline>

          <Grid columns={2} space={5} className="grid-cols-1 lg:grid-cols-2">
            <Stack space={3}>
              <Heading level={3} variant="title-3" className="text-base">
                Ofertas de vendedores para este produto
              </Heading>
              <List aria-label="Ofertas de vendedores" className="space-y-2">
                {offers.map((offer) => {
                  const isSelected = offer.sellerId === selectedSellerId
                  return (
                    <ListItem
                      key={offer.sellerId}
                      className={cn(
                        'rounded-am-md border p-3',
                        isSelected ? 'border-am-primary bg-am-surface-muted' : 'border-am-border',
                      )}
                    >
                      <Inline align="center" className="justify-between gap-3">
                        <Stack space={0.5}>
                          <Inline align="center" className="gap-2">
                            <Text variant="body" className="font-semibold">
                              {offer.sellerName}
                            </Text>
                            <Rating
                              label={`Reputação ${offer.sellerName}`}
                              hideLabel
                              value={Math.round(offer.rating)}
                              readOnly
                            />
                          </Inline>
                          <Text variant="caption" color="muted">
                            Frete: {formatCurrencyByCode(offer.shippingBrl, activeCurrency)} •{' '}
                            {offer.eta}
                          </Text>
                        </Stack>
                        <Stack space={1} className="items-end">
                          <Text variant="body" className="font-bold text-am-primary">
                            {formatCurrencyByCode(offer.priceBrl, activeCurrency)}
                          </Text>
                          <Button
                            size="sm"
                            variant={isSelected ? 'primary' : 'secondary'}
                            aria-pressed={isSelected}
                            onClick={() => {
                              setSelectedSellerId(offer.sellerId)
                              onSelectOffer?.(offer.sellerId)
                            }}
                          >
                            {isSelected ? 'Selecionada' : 'Escolher'}
                          </Button>
                        </Stack>
                      </Inline>
                    </ListItem>
                  )
                })}
              </List>
            </Stack>

            <Stack space={4}>
              <Stack space={2}>
                <Heading level={3} variant="title-3" className="text-base">
                  Split Cart (Carrinho por lojista)
                </Heading>
                <List aria-label="Grupos do carrinho por vendedor" className="space-y-2">
                  {splitCartGroups.map((group) => (
                    <ListItem
                      key={group.sellerId}
                      className="rounded-am-md border border-am-border p-3"
                    >
                      <Stack space={1.5}>
                        <Inline className="justify-between gap-2">
                          <Text variant="caption" className="font-semibold">
                            Vendido por: {group.sellerName}
                          </Text>
                          <Badge tone="neutral">{group.shippingLabel}</Badge>
                        </Inline>
                        {group.items.map((item) => (
                          <Inline key={item.id} className="justify-between text-xs">
                            <Text variant="caption" color="muted">
                              {item.quantity}x {item.title}
                            </Text>
                            <Text variant="caption">
                              {formatCurrencyByCode(item.priceBrl * item.quantity, activeCurrency)}
                            </Text>
                          </Inline>
                        ))}
                      </Stack>
                    </ListItem>
                  ))}
                </List>
              </Stack>

              <Divider />

              <Box padding={4} background="muted" radius="md" border>
                <Stack space={3}>
                  <Inline align="center" className="justify-between gap-2">
                    <Heading level={3} variant="title-3" className="text-base">
                      Portal do Assinante (Recorrência)
                    </Heading>
                    <Badge
                      tone={
                        subscriptionStatus === 'active'
                          ? 'success'
                          : subscriptionStatus === 'paused'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {subscriptionStatus === 'active'
                        ? 'Ativa (10% OFF)'
                        : subscriptionStatus === 'paused'
                          ? 'Pausada'
                          : 'Próxima entrega pulada'}
                    </Badge>
                  </Inline>

                  <Select
                    label="Periodicidade de envio"
                    value={frequency}
                    onValueChange={(val) => val && setFrequency(val)}
                    options={[
                      { value: '15', label: 'A cada 15 dias' },
                      { value: '30', label: 'A cada 30 dias' },
                      { value: '60', label: 'A cada 60 dias' },
                    ]}
                  />

                  <Inline className="flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setSubscriptionStatus((prev) => (prev === 'paused' ? 'active' : 'paused'))
                      }
                    >
                      <PauseCircle aria-hidden="true" className="size-3.5" />
                      {subscriptionStatus === 'paused'
                        ? 'Reativar assinatura'
                        : 'Pausar assinatura'}
                    </Button>
                    <Button
                      size="sm"
                      variant="tertiary"
                      onClick={() => setSubscriptionStatus('skipped')}
                    >
                      <SkipForward aria-hidden="true" className="size-3.5" />
                      Pular próxima entrega
                    </Button>
                  </Inline>
                </Stack>
              </Box>
            </Stack>
          </Grid>
        </Stack>
      </Box>
    </Region>
  )
}

export interface NicheConfiguratorsPanelProps {
  className?: string
}

/**
 * Tabbed niche e-commerce configurators covering Pet Profile, Auto Parts Fitment + OEM,
 * Home m² Calculator, Optical Prescription, Jewelry Ring Size & Engraving, and Florist Gift Card.
 */
export function NicheConfiguratorsPanel({ className }: NicheConfiguratorsPanelProps) {
  // Pet profile state
  const [petName, setPetName] = useState('Thor')
  const [petSpecies, setPetSpecies] = useState('dog')
  const [petWeight, setPetWeight] = useState('18')
  const [petRxFiles, setPetRxFiles] = useState<UploadedFileItem[]>([])

  // Auto parts state
  const [vehicleModel, setVehicleModel] = useState('honda-civic-2022')

  // Home m2 calculator state
  const [areaWidth, setAreaWidth] = useState('4')
  const [areaLength, setAreaLength] = useState('5')
  const boxCoverageM2 = 2.2
  const m2Calc = useMemo(() => {
    const raw = (Number(areaWidth) || 0) * (Number(areaLength) || 0)
    const withMargin = raw * 1.1
    const boxes = Math.ceil(withMargin / boxCoverageM2)
    return { raw, withMargin, boxes }
  }, [areaWidth, areaLength])

  // Optical state
  const [lensIndex, setLensIndex] = useState('1.67')
  const [sphereOd, setSphereOd] = useState('-1.75')
  const [cylinderOd, setCylinderOd] = useState('-0.50')
  const [opticalRxFiles, setOpticalRxFiles] = useState<UploadedFileItem[]>([])

  // Jewelry state
  const [ringSize, setRingSize] = useState('16')
  const [engravingText, setEngravingText] = useState('Para sempre')
  const [engravingFont, setEngravingFont] = useState('serif')

  // Florist state
  const [deliveryShift, setDeliveryShift] = useState('morning')
  const [cardMessage, setCardMessage] = useState('Parabéns pelo seu dia especial!')
  const [sendAnonymously, setSendAnonymously] = useState(false)

  return (
    <Region aria-label="Configuradores por nicho de e-commerce" className={cn('w-full', className)}>
      <Box padding={5} background="surface" radius="lg" border>
        <Stack space={4}>
          <Heading level={2} variant="title-3">
            Configuradores Especializados por Nicho
          </Heading>

          <Tabs
            label="Nichos de e-commerce"
            items={[
              {
                value: 'pet',
                label: (
                  <Inline align="center" className="gap-1.5">
                    <PawPrint aria-hidden="true" className="size-3.5" />
                    <Text variant="caption">Pet Shop</Text>
                  </Inline>
                ),
                content: (
                  <Box className="pt-4">
                    <Stack space={3}>
                      <Grid columns={3} space={3} className="grid-cols-1 sm:grid-cols-3">
                        <Input
                          label="Nome do Pet"
                          value={petName}
                          onChange={(e) => setPetName(e.target.value)}
                        />
                        <Select
                          label="Espécie"
                          value={petSpecies}
                          onValueChange={(v) => v && setPetSpecies(v)}
                          options={[
                            { value: 'dog', label: 'Cão' },
                            { value: 'cat', label: 'Gato' },
                          ]}
                        />
                        <Input
                          label="Peso (kg)"
                          type="number"
                          value={petWeight}
                          onChange={(e) => setPetWeight(e.target.value)}
                        />
                      </Grid>
                      <Badge tone="success">
                        Vitrine filtrada para {petName} ({petWeight} kg) • Ração recomendada: 15 kg
                      </Badge>
                      <FileUpload
                        label="Receita veterinária (opcional)"
                        accept="image/*,.pdf"
                        files={petRxFiles}
                        onFilesChange={setPetRxFiles}
                      />
                    </Stack>
                  </Box>
                ),
              },
              {
                value: 'autoparts',
                label: (
                  <Inline align="center" className="gap-1.5">
                    <Car aria-hidden="true" className="size-3.5" />
                    <Text variant="caption">Autopeças</Text>
                  </Inline>
                ),
                content: (
                  <Box className="pt-4">
                    <Stack space={3}>
                      <Select
                        label="Selecione seu veículo (Marca / Modelo / Ano)"
                        value={vehicleModel}
                        onValueChange={(v) => v && setVehicleModel(v)}
                        options={[
                          { value: 'honda-civic-2022', label: 'Honda Civic 2.0 Flex (2022)' },
                          { value: 'toyota-corolla-2023', label: 'Toyota Corolla 2.0 (2023)' },
                          { value: 'vw-polo-2021', label: 'VW Polo 1.0 TSI (2021)' },
                        ]}
                      />
                      <Alert tone="success" title="Compatível com seu veículo">
                        Pastilha de freio dianteira (Medida 205/55 R16 verificada).
                      </Alert>
                      <Box padding={3} background="muted" radius="md" border>
                        <Text variant="caption" className="font-semibold">
                          Referência Cruzada (OEM vs. Aftermarket):
                        </Text>
                        <Text variant="caption" color="muted">
                          OEM Honda 45022-TBA-A01 • Equivalentes: Bosch BB1420 / Cobreq N-1488
                        </Text>
                      </Box>
                    </Stack>
                  </Box>
                ),
              },
              {
                value: 'home',
                label: (
                  <Inline align="center" className="gap-1.5">
                    <Calculator aria-hidden="true" className="size-3.5" />
                    <Text variant="caption">Casa & Construção</Text>
                  </Inline>
                ),
                content: (
                  <Box className="pt-4">
                    <Stack space={3}>
                      <Grid columns={2} space={3} className="grid-cols-1 sm:grid-cols-2">
                        <Input
                          label="Largura do ambiente (m)"
                          type="number"
                          value={areaWidth}
                          onChange={(e) => setAreaWidth(e.target.value)}
                        />
                        <Input
                          label="Comprimento do ambiente (m)"
                          type="number"
                          value={areaLength}
                          onChange={(e) => setAreaLength(e.target.value)}
                        />
                      </Grid>
                      <Box padding={3} background="muted" radius="md" border>
                        <Text variant="body" className="font-semibold">
                          Área líquida: {m2Calc.raw.toFixed(2)} m² • Com 10% de margem de perda:{' '}
                          {m2Calc.withMargin.toFixed(2)} m²
                        </Text>
                        <Text variant="caption" color="muted">
                          Recomendado: {m2Calc.boxes} caixas (2,20 m²/caixa)
                        </Text>
                      </Box>
                    </Stack>
                  </Box>
                ),
              },
              {
                value: 'optical',
                label: (
                  <Inline align="center" className="gap-1.5">
                    <Glasses aria-hidden="true" className="size-3.5" />
                    <Text variant="caption">Ótica</Text>
                  </Inline>
                ),
                content: (
                  <Box className="pt-4">
                    <Stack space={3}>
                      <Grid columns={3} space={3} className="grid-cols-1 sm:grid-cols-3">
                        <Select
                          label="Índice da lente"
                          value={lensIndex}
                          onValueChange={(v) => v && setLensIndex(v)}
                          options={[
                            { value: '1.56', label: '1.56 Padrão' },
                            { value: '1.67', label: '1.67 Alto Índice' },
                            { value: '1.74', label: '1.74 Ultrafina' },
                          ]}
                        />
                        <Input
                          label="Esférico (OD)"
                          value={sphereOd}
                          onChange={(e) => setSphereOd(e.target.value)}
                        />
                        <Input
                          label="Cilíndrico (OD)"
                          value={cylinderOd}
                          onChange={(e) => setCylinderOd(e.target.value)}
                        />
                      </Grid>
                      <FileUpload
                        label="Enviar receita oftalmológica"
                        accept="image/*,.pdf"
                        files={opticalRxFiles}
                        onFilesChange={setOpticalRxFiles}
                      />
                    </Stack>
                  </Box>
                ),
              },
              {
                value: 'jewelry',
                label: (
                  <Inline align="center" className="gap-1.5">
                    <Gem aria-hidden="true" className="size-3.5" />
                    <Text variant="caption">Joalheria</Text>
                  </Inline>
                ),
                content: (
                  <Box className="pt-4">
                    <Stack space={3}>
                      <Grid columns={3} space={3} className="grid-cols-1 sm:grid-cols-3">
                        <Select
                          label="Numeração do aro"
                          value={ringSize}
                          onValueChange={(v) => v && setRingSize(v)}
                          options={[
                            { value: '12', label: 'Aro 12' },
                            { value: '16', label: 'Aro 16' },
                            { value: '20', label: 'Aro 20' },
                            { value: '24', label: 'Aro 24' },
                          ]}
                        />
                        <Input
                          label="Gravação interna"
                          maxLength={24}
                          value={engravingText}
                          onChange={(e) => setEngravingText(e.target.value)}
                        />
                        <Select
                          label="Fonte da gravação"
                          value={engravingFont}
                          onValueChange={(v) => v && setEngravingFont(v)}
                          options={[
                            { value: 'serif', label: 'Clássica Serifada' },
                            { value: 'sans', label: 'Moderna Sans' },
                          ]}
                        />
                      </Grid>
                      <Box padding={3} background="muted" radius="md" border>
                        <Text variant="caption" color="muted">
                          Pré-visualização da gravação (Aro {ringSize}):
                        </Text>
                        <Text
                          variant="body"
                          className={cn(
                            'mt-1',
                            engravingFont === 'serif' ? 'font-serif italic' : 'font-sans',
                          )}
                        >
                          “{engravingText || 'Sem gravação'}”
                        </Text>
                      </Box>
                    </Stack>
                  </Box>
                ),
              },
              {
                value: 'florist',
                label: (
                  <Inline align="center" className="gap-1.5">
                    <Flower2 aria-hidden="true" className="size-3.5" />
                    <Text variant="caption">Floricultura</Text>
                  </Inline>
                ),
                content: (
                  <Box className="pt-4">
                    <Stack space={3}>
                      <RadioGroup
                        label="Turno de entrega"
                        orientation="horizontal"
                        value={deliveryShift}
                        onValueChange={setDeliveryShift}
                        options={[
                          { value: 'morning', label: 'Manhã (08h-12h)' },
                          { value: 'afternoon', label: 'Tarde (13h-18h)' },
                          { value: 'business', label: 'Comercial (09h-18h)' },
                        ]}
                      />
                      <Textarea
                        label="Mensagem do cartão"
                        value={cardMessage}
                        onChange={(e) => setCardMessage(e.target.value)}
                      />
                      <Checkbox
                        label="Enviar anonimamente (ocultar remetente)"
                        checked={sendAnonymously}
                        onChange={(e) => setSendAnonymously(e.target.checked)}
                      />
                      <Box padding={3} background="muted" radius="md" border>
                        <Text variant="caption" color="muted">
                          Prévia do cartão ({deliveryShift}):
                        </Text>
                        <Text variant="body" className="mt-1 italic">
                          {cardMessage} {sendAnonymously ? '— Admirador secreto' : ''}
                        </Text>
                      </Box>
                    </Stack>
                  </Box>
                ),
              },
            ]}
          />
        </Stack>
      </Box>
    </Region>
  )
}
