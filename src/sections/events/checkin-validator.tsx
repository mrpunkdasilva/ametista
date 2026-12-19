import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { DataTable, type DataTableColumn } from '../../components/data-table/data-table'
import {
  CheckCircleIcon,
  ClockIcon,
  QrCodeIcon,
  SearchIcon,
  TicketIcon,
  UsersIcon,
  XCircleIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { cn } from '../../lib/cn'
import { Box, Heading, Inline, Region, Stack, Text } from '../../primitives'
import { MetricStrip } from '../data/metric-strip'
import type { TicketSector } from './event-ticketing'

export type AttendeeCheckInStatus = 'checked-in' | 'pending' | 'absent'

export interface AttendeeRecord {
  id: string
  name: string
  email: string
  ticketCode: string
  sector: TicketSector
  tierName: string
  status: AttendeeCheckInStatus
  checkedInAt?: string
}

export interface AttendeeListProps {
  attendees: readonly AttendeeRecord[]
  searchQuery?: string
  onSearchChange?: (value: string) => void
  statusFilter?: 'all' | AttendeeCheckInStatus
  onStatusFilterChange?: (status: 'all' | AttendeeCheckInStatus) => void
  onToggleCheckIn?: (attendeeId: string) => void
  pageSize?: number
  className?: string
}

export interface CheckInValidatorProps {
  eventTitle: string
  attendees: readonly AttendeeRecord[]
  onToggleCheckIn?: (attendee: AttendeeRecord, nextStatus: AttendeeCheckInStatus) => void
  pageSize?: number
  className?: string
}

const SECTOR_LABELS: Record<TicketSector, string> = {
  floor: 'Pista',
  vip: 'VIP',
  'half-price': 'Meia-entrada',
  combo: 'Combo',
}

const STATUS_META: Record<
  AttendeeCheckInStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' }
> = {
  'checked-in': { label: 'Credenciado', tone: 'success' },
  pending: { label: 'Aguardando', tone: 'warning' },
  absent: { label: 'Ausente', tone: 'danger' },
}

const STATUS_FILTERS: readonly { id: 'all' | AttendeeCheckInStatus; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'checked-in', label: 'Credenciados' },
  { id: 'pending', label: 'Aguardando' },
  { id: 'absent', label: 'Ausentes' },
]

/**
 * Searchable attendee table with status filtering and instant entry validation toggle.
 */
