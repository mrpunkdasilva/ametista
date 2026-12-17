import {
  BellRing,
  CheckCircle2,
  ChefHat,
  Clock,
  Minus,
  Plus,
  QrCode,
  Receipt,
  Users,
  UtensilsCrossed,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { CopyButton } from '../../components/copy-button/copy-button'
import { Divider } from '../../components/divider/divider'
import { IconButton } from '../../components/icon-button/icon-button'
import { Switch } from '../../components/switch/switch'
import { cn } from '../../lib/cn'
import {
  Article,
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
  Time,
} from '../../primitives'

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export type TableTabItemStatus = 'queued' | 'preparing' | 'delivered'

export interface TableTabItem {
  id: string
  name: string
  quantity: number
  unitPrice: number
  status: TableTabItemStatus
  notes?: string
}

export interface TableOrderPanelProps {
  /** Table identifier or number (e.g. "12"). */
  tableNumber: string
  /** QR code URL or table check-in code copied via `CopyButton`. */
  qrCodeValue?: string
  /** Time when the table tab was opened (e.g. "19:15"). */
  openedAt?: string
  /** Optional number of guests at the table. */
  guestsCount?: number
  /** Items currently on the open table tab. */
  items: readonly TableTabItem[]
  /** Initial number of people for the bill split calculator (defaults to `2`). */
  defaultSplitCount?: number
  /** Whether the 10% service charge starts enabled (defaults to `true`). */
  defaultIncludeServiceCharge?: boolean
  /** Callback when the user clicks "Adicionar itens". */
  onAddMoreItems?: () => void
  /** Callback when the user clicks "Chamar garçom". */
  onCallWaiter?: (tableNumber: string) => void
  /** Callback when the user clicks "Pedir a conta". */
  onRequestBill?: (summary: {
    tableNumber: string
    splitCount: number
    totalWithService: number
    perPerson: number
  }) => void
  className?: string
}

const TAB_ITEM_STATUS_META: Record<
  TableTabItemStatus,
  { label: string; tone: 'neutral' | 'warning' | 'success' }
> = {
  queued: { label: 'Aguardando', tone: 'neutral' },
  preparing: { label: 'Em preparo', tone: 'warning' },
  delivered: { label: 'Entregue', tone: 'success' },
}

/**
 * Digital table tab panel (QR Code) for in-house dining with open items,
 * quick waiter/bill actions, and an interactive bill split calculator.
 */
export function TableOrderPanel({
  tableNumber,
  qrCodeValue,
  openedAt,
  guestsCount,
  items,
  defaultSplitCount = 2,
  defaultIncludeServiceCharge = true,
  onAddMoreItems,
  onCallWaiter,
  onRequestBill,
  className,
}: TableOrderPanelProps) {
  const [splitCount, setSplitCount] = useState(Math.max(1, defaultSplitCount))
  const [includeService, setIncludeService] = useState(defaultIncludeServiceCharge)
  const [waiterCalled, setWaiterCalled] = useState(false)
  const [billRequested, setBillRequested] = useState(false)

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items],
  )
  const serviceFee = includeService ? subtotal * 0.1 : 0
  const totalWithService = subtotal + serviceFee
  const perPerson = totalWithService / Math.max(1, splitCount)

  const resolvedQrCode = qrCodeValue ?? `MESA-${tableNumber}`

  const handleCallWaiter = () => {
    setWaiterCalled(true)
    onCallWaiter?.(tableNumber)
  }

  const handleRequestBill = () => {
    setBillRequested(true)
    onRequestBill?.({
      tableNumber,
      splitCount,
      totalWithService,
      perPerson,
    })
  }

  return (
    <Region
      aria-label={`Comanda da Mesa ${tableNumber}`}
      padding={5}
      background="surface"
      radius="lg"
      border
      className={cn('w-full shadow-am-sm', className)}
    >
      <Stack space={5}>
        {/* Table Header */}
        <Inline align="start" space={3} className="flex-wrap justify-between">
          <Stack space={1}>
            <Inline align="center" space={2}>
              <UtensilsCrossed aria-hidden="true" className="size-5 text-am-primary" />
              <Heading level={2} className="text-lg font-bold text-am-foreground">
                {`Mesa ${tableNumber}`}
              </Heading>
              <Badge tone="success" appearance="soft">
                Comanda aberta
              </Badge>
            </Inline>

            <Inline align="center" space={3} className="flex-wrap text-xs text-am-muted">
              {openedAt ? (
                <Inline align="center" space={1}>
                  <Clock aria-hidden="true" className="size-3.5" />
                  <Span>Aberta às </Span>
                  <Time>{openedAt}</Time>
                </Inline>
              ) : null}
              {guestsCount ? (
                <Inline align="center" space={1}>
                  <Users aria-hidden="true" className="size-3.5" />
                  <Span>{`${guestsCount} ${guestsCount === 1 ? 'pessoa' : 'pessoas'}`}</Span>
                </Inline>
              ) : null}
            </Inline>
          </Stack>

          <Inline align="center" space={2}>
            <Badge tone="neutral" appearance="outline">
              <QrCode aria-hidden="true" className="size-3.5" />
              {resolvedQrCode}
            </Badge>
            <CopyButton value={resolvedQrCode} label="Copiar código" copiedLabel="Copiado" />
          </Inline>
        </Inline>

        {/* Quick Actions */}
        <Inline align="center" space={2.5} className="flex-wrap">
          {onAddMoreItems ? (
            <Button
              variant="primary"
              size="sm"
              startIcon={<Plus aria-hidden="true" className="size-4" />}
              onClick={onAddMoreItems}
            >
              Adicionar itens
            </Button>
          ) : null}
          <Button
            variant="secondary"
            size="sm"
            startIcon={<BellRing aria-hidden="true" className="size-4" />}
            onClick={handleCallWaiter}
          >
            Chamar garçom
          </Button>
          <Button
            variant="secondary"
            size="sm"
            startIcon={<Receipt aria-hidden="true" className="size-4" />}
            onClick={handleRequestBill}
          >
            Pedir a conta
          </Button>
        </Inline>

        {waiterCalled ? (
          <Alert tone="info" title={`Garçom chamado para a Mesa ${tableNumber}`}>
            Nossa equipe já foi notificada e está a caminho.
          </Alert>
        ) : null}

        {billRequested ? (
          <Alert tone="success" title="Conta solicitada">
            {`Fechamento solicitado para ${splitCount} ${splitCount === 1 ? 'pessoa' : 'pessoas'} (${brlFormatter.format(perPerson)} cada).`}
          </Alert>
        ) : null}

        <Divider />

        {/* Open Tab Items */}
        <Stack space={2.5}>
          <Heading level={3} className="text-sm font-semibold text-am-foreground">
            Itens consumidos
          </Heading>
          <List className="divide-y divide-am-border rounded-am-md border border-am-border bg-am-surface-muted/40">
            {items.map((item) => {
              const statusMeta = TAB_ITEM_STATUS_META[item.status]
              return (
                <ListItem key={item.id} className="px-3.5 py-2.5">
                  <Inline align="center" space={3} className="justify-between">
                    <Stack space={0.5} className="min-w-0 flex-1">
                      <Inline align="center" space={2} className="flex-wrap">
                        <Span className="text-sm font-semibold text-am-foreground">
                          {`${item.quantity}x ${item.name}`}
                        </Span>
                        <Badge tone={statusMeta.tone} appearance="soft">
                          {statusMeta.label}
                        </Badge>
                      </Inline>
                      {item.notes ? (
                        <Span className="text-xs text-am-muted">{item.notes}</Span>
                      ) : null}
                    </Stack>
                    <Span className="shrink-0 text-sm font-semibold text-am-foreground">
                      {brlFormatter.format(item.unitPrice * item.quantity)}
                    </Span>
                  </Inline>
                </ListItem>
              )
            })}
          </List>
        </Stack>

        <Divider />

        {/* Bill Split Calculator */}
        <Box padding={4} background="muted" radius="md" border>
          <Stack space={3.5}>
            <Inline align="center" space={2} className="justify-between">
              <Heading level={3} className="text-sm font-semibold text-am-foreground">
                Dividir conta
              </Heading>
              <Inline align="center" space={2}>
                <IconButton
                  label="Diminuir número de pessoas"
                  icon={<Minus aria-hidden="true" className="size-3.5" />}
                  variant="secondary"
                  size="sm"
                  disabled={splitCount <= 1}
                  onClick={() => setSplitCount((c) => Math.max(1, c - 1))}
                />
                <Span className="min-w-20 text-center text-sm font-semibold text-am-foreground">
                  {`${splitCount} ${splitCount === 1 ? 'pessoa' : 'pessoas'}`}
                </Span>
                <IconButton
                  label="Aumentar número de pessoas"
                  icon={<Plus aria-hidden="true" className="size-3.5" />}
                  variant="secondary"
                  size="sm"
                  onClick={() => setSplitCount((c) => c + 1)}
                />
              </Inline>
            </Inline>

            <Switch
              label="Incluir taxa de serviço (10%)"
              checked={includeService}
              onChange={(event) => setIncludeService(event.target.checked)}
            />

            <DescriptionList className="space-y-1.5 text-sm">
              <Inline align="center" space={2} className="justify-between">
                <DescriptionTerm className="text-am-muted">Subtotal</DescriptionTerm>
                <DescriptionDetails className="text-am-foreground">
                  {brlFormatter.format(subtotal)}
                </DescriptionDetails>
              </Inline>
              {includeService ? (
                <Inline align="center" space={2} className="justify-between">
                  <DescriptionTerm className="text-am-muted">Serviço (10%)</DescriptionTerm>
                  <DescriptionDetails className="text-am-foreground">
                    {brlFormatter.format(serviceFee)}
                  </DescriptionDetails>
                </Inline>
              ) : null}
              <Inline align="center" space={2} className="justify-between font-semibold">
                <DescriptionTerm className="text-am-foreground">Total da mesa</DescriptionTerm>
                <DescriptionDetails className="text-am-foreground">
                  {brlFormatter.format(totalWithService)}
                </DescriptionDetails>
              </Inline>
              <Inline
                align="center"
                space={2}
                className="justify-between border-t border-am-border pt-2 text-base font-bold text-am-primary"
              >
                <DescriptionTerm>Valor por pessoa</DescriptionTerm>
                <DescriptionDetails>{brlFormatter.format(perPerson)}</DescriptionDetails>
              </Inline>
            </DescriptionList>
          </Stack>
        </Box>
      </Stack>
    </Region>
  )
}

