import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { Divider } from '../../components/divider/divider'
import {
  CarWrenchIcon,
  FileCheckIcon,
  SettingsIcon,
  ShieldCheckIcon,
  WhatsAppIcon,
} from '../../components/icon'
import { OtpInput } from '../../components/otp-input/otp-input'
import { Switch } from '../../components/switch/switch'
import { cn } from '../../lib/cn'
import {
  Article,
  Box,
  Grid,
  Heading,
  Inline,
  Region,
  Span,
  Stack,
  Text,
} from '../../primitives'

export type QuoteItemCategory = 'parts' | 'labor'

export type QuoteItemPriority = 'mandatory' | 'recommended' | 'preventive'

export interface ServiceQuoteItem {
  id: string
  title: string
  description?: string
  category: QuoteItemCategory
  priority: QuoteItemPriority
  unitPrice: number
  quantity: number
  approved: boolean
  estimatedHours?: number
}

export interface QuoteApprovalSubmission {
  quoteId: string
  vehicleLabel: string
  approvedItemIds: string[]
  partsTotal: number
  laborTotal: number
  grandTotal: number
  whatsappSummary: string
  otpCode?: string
  approvedAt: string
}

export interface InteractiveServiceQuoteProps {
  quoteId: string
  vehicleLabel: string
  customerName?: string
  items: readonly ServiceQuoteItem[]
  requireOtp?: boolean
  otpLength?: number
  onToggleItem?: (itemId: string, approved: boolean) => void
  onApproveQuote?: (submission: QuoteApprovalSubmission) => void
  onSendWhatsApp?: (summaryText: string) => void
  className?: string
}

const PRIORITY_META: Record<
  QuoteItemPriority,
  { label: string; tone: 'danger' | 'warning' | 'primary' }
> = {
  mandatory: { label: 'Obrigatório', tone: 'danger' },
  recommended: { label: 'Recomendado', tone: 'warning' },
  preventive: { label: 'Preventivo', tone: 'primary' },
}

const PRIORITY_FILTERS: readonly { value: 'all' | QuoteItemPriority; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'mandatory', label: 'Obrigatórios' },
  { value: 'recommended', label: 'Recomendados' },
  { value: 'preventive', label: 'Preventivos' },
]

