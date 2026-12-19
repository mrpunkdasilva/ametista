import { useMemo, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import {
  BellIcon,
  CalendarIcon,
  CarIcon,
  CarWrenchIcon,
  ClockIcon,
  WhatsAppIcon,
} from '../../components/icon'
import { Progress } from '../../components/progress/progress'
import { Timeline, type TimelineItem, type TimelineStatus } from '../../components/timeline/timeline'
import { cn } from '../../lib/cn'
import {
  Article,
  Box,
  Heading,
  Inline,
  Region,
  Stack,
  Text,
} from '../../primitives'

export type ServiceBayStage =
  | 'checkin'
  | 'diagnostics'
  | 'awaiting-approval'
  | 'in-progress'
  | 'road-test'
  | 'ready-for-pickup'

export interface ServiceBayStageEntry {
  stage: ServiceBayStage
  timestamp?: string
  dateTime?: string
  technician?: string
  notes?: string
}

export interface ServiceBayTrackerProps {
  vehiclePlate: string
  vehicleModel: string
  bayName: string
  currentStage: ServiceBayStage
  technicianName?: string
  estimatedReadyAt?: string
  stageEntries?: readonly ServiceBayStageEntry[]
  onNotifyCustomer?: () => void
  className?: string
}

export type MaintenanceAlertStatus = 'ok' | 'upcoming' | 'overdue'

export interface MaintenanceReminderItem {
  id: string
  serviceName: string
  dueDate?: string
  dueMileageKm?: number
  lastPerformedAt?: string
  status: MaintenanceAlertStatus
  notes?: string
}

export interface MaintenanceReminderProps {
  vehicleLabel: string
  currentMileageKm: number
  reminders: readonly MaintenanceReminderItem[]
  onScheduleMaintenance?: (item: MaintenanceReminderItem) => void
  className?: string
}

export const SERVICE_BAY_STAGE_ORDER: readonly {
  stage: ServiceBayStage
  title: string
  description: string
}[] = [
  {
    stage: 'checkin',
    title: 'Check-in',
    description: 'Veículo recebido na recepção com vistoria fotográfica.',
  },
  {
    stage: 'diagnostics',
    title: 'Diagnóstico',
    description: 'Leitura eletrônica (OBD-II) e inspeção mecânica no elevador.',
  },
  {
    stage: 'awaiting-approval',
    title: 'Aguardando aprovação',
    description: 'Orçamento enviado para aprovação item a item do cliente.',
  },
  {
    stage: 'in-progress',
    title: 'Em execução',
    description: 'Substituição de peças, funilaria ou estética em andamento no box.',
  },
  {
    stage: 'road-test',
    title: 'Teste de rodagem',
    description: 'Validação dinâmica, torque e checagem final de qualidade.',
  },
  {
    stage: 'ready-for-pickup',
    title: 'Pronto para retirada',
    description: 'Veículo higienizado e liberado para entrega ao proprietário.',
  },
]

const MAINTENANCE_STATUS_META: Record<
  MaintenanceAlertStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' }
> = {
  ok: { label: 'Em dia', tone: 'success' },
  upcoming: { label: 'Próxima revisão', tone: 'warning' },
  overdue: { label: 'Atrasada', tone: 'danger' },
}

const MAINTENANCE_FILTERS: readonly { value: 'all' | MaintenanceAlertStatus; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'overdue', label: 'Atrasadas' },
  { value: 'upcoming', label: 'Próximas' },
  { value: 'ok', label: 'Em dia' },
]

function formatMileage(km: number): string {
  return `${new Intl.NumberFormat('pt-BR').format(km)} km`
}