export type KdsOrderStatus = 'new' | 'preparing' | 'ready' | 'completed'

export interface KdsOrderItem {
  id: string
  quantity: number
  name: string
  modifiers?: readonly string[]
  notes?: string
}

export interface KdsOrderCardProps {
  /** Order number displayed in the KDS header (e.g. "#1042"). */
  orderNumber: string
  /** Order channel label (e.g. "Entrega", "Retirada", "Mesa 12"). */
  channelLabel: string
  /** Customer or table label. */
  customerName?: string
  /** Elapsed minutes or formatted timer string (e.g. "12 min"). */
  elapsedTime: string
  /** Urgency tone for the elapsed timer badge. */
  urgency?: 'normal' | 'warning' | 'danger'
  /** Current KDS order status. */
  status: KdsOrderStatus
  /** Order line items with modifiers and kitchen notes. */
  items: readonly KdsOrderItem[]
  /** Callback when the kitchen advances or updates the order status. */
  onStatusChange?: (nextStatus: KdsOrderStatus) => void
  className?: string
}

const KDS_STATUS_META: Record<
  KdsOrderStatus,
  { label: string; nextStatus?: KdsOrderStatus; nextLabel?: string; tone: 'neutral' | 'warning' | 'success' | 'primary' }
> = {
  new: {
    label: 'Novo',
    nextStatus: 'preparing',
    nextLabel: 'Iniciar preparo',
    tone: 'primary',
  },
  preparing: {
    label: 'Em preparo',
    nextStatus: 'ready',
    nextLabel: 'Marcar como pronto',
    tone: 'warning',
  },
  ready: {
    label: 'Pronto',
    nextStatus: 'completed',
    nextLabel: 'Finalizar comanda',
    tone: 'success',
  },
  completed: {
    label: 'Finalizado',
    tone: 'neutral',
  },
}

