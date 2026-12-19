import { useEffect, useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Avatar } from '../../components/avatar/avatar'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import {
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  MapPinIcon,
  MicIcon,
  MinusIcon,
  PlusIcon,
  QrCodeIcon,
  SparklesIcon,
  TicketIcon,
  TimerIcon,
  UsersIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { cn } from '../../lib/cn'
import { Article, Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'

export type TicketSector = 'floor' | 'vip' | 'half-price' | 'combo'

export interface TicketTier {
  id: string
  name: string
  sector: TicketSector
  batchLabel: string
  price: number
  remaining: number
  perks?: readonly string[]
  soldOut?: boolean
}

export interface EventSpeaker {
  id: string
  name: string
  role: string
  topic: string
  stage: string
  timeSlot: string
  avatarSrc?: string
}

export interface EventVenueZone {
  id: string
  name: string
  sector: TicketSector
  capacityLabel: string
}

export interface TicketPurchaseVoucher {
  voucherCode: string
  qrPayload: string
  buyerName: string
  buyerEmail: string
  tierName: string
  sector: TicketSector
  quantity: number
  totalAmount: number
  eventTitle: string
}

export interface TicketTierSelectorProps {
  eventTitle: string
  tiers: readonly TicketTier[]
  venueZones?: readonly EventVenueZone[]
  defaultTierId?: string
  onCheckout?: (voucher: TicketPurchaseVoucher) => void
  className?: string
}

export interface EventLandingProps {
  title: string
  subtitle?: string
  eventDateIso: string
  dateLabel: string
  venueName: string
  cityLabel: string
  speakers: readonly EventSpeaker[]
  tiers: readonly TicketTier[]
  venueZones?: readonly EventVenueZone[]
  onCheckout?: (voucher: TicketPurchaseVoucher) => void
  className?: string
}

const SECTOR_LABELS: Record<TicketSector, string> = {
  floor: 'Pista',
  vip: 'VIP',
  'half-price': 'Meia-entrada',
  combo: 'Combo',
}

const SECTOR_FILTERS: readonly { id: 'all' | TicketSector; label: string }[] = [
  { id: 'all', label: 'Todos os setores' },
  { id: 'floor', label: 'Pista' },
  { id: 'vip', label: 'VIP' },
  { id: 'half-price', label: 'Meia-entrada' },
  { id: 'combo', label: 'Combo' },
]

function formatCurrencyBrl(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

interface CountdownParts {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function computeCountdown(targetIso: string): CountdownParts {
  const diffMs = Math.max(0, new Date(targetIso).getTime() - Date.now())
  const totalSeconds = Math.floor(diffMs / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return { days, hours, minutes, seconds }
}

function generateVoucherCode(tierId: string, buyerName: string): string {
  const prefix = tierId
    .slice(0, 4)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, 'X')
  const initials = buyerName
    .trim()
    .slice(0, 3)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, 'E')
  const numeric = String(((buyerName.length * 73 + tierId.length * 19) % 9000) + 1000)
  return `AMT-${prefix}-${initials}-${numeric}`
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

/**
 * Interactive ticket tier and batch selector with simplified venue map,
 * quantity control, quick checkout, and copyable QR voucher generation.
 */
export function TicketTierSelector({
  eventTitle,
  tiers,
  venueZones,
  defaultTierId,
  onCheckout,
  className,
}: TicketTierSelectorProps) {
  const [sectorFilter, setSectorFilter] = useState<'all' | TicketSector>('all')
  const [selectedTierId, setSelectedTierId] = useState<string>(
    defaultTierId ?? tiers.find((t) => !t.soldOut)?.id ?? tiers[0]?.id ?? '',
  )
  const [quantity, setQuantity] = useState(1)
  const [buyerName, setBuyerName] = useState('')
  const [buyerEmail, setBuyerEmail] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [issuedVoucher, setIssuedVoucher] = useState<TicketPurchaseVoucher | null>(null)

  const filteredTiers = useMemo(() => {
    if (sectorFilter === 'all') return tiers
    return tiers.filter((tier) => tier.sector === sectorFilter)
  }, [tiers, sectorFilter])

  const selectedTier = useMemo(
    () => tiers.find((tier) => tier.id === selectedTierId) ?? filteredTiers[0] ?? null,
    [tiers, selectedTierId, filteredTiers],
  )

  const maxQuantity = selectedTier ? Math.max(1, Math.min(8, selectedTier.remaining)) : 1
  const safeQuantity = Math.min(quantity, maxQuantity)
  const totalAmount = selectedTier ? selectedTier.price * safeQuantity : 0

  function handleSelectTier(tier: TicketTier) {
    if (tier.soldOut) return
    setSelectedTierId(tier.id)
    setIssuedVoucher(null)
    setFormError(null)
  }

  function handleCheckout() {
    if (!selectedTier || selectedTier.soldOut) {
      setFormError('Selecione um lote disponível para continuar.')
      return
    }
    if (!buyerName.trim() || !buyerEmail.trim()) {
      setFormError('Informe nome completo e e-mail para emitir o voucher.')
      return
    }

    const voucherCode = generateVoucherCode(selectedTier.id, buyerName)
    const qrPayload = JSON.stringify({
      code: voucherCode,
      event: eventTitle,
      tier: selectedTier.name,
      sector: selectedTier.sector,
      qty: safeQuantity,
      buyer: buyerName.trim(),
    })

    const voucher: TicketPurchaseVoucher = {
      voucherCode,
      qrPayload,
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      tierName: selectedTier.name,
      sector: selectedTier.sector,
      quantity: safeQuantity,
      totalAmount,
      eventTitle,
    }

    setFormError(null)
    setIssuedVoucher(voucher)
    onCheckout?.(voucher)
  }

  return (
    <Region aria-label="Seleção de ingressos por lote e setor" className={cn('w-full', className)}>
      <Stack space={6}>
        <Inline space={2} wrap>
          {SECTOR_FILTERS.map((filter) => {
            const active = sectorFilter === filter.id
            return (
              <Button
                key={filter.id}
                size="sm"
                variant={active ? 'primary' : 'secondary'}
                aria-pressed={active}
                onClick={() => setSectorFilter(filter.id)}
              >
                {filter.label}
              </Button>
            )
          })}
        </Inline>

        <Grid columns={{ mobile: 1, desktop: 3 }} space={6}>
          <Box className="lg:col-span-2">
            <Stack space={4}>
              {venueZones && venueZones.length > 0 && (
                <Card variant="outlined" className="p-4">
                  <Stack space={3}>
                    <Inline space={2}>
                      <MapPinIcon aria-hidden="true" className="size-4 text-am-primary" />
                      <Heading level={3} variant="body-small" className="font-semibold">
                        Mapa simplificado de setores
                      </Heading>
                    </Inline>
                    <Grid columns={{ mobile: 2, tablet: 4 }} space={2}>
                      {venueZones.map((zone) => {
                        const isSelected = selectedTier?.sector === zone.sector
                        return (
                          <Box
                            key={zone.id}
                            className={cn(
                              'rounded-am-md border p-3 text-center transition-colors',
                              isSelected
                                ? 'border-am-primary bg-am-primary/10'
                                : 'border-am-border bg-am-surface-muted',
                            )}
                          >
                            <Text variant="caption" className="font-semibold text-am-foreground">
                              {zone.name}
                            </Text>
                            <Text variant="caption" color="muted">
                              {zone.capacityLabel}
                            </Text>
                          </Box>
                        )
                      })}
                    </Grid>
                  </Stack>
                </Card>
              )}

              <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                {filteredTiers.map((tier) => {
                  const isSelected = selectedTier?.id === tier.id
                  return (
                    <Article key={tier.id}>
                      <Card
                        variant={isSelected ? 'elevated' : 'outlined'}
                        className={cn(
                          'h-full p-4 transition-colors',
                          isSelected && 'ring-2 ring-am-primary',
                          tier.soldOut && 'opacity-65',
                        )}
                      >
                        <Stack space={3} justify="between" className="h-full">
                          <Stack space={2}>
                            <Inline space={2} className="justify-between">
                              <Badge tone={tier.sector === 'vip' ? 'warning' : 'primary'}>
                                {SECTOR_LABELS[tier.sector]}
                              </Badge>
                              <Badge tone={tier.soldOut ? 'danger' : 'neutral'}>
                                {tier.soldOut ? 'Esgotado' : tier.batchLabel}
                              </Badge>
                            </Inline>

                            <Heading level={3} variant="body" className="font-semibold">
                              {tier.name}
                            </Heading>

                            <Text
                              variant="body"
                              className="text-lg font-semibold text-am-foreground"
                            >
                              {formatCurrencyBrl(tier.price)}
                            </Text>

                            <Text variant="caption" color="muted">
                              {tier.soldOut
                                ? 'Lote encerrado'
                                : `${tier.remaining} ingressos restantes`}
                            </Text>

                            {tier.perks && tier.perks.length > 0 && (
                              <Stack space={1} className="pt-1">
                                {tier.perks.map((perk) => (
                                  <Inline key={perk} space={2}>
                                    <CheckCircleIcon
                                      aria-hidden="true"
                                      className="size-3.5 shrink-0 text-am-success"
                                    />
                                    <Text variant="caption" color="muted">
                                      {perk}
                                    </Text>
                                  </Inline>
                                ))}
                              </Stack>
                            )}
                          </Stack>

                          <Button
                            size="sm"
                            variant={isSelected ? 'primary' : 'secondary'}
                            disabled={tier.soldOut}
                            aria-pressed={isSelected}
                            onClick={() => handleSelectTier(tier)}
                            startIcon={<TicketIcon aria-hidden="true" className="size-4" />}
                          >
                            {tier.soldOut
                              ? 'Indisponível'
                              : isSelected
                                ? 'Setor selecionado'
                                : 'Selecionar ingresso'}
                          </Button>
                        </Stack>
                      </Card>
                    </Article>
                  )
                })}
              </Grid>
            </Stack>
          </Box>

          <Card variant="outlined" className="h-fit p-4">
            <Stack space={4}>
              <Inline space={2}>
                <QrCodeIcon aria-hidden="true" className="size-5 text-am-primary" />
                <Heading level={3} variant="body" className="font-semibold">
                  Checkout rápido
                </Heading>
              </Inline>

              {selectedTier ? (
                <Box className="rounded-am-md bg-am-surface-muted p-3">
                  <Stack space={1}>
                    <Inline space={2} className="justify-between">
                      <Text variant="body-small" className="font-semibold">
                        {selectedTier.name}
                      </Text>
                      <Badge tone="primary">{selectedTier.batchLabel}</Badge>
                    </Inline>
                    <Text variant="caption" color="muted">
                      Setor: {SECTOR_LABELS[selectedTier.sector]}
                    </Text>
                  </Stack>
                </Box>
              ) : (
                <Text variant="body-small" color="muted">
                  Nenhum lote selecionado.
                </Text>
              )}

              <Inline space={3} className="justify-between">
                <Text variant="body-small" className="font-medium">
                  Quantidade
                </Text>
                <Inline space={2}>
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label="Diminuir quantidade"
                    disabled={safeQuantity <= 1}
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  >
                    <MinusIcon aria-hidden="true" className="size-3.5" />
                  </Button>
                  <Span className="min-w-8 text-center text-sm font-semibold tabular-nums">
                    {safeQuantity}
                  </Span>
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label="Aumentar quantidade"
                    disabled={safeQuantity >= maxQuantity}
                    onClick={() => setQuantity((prev) => Math.min(maxQuantity, prev + 1))}
                  >
                    <PlusIcon aria-hidden="true" className="size-3.5" />
                  </Button>
                </Inline>
              </Inline>

              <Input
                label="Nome do participante"
                placeholder="Ex.: Mariana Duarte"
                value={buyerName}
                onChange={(event) => setBuyerName(event.target.value)}
                required
              />

              <Input
                label="E-mail para envio do voucher"
                type="email"
                placeholder="mariana@exemplo.com"
                value={buyerEmail}
                onChange={(event) => setBuyerEmail(event.target.value)}
                required
              />

              {formError && <Alert tone="danger" title={formError} />}

              <Box className="border-t border-am-border pt-3">
                <Inline space={3} className="justify-between">
                  <Text variant="body-small" color="muted">
                    Total
                  </Text>
                  <Text variant="body" className="text-lg font-semibold tabular-nums">
                    {formatCurrencyBrl(totalAmount)}
                  </Text>
                </Inline>
              </Box>

              <Button
                variant="primary"
                onClick={handleCheckout}
                disabled={!selectedTier || selectedTier.soldOut}
                startIcon={<SparklesIcon aria-hidden="true" className="size-4" />}
              >
                Gerar voucher QR Code
              </Button>

              {issuedVoucher && (
                <Alert tone="success" title={`Voucher emitido: ${issuedVoucher.voucherCode}`}>
                  <Stack space={2} className="pt-1">
                    <Text variant="caption">
                      {issuedVoucher.quantity}x {issuedVoucher.tierName} para{' '}
                      {issuedVoucher.buyerName}
                    </Text>
                    <Box className="rounded-am-sm border border-am-border bg-am-surface p-2 font-mono text-xs break-all text-am-foreground">
                      {issuedVoucher.qrPayload}
                    </Box>
                    <CopyButton
                      value={issuedVoucher.voucherCode}
                      label="Copiar código do voucher"
                      copiedLabel="Código copiado"
                    />
                  </Stack>
                </Alert>
              )}
            </Stack>
          </Card>
        </Grid>
      </Stack>
    </Region>
  )
}

/**
 * Full event landing section with live countdown, metadata strip,
 * speaker/line-up cards, and integrated `TicketTierSelector`.
 */
export function EventLanding({
  title,
  subtitle,
  eventDateIso,
  dateLabel,
  venueName,
  cityLabel,
  speakers,
  tiers,
  venueZones,
  onCheckout,
  className,
}: EventLandingProps) {
  const [countdown, setCountdown] = useState<CountdownParts>(() => computeCountdown(eventDateIso))

  useEffect(() => {
    setCountdown(computeCountdown(eventDateIso))
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(eventDateIso))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [eventDateIso])

  const countdownItems = [
    { label: 'Dias', value: String(countdown.days).padStart(2, '0') },
    { label: 'Horas', value: String(countdown.hours).padStart(2, '0') },
    { label: 'Min', value: String(countdown.minutes).padStart(2, '0') },
    { label: 'Seg', value: String(countdown.seconds).padStart(2, '0') },
  ]

  return (
    <Region aria-label={`Página do evento ${title}`} className={cn('w-full', className)}>
      <Stack space={8}>
        <Card variant="elevated" className="p-6">
          <Grid columns={{ mobile: 1, desktop: 3 }} space={6} className="items-center">
            <Stack space={3} className="lg:col-span-2">
              <Inline space={2}>
                <Badge tone="primary">Evento confirmado</Badge>
                <Badge tone="neutral">{cityLabel}</Badge>
              </Inline>

              <Heading level={2} variant="title-1">
                {title}
              </Heading>

              {subtitle && (
                <Text variant="body" color="muted">
                  {subtitle}
                </Text>
              )}

              <Inline space={4} wrap className="pt-1">
                <Inline space={2}>
                  <CalendarIcon aria-hidden="true" className="size-4 text-am-primary" />
                  <Text variant="body-small">{dateLabel}</Text>
                </Inline>
                <Inline space={2}>
                  <MapPinIcon aria-hidden="true" className="size-4 text-am-primary" />
                  <Text variant="body-small">{venueName}</Text>
                </Inline>
                <Inline space={2}>
                  <UsersIcon aria-hidden="true" className="size-4 text-am-primary" />
                  <Text variant="body-small">{speakers.length} atrações confirmadas</Text>
                </Inline>
              </Inline>
            </Stack>

            <Box className="rounded-am-lg border border-am-border bg-am-surface-muted p-4">
              <Stack space={2}>
                <Inline space={2} className="justify-center">
                  <TimerIcon aria-hidden="true" className="size-4 text-am-primary" />
                  <Text variant="eyebrow" color="muted">
                    Contagem regressiva
                  </Text>
                </Inline>
                <Grid columns={4} space={2}>
                  {countdownItems.map((item) => (
                    <Box
                      key={item.label}
                      className="rounded-am-md border border-am-border bg-am-surface p-2 text-center"
                    >
                      <Text variant="body" className="font-bold tabular-nums">
                        {item.value}
                      </Text>
                      <Text variant="caption" color="muted">
                        {item.label}
                      </Text>
                    </Box>
                  ))}
                </Grid>
              </Stack>
            </Box>
          </Grid>
        </Card>

        <Stack space={4}>
          <Inline space={2}>
            <MicIcon aria-hidden="true" className="size-5 text-am-primary" />
            <Heading level={3} variant="title-3">
              Line-up & Palestrantes
            </Heading>
          </Inline>

          <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
            {speakers.map((speaker) => (
              <Article key={speaker.id}>
                <Card variant="outlined" className="h-full p-4">
                  <Stack space={3}>
                    <Inline space={3}>
                      <Avatar
                        alt={speaker.name}
                        initials={getInitials(speaker.name)}
                        src={speaker.avatarSrc}
                        size="md"
                      />
                      <Stack space={1}>
                        <Heading level={4} variant="body-small" className="font-semibold">
                          {speaker.name}
                        </Heading>
                        <Text variant="caption" color="muted">
                          {speaker.role}
                        </Text>
                      </Stack>
                    </Inline>
                    <Text variant="body-small" className="font-medium">
                      {speaker.topic}
                    </Text>
                    <Inline space={2} wrap>
                      <Badge tone="neutral">{speaker.stage}</Badge>
                      <Inline space={1}>
                        <ClockIcon aria-hidden="true" className="size-3.5 text-am-muted" />
                        <Text variant="caption" color="muted">
                          {speaker.timeSlot}
                        </Text>
                      </Inline>
                    </Inline>
                  </Stack>
                </Card>
              </Article>
            ))}
          </Grid>
        </Stack>

        <TicketTierSelector
          eventTitle={title}
          tiers={tiers}
          venueZones={venueZones}
          onCheckout={onCheckout}
        />
      </Stack>
    </Region>
  )
}
