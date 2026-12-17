import { Clock, FileSignature, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card, CardContent, CardHeader } from '../../components/card/card'
import { Chart, type ChartDatum } from '../../components/chart/chart'
import { CopyButton } from '../../components/copy-button/copy-button'
import { DataTable, type DataTableColumn } from '../../components/data-table/data-table'
import { Input } from '../../components/input/input'
import { OtpInput } from '../../components/otp-input/otp-input'
import { Select } from '../../components/select/select'
import { Stepper } from '../../components/stepper/stepper'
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
import { DiffViewer } from '../ai/diff-viewer'
import { ActivityFeed, type ActivityFeedItem } from '../data/activity-feed'
import { MetricStrip } from '../data/metric-strip'
import {
  contractStageMeta,
  feeModelMeta,
  formatLegalCurrency,
  type ContractLifecycleStage,
  type FeeModel,
} from '../../domains/legal/legal.domain'

export interface ContractSignatory {
  id: string
  order: number
  name: string
  role: string
  status: 'Assinado' | 'Pendente' | 'Recusado'
  signedAt?: string
}

export interface ContractAuditEntry {
  id: string
  actor: string
  action: string
  ipAddress: string
  timestamp: string
}

export interface ContractLifecyclePanelProps {
  contractTitle: string
  stage: ContractLifecycleStage
  documentHash: string
  signatories: readonly ContractSignatory[]
  auditTrail: readonly ContractAuditEntry[]
  /** Callback fired when the 6-digit OTP signature code is confirmed. */
  onSignConfirm?: (otpCode: string) => void
  className?: string
}

const CONTRACT_STEPS = [
  { id: 'draft', title: 'Rascunho' },
  { id: 'review', title: 'Em revisão' },
  { id: 'awaiting', title: 'Aguardando assinaturas' },
  { id: 'signed', title: 'Assinado' },
  { id: 'active', title: 'Vigente / Encerrado' },
]

/**
 * Contract lifecycle management panel with Stepper state machine, ordered signatory list,
 * SHA-256 hash CopyButton, IP-stamped ActivityFeed audit trail, and OtpInput electronic signing.
 */