/**
 * Kitchen Display System (KDS) order ticket card for tracking preparation
 * times, item modifiers, kitchen alerts, and status progression.
 */
export function KdsOrderCard({
  orderNumber,
  channelLabel,
  customerName,
  elapsedTime,
  urgency = 'normal',
  status,
  items,
  onStatusChange,
  className,
}: KdsOrderCardProps) {
  const meta = KDS_STATUS_META[status]

  return (
    <Article
      padding={4}
      background="surface"
      radius="lg"
      border
      className={cn('w-full shadow-am-sm', className)}
    >
      <Stack space={3.5}>
        {/* Ticket Header */}
        <Inline align="start" space={2} className="justify-between">
          <Stack space={0.5}>
            <Inline align="center" space={2}>
              <ChefHat aria-hidden="true" className="size-4 text-am-primary" />
              <Heading level={3} className="text-base font-bold text-am-foreground">
                {orderNumber}
              </Heading>
              <Badge tone="neutral" appearance="outline">
                {channelLabel}
              </Badge>
            </Inline>
            {customerName ? (
              <Text variant="caption" className="text-xs text-am-muted">
                {customerName}
              </Text>
            ) : null}
          </Stack>

          <Inline align="center" space={1.5}>
            <Badge
              tone={urgency === 'danger' ? 'danger' : urgency === 'warning' ? 'warning' : 'neutral'}
              appearance="soft"
            >
              <Clock aria-hidden="true" className="size-3" />
              <Time>{elapsedTime}</Time>
            </Badge>
            <Badge tone={meta.tone} appearance="solid">
              {meta.label}
            </Badge>
          </Inline>
        </Inline>

        <Divider />

        {/* Kitchen Items */}
        <List className="space-y-2.5">
          {items.map((item) => (
            <ListItem key={item.id}>
              <Stack space={1}>
                <Span className="text-sm font-semibold text-am-foreground">
                  {`${item.quantity}x ${item.name}`}
                </Span>
                {item.modifiers && item.modifiers.length > 0 ? (
                  <Span className="pl-4 text-xs text-am-muted">
                    {item.modifiers.join(' • ')}
                  </Span>
                ) : null}
                {item.notes ? (
                  <Box className="pl-4">
                    <Badge tone="warning" appearance="soft">
                      {`Obs: ${item.notes}`}
                    </Badge>
                  </Box>
                ) : null}
              </Stack>
            </ListItem>
          ))}
        </List>

        {meta.nextStatus && meta.nextLabel ? (
          <Box className="pt-1">
            <Button
              variant="primary"
              size="sm"
              className="w-full"
              startIcon={<CheckCircle2 aria-hidden="true" className="size-4" />}
              onClick={() => onStatusChange?.(meta.nextStatus!)}
            >
              {meta.nextLabel}
            </Button>
          </Box>
        ) : null}
      </Stack>
    </Article>
  )
}