function formatCurrencyBrl(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/** Builds a clean WhatsApp-ready approval summary for an interactive automotive quote. */
export function buildQuoteWhatsAppSummary(
  quoteId: string,
  vehicleLabel: string,
  items: readonly ServiceQuoteItem[],
): string {
  const approvedItems = items.filter((item) => item.approved)
  const partsTotal = approvedItems
    .filter((item) => item.category === 'parts')
    .reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const laborTotal = approvedItems
    .filter((item) => item.category === 'labor')
    .reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const grandTotal = partsTotal + laborTotal

  const lines = [
    `*Aprovação de Orçamento #${quoteId}*`,
    `Veículo: ${vehicleLabel}`,
    `Itens aprovados (${approvedItems.length}/${items.length}):`,
    ...approvedItems.map(
      (item) =>
        `- [${item.category === 'parts' ? 'Peça' : 'Mão de obra'}] ${item.title} (${PRIORITY_META[item.priority].label}): ${formatCurrencyBrl(item.unitPrice * item.quantity)}`,
    ),
    `Total Peças: ${formatCurrencyBrl(partsTotal)}`,
    `Total Mão de obra: ${formatCurrencyBrl(laborTotal)}`,
    `*Total Geral Aprovado: ${formatCurrencyBrl(grandTotal)}*`,
  ]

  return lines.join('\n')
}

export function InteractiveServiceQuote({
  quoteId,
  vehicleLabel,
  customerName,
  items: initialItems,
  requireOtp = true,
  otpLength = 4,
  onToggleItem,
  onApproveQuote,
  onSendWhatsApp,
  className,
}: InteractiveServiceQuoteProps) {
  const [items, setItems] = useState<ServiceQuoteItem[]>(() =>
    initialItems.map((item) => ({ ...item })),
  )
  const [priorityFilter, setPriorityFilter] = useState<'all' | QuoteItemPriority>('all')
  const [otpCode, setOtpCode] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [approvedSubmission, setApprovedSubmission] =
    useState<QuoteApprovalSubmission | null>(null)

  const handleToggle = (itemId: string) => {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== itemId) return item
        const nextApproved = !item.approved
        onToggleItem?.(itemId, nextApproved)
        return { ...item, approved: nextApproved }
      }),
    )
    setApprovedSubmission(null)
  }

  const filteredItems = useMemo(
    () =>
      priorityFilter === 'all'
        ? items
        : items.filter((item) => item.priority === priorityFilter),
    [items, priorityFilter],
  )

  const partsItems = useMemo(
    () => filteredItems.filter((item) => item.category === 'parts'),
    [filteredItems],
  )

  const laborItems = useMemo(
    () => filteredItems.filter((item) => item.category === 'labor'),
    [filteredItems],
  )

  const approvedItems = useMemo(() => items.filter((item) => item.approved), [items])

  const partsTotal = useMemo(
    () =>
      approvedItems
        .filter((item) => item.category === 'parts')
        .reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [approvedItems],
  )

  const laborTotal = useMemo(
    () =>
      approvedItems
        .filter((item) => item.category === 'labor')
        .reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [approvedItems],
  )

  const grandTotal = partsTotal + laborTotal

  const whatsappSummary = useMemo(
    () => buildQuoteWhatsAppSummary(quoteId, vehicleLabel, items),
    [quoteId, vehicleLabel, items],
  )

  const handleConfirmApproval = () => {
    if (approvedItems.length === 0) {
      setValidationError('Aprove ao menos um item do orçamento para confirmar.')
      return
    }

    if (requireOtp && otpCode.trim().length < otpLength) {
      setValidationError(
        `Digite o código OTP de ${otpLength} dígitos para assinar a aprovação.`,
      )
      return
    }

    setValidationError(null)
    const submission: QuoteApprovalSubmission = {
      quoteId,
      vehicleLabel,
      approvedItemIds: approvedItems.map((item) => item.id),
      partsTotal,
      laborTotal,
      grandTotal,
      whatsappSummary,
      otpCode: requireOtp ? otpCode.trim() : undefined,
      approvedAt: new Date().toISOString(),
    }

    setApprovedSubmission(submission)
    onApproveQuote?.(submission)
  }

  const renderQuoteGroup = (
    title: string,
    groupItems: readonly ServiceQuoteItem[],
    groupIcon: 'parts' | 'labor',
  ) => (
    <Stack space={3}>
      <Inline align="center" space={2} className="justify-between">
        <Inline align="center" space={2}>
          {groupIcon === 'parts' ? (
            <SettingsIcon aria-hidden="true" className="size-4 text-am-primary" />
          ) : (
            <CarWrenchIcon aria-hidden="true" className="size-4 text-am-primary" />
          )}
          <Heading level={3} className="text-base">
            {title}
          </Heading>
        </Inline>
        <Badge tone="neutral">
          {groupItems.filter((item) => item.approved).length}/{groupItems.length} aprovados
        </Badge>
      </Inline>

      {groupItems.length === 0 ? (
        <Box className="rounded-am-md border border-dashed border-am-border p-4">
          <Text variant="body-small" color="muted">
            Nenhum item nesta categoria para o filtro selecionado.
          </Text>
        </Box>
      ) : (
        <Stack space={2}>
          {groupItems.map((item) => {
            const priorityMeta = PRIORITY_META[item.priority]
            const lineTotal = item.unitPrice * item.quantity

            return (
              <Article
                key={item.id}
                className={cn(
                  'rounded-am-md border p-4 transition-colors',
                  item.approved
                    ? 'border-am-primary/40 bg-am-surface'
                    : 'border-am-border bg-am-surface-muted/40 opacity-80',
                )}
              >
                <Stack space={3}>
                  <Inline align="start" space={3} wrap className="justify-between">
                    <Stack space={1} className="min-w-0 flex-1">
                      <Inline align="center" space={2} wrap>
                        <Text variant="body-small" className="font-semibold">
                          {item.title}
                        </Text>
                        <Badge tone={priorityMeta.tone}>{priorityMeta.label}</Badge>
                      </Inline>
                      {item.description ? (
                        <Text variant="caption" color="muted">
                          {item.description}
                        </Text>
                      ) : null}
                      <Inline space={3} wrap>
                        <Text variant="caption" color="muted">
                          Qtd: {item.quantity} × {formatCurrencyBrl(item.unitPrice)}
                        </Text>
                        {item.estimatedHours ? (
                          <Text variant="caption" color="muted">
                            Tempo est.: {item.estimatedHours}h
                          </Text>
                        ) : null}
                      </Inline>
                    </Stack>

                    <Stack align="end" space={2}>
                      <Text variant="body-small" className="font-bold">
                        {formatCurrencyBrl(lineTotal)}
                      </Text>
                      <Switch
                        label={`Aprovar ${item.title}`}
                        checked={item.approved}
                        onChange={() => handleToggle(item.id)}
                      />
                    </Stack>
                  </Inline>
                </Stack>
              </Article>
            )
          })}
        </Stack>
      )}
    </Stack>
  )

  return (
    <Region aria-label="Orçamento interativo de serviços automotivos" className={className}>
      <Card variant="elevated" className="p-6">
        <Stack space={6}>
          <Inline align="start" space={3} wrap className="justify-between">
            <Inline align="center" space={2}>
              <Box className="flex size-10 items-center justify-center rounded-am-md bg-am-secondary text-am-secondary-fg">
                <FileCheckIcon aria-hidden="true" className="size-5" />
              </Box>
              <Stack space={0}>
                <Heading level={2} className="text-lg">
                  Orçamento Interativo #{quoteId}
                </Heading>
                <Text variant="body-small" color="muted">
                  {vehicleLabel}
                  {customerName ? ` • Cliente: ${customerName}` : ''}
                </Text>
              </Stack>
            </Inline>

            <Badge tone="primary">
              {approvedItems.length} de {items.length} itens aprovados
            </Badge>
          </Inline>

          <Grid columns={{ mobile: 1, tablet: 3 }} space={3}>
            <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-3.5">
              <Stack space={0}>
                <Text variant="caption" color="muted">
                  Total Peças
                </Text>
                <Text className="text-lg font-bold">
                  {formatCurrencyBrl(partsTotal)}
                </Text>
              </Stack>
            </Box>
            <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-3.5">
              <Stack space={0}>
                <Text variant="caption" color="muted">
                  Total Mão de obra
                </Text>
                <Text className="text-lg font-bold">
                  {formatCurrencyBrl(laborTotal)}
                </Text>
              </Stack>
            </Box>
            <Box className="rounded-am-md border border-am-primary/40 bg-am-secondary/40 p-3.5">
              <Stack space={0}>
                <Text variant="caption" color="muted">
                  Total Aprovado
                </Text>
                <Text className="text-lg font-bold text-am-primary">
                  {formatCurrencyBrl(grandTotal)}
                </Text>
              </Stack>
            </Box>
          </Grid>

          <Inline
            space={2}
            verticalSpace={2}
            wrap
            role="group"
            aria-label="Filtrar itens por prioridade"
          >
            {PRIORITY_FILTERS.map((filter) => {
              const isSelected = priorityFilter === filter.value
              return (
                <Button
                  key={filter.value}
                  type="button"
                  size="sm"
                  variant={isSelected ? 'primary' : 'secondary'}
                  aria-pressed={isSelected}
                  onClick={() => setPriorityFilter(filter.value)}
                >
                  {filter.label}
                </Button>
              )
            })}
          </Inline>

          <Stack space={5}>
            {renderQuoteGroup('Peças & Componentes', partsItems, 'parts')}
            <Divider />
            {renderQuoteGroup('Mão de Obra & Serviços', laborItems, 'labor')}
          </Stack>

          <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-4">
            <Stack space={4}>
              <Inline align="center" space={2} wrap className="justify-between">
                <Inline align="center" space={2}>
                  <ShieldCheckIcon aria-hidden="true" className="size-4 text-am-primary" />
                  <Text variant="body-small" className="font-semibold">
                    Assinatura digital & envio da aprovação
                  </Text>
                </Inline>

                <Inline space={2} wrap>
                  <CopyButton
                    value={whatsappSummary}
                    label="Copiar resumo WhatsApp"
                    copiedLabel="Resumo copiado"
                    variant="secondary"
                    size="sm"
                  />
                  {onSendWhatsApp ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      startIcon={<WhatsAppIcon aria-hidden="true" className="size-4" />}
                      onClick={() => onSendWhatsApp(whatsappSummary)}
                    >
                      Enviar no WhatsApp
                    </Button>
                  ) : null}
                </Inline>
              </Inline>

              {requireOtp ? (
                <OtpInput
                  length={otpLength}
                  label="Código OTP de autorização do cliente"
                  hint={`Informe o código de ${otpLength} dígitos enviado por WhatsApp/SMS para confirmar os itens selecionados.`}
                  value={otpCode}
                  onChange={(value) => {
                    setOtpCode(value)
                    setValidationError(null)
                  }}
                />
              ) : null}
            </Stack>
          </Box>

          {validationError ? (
            <Alert tone="danger" title="Não foi possível confirmar">
              {validationError}
            </Alert>
          ) : null}

          {approvedSubmission ? (
            <Alert tone="success" title="Orçamento aprovado pelo cliente">
              Orçamento <Span className="font-semibold">#{approvedSubmission.quoteId}</Span>{' '}
              confirmado com {approvedSubmission.approvedItemIds.length}{' '}
              {approvedSubmission.approvedItemIds.length === 1 ? 'item' : 'itens'} totalizando{' '}
              <Span className="font-semibold">
                {formatCurrencyBrl(approvedSubmission.grandTotal)}
              </Span>
              .
            </Alert>
          ) : null}

          <Inline className="justify-end">
            <Button type="button" variant="primary" onClick={handleConfirmApproval}>
              Confirmar aprovação do orçamento
            </Button>
          </Inline>
        </Stack>
      </Card>
    </Region>
  )
}