export function ServiceBayTracker({
  vehiclePlate,
  vehicleModel,
  bayName,
  currentStage,
  technicianName,
  estimatedReadyAt,
  stageEntries = [],
  onNotifyCustomer,
  className,
}: ServiceBayTrackerProps) {
  const currentIndex = SERVICE_BAY_STAGE_ORDER.findIndex(
    (entry) => entry.stage === currentStage,
  )
  const safeCurrentIndex = currentIndex === -1 ? 0 : currentIndex
  const completionPercentage = Math.round(
    ((safeCurrentIndex + 1) / SERVICE_BAY_STAGE_ORDER.length) * 100,
  )

  const timelineItems: TimelineItem[] = useMemo(
    () =>
      SERVICE_BAY_STAGE_ORDER.map((stageDef, index) => {
        const entry = stageEntries.find((item) => item.stage === stageDef.stage)
        let status: TimelineStatus = 'upcoming'
        if (index < safeCurrentIndex) {
          status = 'completed'
        } else if (index === safeCurrentIndex) {
          status = currentStage === 'ready-for-pickup' ? 'completed' : 'current'
        }

        return {
          id: stageDef.stage,
          title: stageDef.title,
          description: entry?.notes ?? stageDef.description,
          timestamp: entry?.timestamp,
          dateTime: entry?.dateTime,
          status,
          meta: entry?.technician ? (
            <Text variant="caption" color="muted">
              Responsável: {entry.technician}
            </Text>
          ) : undefined,
        }
      }),
    [currentStage, safeCurrentIndex, stageEntries],
  )

  const currentStageDef = SERVICE_BAY_STAGE_ORDER[safeCurrentIndex]

  return (
    <Region aria-label="Acompanhamento do veículo no box" className={className}>
      <Card variant="elevated" className="p-6">
        <Stack space={5}>
          <Inline align="start" space={3} wrap className="justify-between">
            <Inline align="center" space={2}>
              <Box className="flex size-10 items-center justify-center rounded-am-md bg-am-secondary text-am-secondary-fg">
                <CarWrenchIcon aria-hidden="true" className="size-5" />
              </Box>
              <Stack space={0}>
                <Inline align="center" space={2} wrap>
                  <Heading level={2} className="text-lg">
                    {vehiclePlate} — {vehicleModel}
                  </Heading>
                  <Badge tone="primary">{bayName}</Badge>
                </Inline>
                <Inline space={3} wrap>
                  {technicianName ? (
                    <Text variant="caption" color="muted">
                      Técnico: {technicianName}
                    </Text>
                  ) : null}
                  {estimatedReadyAt ? (
                    <Inline align="center" space={1}>
                      <ClockIcon aria-hidden="true" className="size-3.5 text-am-muted" />
                      <Text variant="caption" color="muted">
                        Previsão de entrega: {estimatedReadyAt}
                      </Text>
                    </Inline>
                  ) : null}
                </Inline>
              </Stack>
            </Inline>

            <Inline align="center" space={2}>
              <Badge tone={currentStage === 'ready-for-pickup' ? 'success' : 'warning'}>
                {currentStageDef.title}
              </Badge>
              {onNotifyCustomer ? (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  startIcon={<WhatsAppIcon aria-hidden="true" className="size-4" />}
                  onClick={onNotifyCustomer}
                >
                  Notificar cliente
                </Button>
              ) : null}
            </Inline>
          </Inline>

          <Progress
            value={completionPercentage}
            label="Progresso do atendimento no box"
            showValue
          />

          <Timeline
            items={timelineItems}
            variant="default"
            ariaLabel="Etapas do serviço no box"
          />
        </Stack>
      </Card>
    </Region>
  )
}