export function AttendeeList({
  attendees,
  searchQuery: controlledSearch,
  onSearchChange,
  statusFilter: controlledStatus,
  onStatusFilterChange,
  onToggleCheckIn,
  pageSize = 8,
  className,
}: AttendeeListProps) {
  const [internalSearch, setInternalSearch] = useState('')
  const [internalStatus, setInternalStatus] = useState<'all' | AttendeeCheckInStatus>('all')

  const search = controlledSearch ?? internalSearch
  const statusFilter = controlledStatus ?? internalStatus

  function handleSearch(value: string) {
    setInternalSearch(value)
    onSearchChange?.(value)
  }

  function handleStatusFilter(next: 'all' | AttendeeCheckInStatus) {
    setInternalStatus(next)
    onStatusFilterChange?.(next)
  }

  const filteredAttendees = useMemo(() => {
    const query = search.trim().toLowerCase()
    return attendees.filter((attendee) => {
      if (statusFilter !== 'all' && attendee.status !== statusFilter) return false
      if (!query) return true
      return (
        attendee.name.toLowerCase().includes(query) ||
        attendee.ticketCode.toLowerCase().includes(query) ||
        attendee.email.toLowerCase().includes(query)
      )
    })
  }, [attendees, search, statusFilter])

  const columns: DataTableColumn<AttendeeRecord>[] = [
    {
      key: 'ticketCode',
      header: 'Código',
      sortable: true,
      cell: (row) => (
        <Inline space={2}>
          <TicketIcon aria-hidden="true" className="size-3.5 text-am-primary" />
          <Text variant="caption" className="font-mono font-semibold text-am-foreground">
            {row.ticketCode}
          </Text>
        </Inline>
      ),
    },
    {
      key: 'name',
      header: 'Participante',
      sortable: true,
      cell: (row) => (
        <Stack space={1}>
          <Text variant="body-small" className="font-medium">
            {row.name}
          </Text>
          <Text variant="caption" color="muted">
            {row.email}
          </Text>
        </Stack>
      ),
    },
    {
      key: 'tierName',
      header: 'Setor / Lote',
      cell: (row) => (
        <Inline space={2}>
          <Badge tone={row.sector === 'vip' ? 'warning' : 'neutral'}>
            {SECTOR_LABELS[row.sector]}
          </Badge>
          <Text variant="caption" color="muted">
            {row.tierName}
          </Text>
        </Inline>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      cell: (row) => {
        const meta = STATUS_META[row.status]
        return (
          <Stack space={1}>
            <Badge tone={meta.tone}>{meta.label}</Badge>
            {row.checkedInAt && row.status === 'checked-in' && (
              <Text variant="caption" color="muted">
                {row.checkedInAt}
              </Text>
            )}
          </Stack>
        )
      },
    },
    {
      key: 'actions',
      header: 'Portaria',
      align: 'right',
      cell: (row) => {
        const isCheckedIn = row.status === 'checked-in'
        return (
          <Button
            size="sm"
            variant={isCheckedIn ? 'secondary' : 'primary'}
            aria-pressed={isCheckedIn}
            onClick={() => onToggleCheckIn?.(row.id)}
            startIcon={
              isCheckedIn ? (
                <XCircleIcon aria-hidden="true" className="size-3.5" />
              ) : (
                <CheckCircleIcon aria-hidden="true" className="size-3.5" />
              )
            }
          >
            {isCheckedIn ? 'Estornar entrada' : 'Validar entrada'}
          </Button>
        )
      },
    },
  ]

  return (
    <Region
      aria-label="Lista de participantes e credenciamento"
      className={cn('w-full', className)}
    >
      <Stack space={4}>
        <Inline space={4} wrap align="end" className="justify-between">
          <Box className="min-w-64 flex-1">
            <Input
              label="Buscar por nome, e-mail ou código do ingresso"
              placeholder="Ex.: AMT-VIP-001 ou Mariana"
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              prefix={<SearchIcon aria-hidden="true" className="size-4 text-am-muted" />}
            />
          </Box>

          <Inline space={2} wrap>
            {STATUS_FILTERS.map((filter) => {
              const active = statusFilter === filter.id
              return (
                <Button
                  key={filter.id}
                  size="sm"
                  variant={active ? 'primary' : 'secondary'}
                  aria-pressed={active}
                  onClick={() => handleStatusFilter(filter.id)}
                >
                  {filter.label}
                </Button>
              )
            })}
          </Inline>
        </Inline>

        <DataTable
          data={filteredAttendees}
          columns={columns}
          getRowId={(row) => row.id}
          regionLabel="Tabela de credenciamento de participantes"
          pageSize={pageSize}
          striped
          emptyTitle="Nenhum participante encontrado"
          emptyDescription="Tente outro código de ingresso ou limpe os filtros."
        />
      </Stack>
    </Region>
  )
}

/**
 * Gate check-in validator with real-time `MetricStrip` (checked-in vs. absent),
 * fast ticket code validation bar, and integrated `AttendeeList`.
 */
export function CheckInValidator({
  eventTitle,
  attendees: initialAttendees,
  onToggleCheckIn,
  pageSize = 8,
  className,
}: CheckInValidatorProps) {
  const [records, setRecords] = useState<AttendeeRecord[]>(() => [...initialAttendees])
  const [ticketCodeInput, setTicketCodeInput] = useState('')
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'warning' | 'danger'
    message: string
  } | null>(null)

  const metrics = useMemo(() => {
    const total = records.length
    const checkedIn = records.filter((r) => r.status === 'checked-in').length
    const absentOrPending = total - checkedIn
    const rate = total > 0 ? Math.round((checkedIn / total) * 100) : 0
    return { total, checkedIn, absentOrPending, rate }
  }, [records])

  function toggleAttendeeById(attendeeId: string) {
    const nowTime = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    })

    setRecords((prev) =>
      prev.map((item) => {
        if (item.id !== attendeeId) return item
        const nextStatus: AttendeeCheckInStatus =
          item.status === 'checked-in' ? 'absent' : 'checked-in'
        const updated: AttendeeRecord = {
          ...item,
          status: nextStatus,
          checkedInAt: nextStatus === 'checked-in' ? nowTime : undefined,
        }
        onToggleCheckIn?.(updated, nextStatus)
        setFeedback({
          tone: nextStatus === 'checked-in' ? 'success' : 'warning',
          message:
            nextStatus === 'checked-in'
              ? `Entrada validada para ${item.name} (${item.ticketCode}).`
              : `Check-in estornado para ${item.name} (${item.ticketCode}).`,
        })
        return updated
      }),
    )
  }

  function handleValidateCode() {
    const normalized = ticketCodeInput.trim().toLowerCase()
    if (!normalized) {
      setFeedback({ tone: 'danger', message: 'Digite ou leia um código de ingresso.' })
      return
    }

    const match = records.find((item) => item.ticketCode.toLowerCase() === normalized)
    if (!match) {
      setFeedback({
        tone: 'danger',
        message: `Código "${ticketCodeInput.trim()}" não encontrado na lista.`,
      })
      return
    }

    if (match.status === 'checked-in') {
      setFeedback({
        tone: 'warning',
        message: `Ingresso ${match.ticketCode} (${match.name}) já foi validado às ${match.checkedInAt ?? 'horário anterior'}.`,
      })
      return
    }

    toggleAttendeeById(match.id)
    setTicketCodeInput('')
  }

  return (
    <Region
      aria-label={`Validação de portaria - ${eventTitle}`}
      className={cn('w-full', className)}
    >
      <Stack space={6}>
        <Stack space={1}>
          <Heading level={2} variant="title-2">
            Credenciamento na Portaria — {eventTitle}
          </Heading>
          <Text variant="body-small" color="muted">
            Valide ingressos por código ou nome e acompanhe a ocupação em tempo real.
          </Text>
        </Stack>

        <MetricStrip
          label="Métricas de credenciamento em tempo real"
          columns={4}
          items={[
            {
              id: 'total',
              label: 'Total de inscritos',
              value: metrics.total,
              icon: <UsersIcon aria-hidden="true" className="size-4" />,
            },
            {
              id: 'checked-in',
              label: 'Credenciados',
              value: metrics.checkedIn,
              icon: <CheckCircleIcon aria-hidden="true" className="size-4 text-am-success" />,
            },
            {
              id: 'absent',
              label: 'Ausentes / Pendentes',
              value: metrics.absentOrPending,
              icon: <ClockIcon aria-hidden="true" className="size-4 text-am-warning" />,
            },
            {
              id: 'rate',
              label: 'Taxa de presença',
              value: `${metrics.rate}%`,
              icon: <QrCodeIcon aria-hidden="true" className="size-4 text-am-primary" />,
            },
          ]}
        />

        <Card variant="outlined" className="p-4">
          <Stack space={3}>
            <Inline space={3} wrap align="end">
              <Box className="min-w-64 flex-1">
                <Input
                  label="Validar código do ingresso (QR / Voucher)"
                  placeholder="Digite ou bipar código (ex.: AMT-VIP-002)"
                  value={ticketCodeInput}
                  onChange={(event) => setTicketCodeInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      handleValidateCode()
                    }
                  }}
                  prefix={<QrCodeIcon aria-hidden="true" className="size-4 text-am-primary" />}
                />
              </Box>
              <Button
                variant="primary"
                onClick={handleValidateCode}
                startIcon={<CheckCircleIcon aria-hidden="true" className="size-4" />}
              >
                Validar código
              </Button>
            </Inline>

            {feedback && <Alert tone={feedback.tone} title={feedback.message} />}
          </Stack>
        </Card>

        <AttendeeList
          attendees={records}
          onToggleCheckIn={toggleAttendeeById}
          pageSize={pageSize}
        />
      </Stack>
    </Region>
  )
}