export function ContractLifecyclePanel({
  contractTitle,
  stage,
  documentHash,
  signatories,
  auditTrail,
  onSignConfirm,
  className,
}: ContractLifecyclePanelProps) {
  const [otp, setOtp] = useState('')
  const [signedByCurrent, setSignedByCurrent] = useState(false)

  const stageInfo = contractStageMeta[stage]

  const feedItems: ActivityFeedItem[] = auditTrail.map((entry) => ({
    id: entry.id,
    actor: entry.actor,
    action: `${entry.action} (IP ${entry.ipAddress})`,
    time: entry.timestamp,
  }))

  const handleConfirmSignature = () => {
    if (otp.length < 6) return
    setSignedByCurrent(true)
    onSignConfirm?.(otp)
  }

  return (
    <Article aria-label={`Contrato ${contractTitle}`} className={cn('w-full', className)}>
      <Stack space={5}>
        <Card variant="outlined">
          <CardHeader>
            <Box className="flex flex-wrap items-center justify-between gap-3">
              <Inline space={2}>
                <FileSignature className="size-5 text-am-primary" aria-hidden="true" />
                <Heading level={2} className="text-lg font-semibold">
                  {contractTitle}
                </Heading>
              </Inline>
              <Badge tone={stageInfo.tone}>{stageInfo.label}</Badge>
            </Box>
          </CardHeader>
          <CardContent>
            <Stack space={5}>
              <Stepper
                steps={CONTRACT_STEPS}
                currentStep={stageInfo.stepIndex}
                ariaLabel="Ciclo de vida contratual"
              />

              <Box className="flex flex-wrap items-center justify-between gap-3 rounded-am-md border border-am-border bg-am-surface-muted p-3">
                <Inline space={2}>
                  <ShieldCheck className="size-4 text-am-success" aria-hidden="true" />
                  <Text variant="caption" className="font-mono text-am-muted">
                    SHA-256: {documentHash}
                  </Text>
                </Inline>
                <CopyButton
                  value={documentHash}
                  label="Copiar hash"
                  copiedLabel="Hash copiado"
                />
              </Box>

              <Grid columns={2} space={4}>
                <Card variant="outlined">
                  <CardHeader>
                    <Heading level={3} className="text-sm font-semibold">
                      Signatários
                    </Heading>
                  </CardHeader>
                  <CardContent>
                    <List className="space-y-3">
                      {signatories.map((signatory) => (
                        <ListItem
                          key={signatory.id}
                          className="flex items-center justify-between gap-2 border-b border-am-border/60 pb-2 last:border-b-0 last:pb-0"
                        >
                          <Stack space={1}>
                            <Text variant="body-small" className="font-semibold">
                              {signatory.order}. {signatory.name}
                            </Text>
                            <Text variant="caption" className="text-am-muted">
                              {signatory.role}
                              {signatory.signedAt ? ` • ${signatory.signedAt}` : ''}
                            </Text>
                          </Stack>
                          <Badge
                            tone={
                              signatory.status === 'Assinado'
                                ? 'success'
                                : signatory.status === 'Recusado'
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {signatory.status}
                          </Badge>
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>

                <Card variant="outlined">
                  <CardHeader>
                    <Heading level={3} className="text-sm font-semibold">
                      Assinatura Eletrônica (OTP)
                    </Heading>
                  </CardHeader>
                  <CardContent>
                    <Stack space={3}>
                      {signedByCurrent ? (
                        <Alert tone="success" title="Assinatura eletrônica registrada">
                          <Text variant="body-small">
                            Código validado e evento gravado na trilha de auditoria.
                          </Text>
                        </Alert>
                      ) : (
                        <>
                          <OtpInput
                            label="Código de verificação (6 dígitos)"
                            length={6}
                            value={otp}
                            onChange={setOtp}
                            hint="Informe o token enviado para o e-mail ou aplicativo autenticador."
                          />
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={otp.length < 6}
                            onClick={handleConfirmSignature}
                          >
                            Confirmar assinatura
                          </Button>
                        </>
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>

              <Stack space={2}>
                <Heading level={3} className="text-sm font-semibold">
                  Trilha de Auditoria
                </Heading>
                <ActivityFeed
                  items={feedItems}
                  label="Trilha de auditoria do contrato"
                />
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Article>
  )
}

export interface ClauseDiffItem {
  id: string
  clauseTitle: string
  before: string
  after: string
  status?: 'pending' | 'accepted' | 'rejected'
}

export interface ClauseDiffViewerProps {
  clauses: readonly ClauseDiffItem[]
  onDecision?: (clauseId: string, decision: 'accepted' | 'rejected') => void
  className?: string
}

/**
 * Contract clause version comparator and redline reviewer reusing `DiffViewer`
 * from `src/sections/ai/`.
 */
export function ClauseDiffViewer({
  clauses,
  onDecision,
  className,
}: ClauseDiffViewerProps) {
  const [statuses, setStatuses] = useState<Record<string, 'pending' | 'accepted' | 'rejected'>>(
    () =>
      Object.fromEntries(
        clauses.map((clause) => [clause.id, clause.status ?? 'pending']),
      ),
  )

  const handleDecision = (clauseId: string, decision: 'accepted' | 'rejected') => {
    setStatuses((prev) => ({ ...prev, [clauseId]: decision }))
    onDecision?.(clauseId, decision)
  }

  return (
    <Region aria-label="Comparador de versões de cláusulas" className={cn('w-full', className)}>
      <Stack space={4}>
        <Heading level={3} className="text-base font-semibold">
          Redlines e Revisão de Cláusulas
        </Heading>
        {clauses.map((clause) => (
          <DiffViewer
            key={clause.id}
            title={clause.clauseTitle}
            before={clause.before}
            after={clause.after}
            beforeLabel="Versão anterior"
            afterLabel="Nova redação proposta"
            status={statuses[clause.id] ?? 'pending'}
            onAccept={() => handleDecision(clause.id, 'accepted')}
            onReject={() => handleDecision(clause.id, 'rejected')}
          />
        ))}
      </Stack>
    </Region>
  )
}

export interface FeeInstallment {
  id: string
  description: string
  dueDate: string
  amount: number
  status: 'Pago' | 'Em aberto' | 'Atrasado'
}

export interface TimesheetEntry {
  id: string
  caseCnj: string
  lawyer: string
  hours: number
  activity: string
}

export interface FeeAndTimeBillingPanelProps {
  feeModel: FeeModel
  onFeeModelChange?: (model: FeeModel) => void
  installments: readonly FeeInstallment[]
  timesheetEntries?: readonly TimesheetEntry[]
  escrowBalance: number
  courtCostsTotal: number
  chartData: ChartDatum[]
  onLogHours?: (entry: Omit<TimesheetEntry, 'id'>) => void
  className?: string
}

/**
 * Legal fee contracts, billable hours timesheet, installment schedule DataTable,
 * and escrow/court-fee accounting with MetricStrip and Chart.
 */
export function FeeAndTimeBillingPanel({
  feeModel,
  onFeeModelChange,
  installments,
  timesheetEntries = [],
  escrowBalance,
  courtCostsTotal,
  chartData,
  onLogHours,
  className,
}: FeeAndTimeBillingPanelProps) {
  const [selectedModel, setSelectedModel] = useState<FeeModel>(feeModel)
  const [hoursInput, setHoursInput] = useState('1.5')
  const [activityInput, setActivityInput] = useState('')
  const [entries, setEntries] = useState<TimesheetEntry[]>(() => [...timesheetEntries])

  const totalBilled = installments
    .filter((item) => item.status === 'Pago')
    .reduce((sum, item) => sum + item.amount, 0)

  const totalHours = entries.reduce((sum, item) => sum + item.hours, 0)

  const installmentColumns: DataTableColumn<FeeInstallment>[] = [
    { key: 'description', header: 'Parcela / Descrição', sortable: true },
    { key: 'dueDate', header: 'Vencimento', sortable: true },
    {
      key: 'amount',
      header: 'Valor',
      numeric: true,
      sortable: true,
      cell: (row) => formatLegalCurrency(row.amount),
    },
    {
      key: 'status',
      header: 'Situação',
      cell: (row) => (
        <Badge
          tone={
            row.status === 'Pago'
              ? 'success'
              : row.status === 'Atrasado'
                ? 'danger'
                : 'warning'
          }
        >
          {row.status}
        </Badge>
      ),
    },
  ]

  const handleAddHours = () => {
    const parsedHours = Number.parseFloat(hoursInput)
    if (Number.isNaN(parsedHours) || parsedHours <= 0 || !activityInput.trim()) return
    const nextEntry: TimesheetEntry = {
      id: `ts-${entries.length + 1}`,
      caseCnj: '1023456-78.2025.8.26.0100',
      lawyer: 'Dra. Camila Duarte',
      hours: parsedHours,
      activity: activityInput.trim(),
    }
    setEntries((prev) => [nextEntry, ...prev])
    onLogHours?.({
      caseCnj: nextEntry.caseCnj,
      lawyer: nextEntry.lawyer,
      hours: nextEntry.hours,
      activity: nextEntry.activity,
    })
    setActivityInput('')
  }

  return (
    <Region aria-label="Honorários, timesheet e prestação de contas" className={cn('w-full', className)}>
      <Stack space={5}>
        <MetricStrip
          label="Indicadores financeiros do escritório"
          columns={4}
          items={[
            { id: 'billed', label: 'Honorários recebidos', value: formatLegalCurrency(totalBilled) },
            { id: 'hours', label: 'Horas apontadas', value: `${totalHours.toFixed(1)}h` },
            { id: 'escrow', label: 'Alvarás / Depósitos', value: formatLegalCurrency(escrowBalance) },
            { id: 'costs', label: 'Custas processuais', value: formatLegalCurrency(courtCostsTotal) },
          ]}
        />

        <Grid columns={2} space={4}>
          <Card variant="outlined">
            <CardHeader>
              <Inline space={2}>
                <Clock className="size-4 text-am-primary" aria-hidden="true" />
                <Heading level={3} className="text-sm font-semibold">
                  Modelo de Honorários & Timesheet
                </Heading>
              </Inline>
            </CardHeader>
            <CardContent>
              <Stack space={4}>
                <Select
                  label="Modalidade contratual"
                  value={selectedModel}
                  onValueChange={(value) => {
                    const next = (value as FeeModel) ?? 'Fixo'
                    setSelectedModel(next)
                    onFeeModelChange?.(next)
                  }}
                  options={[
                    { value: 'Fixo', label: 'Fixo' },
                    { value: 'Êxito / Ad exitum', label: 'Êxito / Ad exitum' },
                    { value: 'Recorrente / Partido', label: 'Recorrente / Partido' },
                    { value: 'Por hora', label: 'Por hora' },
                  ]}
                  hint={feeModelMeta[selectedModel].description}
                />

                <Grid columns={2} space={3}>
                  <Input
                    label="Horas trabalhadas"
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={hoursInput}
                    onChange={(event) => setHoursInput(event.target.value)}
                  />
                  <Input
                    label="Atividade realizada"
                    placeholder="Ex.: Elaboração de contestação"
                    value={activityInput}
                    onChange={(event) => setActivityInput(event.target.value)}
                  />
                </Grid>
                <Button variant="secondary" size="sm" onClick={handleAddHours}>
                  Registrar horas
                </Button>

                {entries.length > 0 ? (
                  <List className="space-y-2">
                    {entries.slice(0, 3).map((entry) => (
                      <ListItem
                        key={entry.id}
                        className="flex items-center justify-between text-xs text-am-muted"
                      >
                        <Span className="truncate">{entry.activity}</Span>
                        <Badge tone="neutral">
                          {entry.hours}h
                        </Badge>
                      </ListItem>
                    ))}
                  </List>
                ) : null}
              </Stack>
            </CardContent>
          </Card>

          <Card variant="outlined">
            <CardHeader>
              <Heading level={3} className="text-sm font-semibold">
                Prestação de Contas (Alvarás vs. Custas)
              </Heading>
            </CardHeader>
            <CardContent>
              <Chart
                type="bar"
                data={chartData}
                height={220}
                formatValue={(value) => formatLegalCurrency(value)}
              />
            </CardContent>
          </Card>
        </Grid>

        <DataTable
          data={[...installments]}
          columns={installmentColumns}
          caption="Parcelas de honorários"
          regionLabel="Tabela de parcelas de honorários"
          pageSize={5}
        />
      </Stack>
    </Region>
  )
}