export function MaintenanceReminder({
  vehicleLabel,
  currentMileageKm,
  reminders,
  onScheduleMaintenance,
  className,
}: MaintenanceReminderProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | MaintenanceAlertStatus>('all')

  const filteredReminders = useMemo(
    () =>
      statusFilter === 'all'
        ? reminders
        : reminders.filter((item) => item.status === statusFilter),
    [reminders, statusFilter],
  )

  const overdueCount = reminders.filter((item) => item.status === 'overdue').length
  const upcomingCount = reminders.filter((item) => item.status === 'upcoming').length

  return (
    <Region aria-label="Lembretes de revisões e manutenções" className={className}>
      <Card variant="elevated" className="p-6">
        <Stack space={5}>
          <Inline align="start" space={3} wrap className="justify-between">
            <Inline align="center" space={2}>
              <Box className="flex size-10 items-center justify-center rounded-am-md bg-am-secondary text-am-secondary-fg">
                <BellIcon aria-hidden="true" className="size-5" />
              </Box>
              <Stack space={0}>
                <Heading level={2} className="text-lg">
                  Plano de Revisões & Alertas
                </Heading>
                <Inline align="center" space={2} wrap>
                  <CarIcon aria-hidden="true" className="size-3.5 text-am-muted" />
                  <Text variant="body-small" color="muted">
                    {vehicleLabel} • Odômetro atual: {formatMileage(currentMileageKm)}
                  </Text>
                </Inline>
              </Stack>
            </Inline>

            <Inline space={2} wrap>
              {overdueCount > 0 ? (
                <Badge tone="danger">{overdueCount} atrasada(s)</Badge>
              ) : null}
              {upcomingCount > 0 ? (
                <Badge tone="warning">{upcomingCount} próxima(s)</Badge>
              ) : null}
            </Inline>
          </Inline>

          <Inline
            space={2}
            verticalSpace={2}
            wrap
            role="group"
            aria-label="Filtrar revisões por status"
          >
            {MAINTENANCE_FILTERS.map((filter) => {
              const isSelected = statusFilter === filter.value
              return (
                <Button
                  key={filter.value}
                  type="button"
                  size="sm"
                  variant={isSelected ? 'primary' : 'secondary'}
                  aria-pressed={isSelected}
                  onClick={() => setStatusFilter(filter.value)}
                >
                  {filter.label}
                </Button>
              )
            })}
          </Inline>

          {filteredReminders.length === 0 ? (
            <Box className="rounded-am-md border border-dashed border-am-border p-4">
              <Text variant="body-small" color="muted">
                Nenhuma revisão encontrada para o filtro selecionado.
              </Text>
            </Box>
          ) : (
            <Stack space={3}>
              {filteredReminders.map((item) => {
                const statusMeta = MAINTENANCE_STATUS_META[item.status]
                const remainingKm =
                  item.dueMileageKm !== undefined
                    ? item.dueMileageKm - currentMileageKm
                    : undefined

                return (
                  <Article
                    key={item.id}
                    className={cn(
                      'rounded-am-md border p-4',
                      item.status === 'overdue'
                        ? 'border-am-danger/40 bg-am-danger-surface/20'
                        : 'border-am-border bg-am-surface',
                    )}
                  >
                    <Inline align="center" space={3} wrap className="justify-between">
                      <Stack space={1} className="min-w-0 flex-1">
                        <Inline align="center" space={2} wrap>
                          <Text variant="body-small" className="font-semibold">
                            {item.serviceName}
                          </Text>
                          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                        </Inline>

                        <Inline space={3} wrap>
                          {item.dueDate ? (
                            <Inline align="center" space={1}>
                              <CalendarIcon
                                aria-hidden="true"
                                className="size-3.5 text-am-muted"
                              />
                              <Text variant="caption" color="muted">
                                Prevista: {item.dueDate}
                              </Text>
                            </Inline>
                          ) : null}
                          {item.dueMileageKm !== undefined ? (
                            <Text variant="caption" color="muted">
                              Meta: {formatMileage(item.dueMileageKm)}
                              {remainingKm !== undefined
                                ? remainingKm < 0
                                  ? ` (${formatMileage(Math.abs(remainingKm))} excedidos)`
                                  : ` (faltam ${formatMileage(remainingKm)})`
                                : ''}
                            </Text>
                          ) : null}
                          {item.lastPerformedAt ? (
                            <Text variant="caption" color="muted">
                              Última realização: {item.lastPerformedAt}
                            </Text>
                          ) : null}
                        </Inline>

                        {item.notes ? (
                          <Text variant="caption" color="muted">
                            {item.notes}
                          </Text>
                        ) : null}
                      </Stack>

                      {onScheduleMaintenance ? (
                        <Button
                          type="button"
                          size="sm"
                          variant={item.status === 'overdue' ? 'primary' : 'secondary'}
                          onClick={() => onScheduleMaintenance(item)}
                        >
                          Agendar revisão
                        </Button>
                      ) : null}
                    </Inline>
                  </Article>
                )
              })}
            </Stack>
          )}
        </Stack>
      </Card>
    </Region>
  )
}
