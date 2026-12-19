import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { CopyButton } from '../../components/copy-button/copy-button'
import { DatePicker } from '../../components/date-picker/date-picker'
import {
  BuildingIcon,
  CameraIcon,
  CheckCircleIcon,
  FlowerIcon,
  GemIcon,
  GraduationCapIcon,
  SparklesIcon,
  UsersIcon,
  UtensilsIcon,
  WhatsAppIcon,
  WineBottleIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { cn } from '../../lib/cn'
import { Article, Box, Grid, Heading, Inline, Region, Stack, Text } from '../../primitives'

export type BanquetEventType = 'wedding' | 'graduation' | 'corporate'

export type BanquetAddOnCategory = 'dj' | 'decor' | 'photo'

export interface MenuTierOption {
  id: string
  name: string
  description: string
  pricePerGuest: number
  includesOpenBar?: boolean
}

export interface BanquetAddOn {
  id: string
  category: BanquetAddOnCategory
  name: string
  description: string
  price: number
}

export interface BanquetQuoteSummary {
  venueName: string
  eventType: BanquetEventType
  eventDate: string
  guestCount: number
  menuTier: MenuTierOption
  addOns: readonly BanquetAddOn[]
  subtotalMenu: number
  subtotalAddOns: number
  totalAmount: number
  whatsappMessage: string
}

export interface BanquetQuoteSimulatorProps {
  venueName: string
  menuTiers: readonly MenuTierOption[]
  addOns: readonly BanquetAddOn[]
  defaultEventType?: BanquetEventType
  defaultDate?: string
  defaultGuestCount?: number
  whatsappPhone?: string
  onSendWhatsApp?: (summary: BanquetQuoteSummary) => void
  className?: string
}

const EVENT_TYPE_OPTIONS: readonly {
  id: BanquetEventType
  label: string
}[] = [
  { id: 'wedding', label: 'Casamento' },
  { id: 'graduation', label: 'Formatura' },
  { id: 'corporate', label: 'Corporativo' },
]

const GUEST_PRESETS = [50, 100, 150, 250] as const

function formatCurrencyBrl(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

function formatDatePtBr(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!match) return isoDate || 'Data a definir'
  return `${match[3]}/${match[2]}/${match[1]}`
}

function renderEventTypeIcon(type: BanquetEventType) {
  if (type === 'wedding') return <GemIcon aria-hidden="true" className="size-4" />
  if (type === 'graduation') return <GraduationCapIcon aria-hidden="true" className="size-4" />
  return <BuildingIcon aria-hidden="true" className="size-4" />
}

function renderAddOnIcon(category: BanquetAddOnCategory) {
  if (category === 'dj')
    return <SparklesIcon aria-hidden="true" className="size-4 text-am-primary" />
  if (category === 'decor')
    return <FlowerIcon aria-hidden="true" className="size-4 text-am-primary" />
  return <CameraIcon aria-hidden="true" className="size-4 text-am-primary" />
}

/**
 * Interactive banquet and venue quote simulator for weddings, graduations, and corporate events.
 * Supports `DatePicker` date selection, guest count, menu/open-bar tiers, add-ons, and copyable WhatsApp quotes.
 */
export function BanquetQuoteSimulator({
  venueName,
  menuTiers,
  addOns,
  defaultEventType = 'wedding',
  defaultDate = '2026-11-21',
  defaultGuestCount = 120,
  whatsappPhone,
  onSendWhatsApp,
  className,
}: BanquetQuoteSimulatorProps) {
  const [eventType, setEventType] = useState<BanquetEventType>(defaultEventType)
  const [eventDate, setEventDate] = useState<string | undefined>(defaultDate)
  const [guestCount, setGuestCount] = useState<number>(defaultGuestCount)
  const [selectedMenuId, setSelectedMenuId] = useState<string>(menuTiers[0]?.id ?? '')
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([])
  const [clientName, setClientName] = useState('')

  const selectedMenu = useMemo(
    () => menuTiers.find((tier) => tier.id === selectedMenuId) ?? menuTiers[0],
    [menuTiers, selectedMenuId],
  )

  const selectedAddOns = useMemo(
    () => addOns.filter((addon) => selectedAddOnIds.includes(addon.id)),
    [addOns, selectedAddOnIds],
  )

  const safeGuests = Math.max(10, guestCount || 10)
  const subtotalMenu = selectedMenu ? selectedMenu.pricePerGuest * safeGuests : 0
  const subtotalAddOns = selectedAddOns.reduce((acc, item) => acc + item.price, 0)
  const totalAmount = subtotalMenu + subtotalAddOns

  const eventTypeLabel = EVENT_TYPE_OPTIONS.find((item) => item.id === eventType)?.label ?? 'Evento'

  const whatsappMessage = useMemo(() => {
    const addOnLines =
      selectedAddOns.length > 0
        ? selectedAddOns.map((a) => `- ${a.name}: ${formatCurrencyBrl(a.price)}`).join('\n')
        : '- Nenhum adicional selecionado'

    return [
      `Olá, ${venueName}! Gostaria de solicitar um orçamento:`,
      clientName.trim() ? `Cliente: ${clientName.trim()}` : null,
      `Tipo de evento: ${eventTypeLabel}`,
      `Data pretendida: ${formatDatePtBr(eventDate ?? '')}`,
      `Convidados: ${safeGuests} pessoas`,
      selectedMenu
        ? `Cardápio: ${selectedMenu.name} (${formatCurrencyBrl(selectedMenu.pricePerGuest)}/pessoa${selectedMenu.includesOpenBar ? ' • Open Bar incluso' : ''})`
        : null,
      `Adicionais:\n${addOnLines}`,
      `Investimento estimado: ${formatCurrencyBrl(totalAmount)}`,
    ]
      .filter(Boolean)
      .join('\n')
  }, [
    venueName,
    clientName,
    eventTypeLabel,
    eventDate,
    safeGuests,
    selectedMenu,
    selectedAddOns,
    totalAmount,
  ])

  function toggleAddOn(id: string) {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  function handleSendWhatsApp() {
    if (!selectedMenu) return
    const summary: BanquetQuoteSummary = {
      venueName,
      eventType,
      eventDate: eventDate ?? '',
      guestCount: safeGuests,
      menuTier: selectedMenu,
      addOns: selectedAddOns,
      subtotalMenu,
      subtotalAddOns,
      totalAmount,
      whatsappMessage,
    }
    onSendWhatsApp?.(summary)
    if (whatsappPhone && typeof window !== 'undefined') {
      const digits = whatsappPhone.replace(/\D/g, '')
      window.open(
        `https://wa.me/${digits}?text=${encodeURIComponent(whatsappMessage)}`,
        '_blank',
        'noopener,noreferrer',
      )
    }
  }

  return (
    <Region
      aria-label={`Simulador de orçamento - ${venueName}`}
      className={cn('w-full', className)}
    >
      <Grid columns={{ mobile: 1, desktop: 3 }} space={6}>
        <Box className="lg:col-span-2">
          <Stack space={6}>
            <Card variant="outlined" className="p-4">
              <Stack space={4}>
                <Heading level={2} variant="title-2">
                  Simulador de Buffet & Espaço — {venueName}
                </Heading>

                <Stack space={2}>
                  <Text variant="body-small" className="font-medium">
                    1. Tipo de evento
                  </Text>
                  <Grid columns={{ mobile: 1, tablet: 3 }} space={3}>
                    {EVENT_TYPE_OPTIONS.map((option) => {
                      const active = eventType === option.id
                      return (
                        <Button
                          key={option.id}
                          variant={active ? 'primary' : 'secondary'}
                          aria-pressed={active}
                          onClick={() => setEventType(option.id)}
                          startIcon={renderEventTypeIcon(option.id)}
                          className="justify-start"
                        >
                          {option.label}
                        </Button>
                      )
                    })}
                  </Grid>
                </Stack>

                <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                  <DatePicker
                    label="2. Data do evento"
                    value={eventDate}
                    onChange={setEventDate}
                    required
                  />

                  <Stack space={2}>
                    <Input
                      label="3. Número de convidados"
                      type="number"
                      min={10}
                      max={1000}
                      value={String(guestCount)}
                      onChange={(event) => setGuestCount(Number(event.target.value))}
                      prefix={<UsersIcon aria-hidden="true" className="size-4 text-am-muted" />}
                    />
                    <Inline space={2} wrap>
                      {GUEST_PRESETS.map((preset) => (
                        <Button
                          key={preset}
                          size="sm"
                          variant={guestCount === preset ? 'primary' : 'tertiary'}
                          onClick={() => setGuestCount(preset)}
                        >
                          {preset}
                        </Button>
                      ))}
                    </Inline>
                  </Stack>
                </Grid>

                <Input
                  label="Seu nome (opcional para o orçamento)"
                  placeholder="Ex.: Lucas e Fernanda"
                  value={clientName}
                  onChange={(event) => setClientName(event.target.value)}
                />
              </Stack>
            </Card>

            <Card variant="outlined" className="p-4">
              <Stack space={4}>
                <Inline space={2}>
                  <UtensilsIcon aria-hidden="true" className="size-4 text-am-primary" />
                  <Heading level={3} variant="title-3">
                    4. Cardápio & Open Bar
                  </Heading>
                </Inline>

                <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                  {menuTiers.map((tier) => {
                    const isSelected = selectedMenu?.id === tier.id
                    return (
                      <Article key={tier.id}>
                        <Card
                          variant={isSelected ? 'elevated' : 'outlined'}
                          className={cn(
                            'h-full p-4 transition-colors',
                            isSelected && 'ring-2 ring-am-primary',
                          )}
                        >
                          <Stack space={3} justify="between" className="h-full">
                            <Stack space={2}>
                              <Inline space={2} className="justify-between">
                                <Heading level={4} variant="body-small" className="font-semibold">
                                  {tier.name}
                                </Heading>
                                {tier.includesOpenBar && (
                                  <Badge tone="primary">
                                    <Inline space={1}>
                                      <WineBottleIcon aria-hidden="true" className="size-3" />
                                      <Text variant="caption">Open Bar</Text>
                                    </Inline>
                                  </Badge>
                                )}
                              </Inline>
                              <Text variant="caption" color="muted">
                                {tier.description}
                              </Text>
                              <Text variant="body" className="font-semibold tabular-nums">
                                {formatCurrencyBrl(tier.pricePerGuest)} / pessoa
                              </Text>
                            </Stack>

                            <Button
                              size="sm"
                              variant={isSelected ? 'primary' : 'secondary'}
                              aria-pressed={isSelected}
                              onClick={() => setSelectedMenuId(tier.id)}
                              startIcon={
                                isSelected ? (
                                  <CheckCircleIcon aria-hidden="true" className="size-4" />
                                ) : undefined
                              }
                            >
                              {isSelected ? 'Cardápio selecionado' : 'Escolher cardápio'}
                            </Button>
                          </Stack>
                        </Card>
                      </Article>
                    )
                  })}
                </Grid>
              </Stack>
            </Card>

            <Card variant="outlined" className="p-4">
              <Stack space={4}>
                <Heading level={3} variant="title-3">
                  5. Adicionais (DJ, Decoração, Fotografia)
                </Heading>

                <Stack space={3}>
                  {addOns.map((addon) => {
                    const checked = selectedAddOnIds.includes(addon.id)
                    return (
                      <Box
                        key={addon.id}
                        className={cn(
                          'rounded-am-md border p-3 transition-colors',
                          checked
                            ? 'border-am-primary bg-am-primary/10'
                            : 'border-am-border bg-am-surface',
                        )}
                      >
                        <Inline space={3}>
                          {renderAddOnIcon(addon.category)}
                          <Checkbox
                            label={`${addon.name} — ${formatCurrencyBrl(addon.price)}`}
                            hint={addon.description}
                            checked={checked}
                            onChange={() => toggleAddOn(addon.id)}
                          />
                        </Inline>
                      </Box>
                    )
                  })}
                </Stack>
              </Stack>
            </Card>
          </Stack>
        </Box>

        <Card variant="elevated" className="h-fit p-4">
          <Stack space={4}>
            <Heading level={3} variant="title-3">
              Resumo do Orçamento
            </Heading>

            <Stack space={2}>
              <Inline space={2} className="justify-between">
                <Text variant="body-small" color="muted">
                  Evento
                </Text>
                <Badge tone="neutral">{eventTypeLabel}</Badge>
              </Inline>
              <Inline space={2} className="justify-between">
                <Text variant="body-small" color="muted">
                  Data
                </Text>
                <Text variant="body-small" className="font-medium">
                  {formatDatePtBr(eventDate ?? '')}
                </Text>
              </Inline>
              <Inline space={2} className="justify-between">
                <Text variant="body-small" color="muted">
                  Buffet ({safeGuests} convidados)
                </Text>
                <Text variant="body-small" className="font-medium tabular-nums">
                  {formatCurrencyBrl(subtotalMenu)}
                </Text>
              </Inline>
              <Inline space={2} className="justify-between">
                <Text variant="body-small" color="muted">
                  Adicionais ({selectedAddOns.length})
                </Text>
                <Text variant="body-small" className="font-medium tabular-nums">
                  {formatCurrencyBrl(subtotalAddOns)}
                </Text>
              </Inline>
            </Stack>

            <Box className="border-t border-am-border pt-3">
              <Inline space={2} className="justify-between">
                <Text variant="body-small" className="font-semibold">
                  Investimento estimado
                </Text>
                <Text variant="body" className="text-xl font-bold tabular-nums text-am-primary">
                  {formatCurrencyBrl(totalAmount)}
                </Text>
              </Inline>
            </Box>

            <Alert tone="info" title="Prévia formatada para WhatsApp">
              <Box className="mt-1 whitespace-pre-line font-mono text-xs text-am-foreground">
                {whatsappMessage}
              </Box>
            </Alert>

            <Stack space={2}>
              <CopyButton
                value={whatsappMessage}
                label="Copiar orçamento para WhatsApp"
                copiedLabel="Orçamento copiado"
                variant="secondary"
                size="md"
              />
              <Button
                variant="primary"
                onClick={handleSendWhatsApp}
                startIcon={<WhatsAppIcon aria-hidden="true" className="size-4" />}
              >
                Enviar orçamento no WhatsApp
              </Button>
            </Stack>
          </Stack>
        </Card>
      </Grid>
    </Region>
  )
}
