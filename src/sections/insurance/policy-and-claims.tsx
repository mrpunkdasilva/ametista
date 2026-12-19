import { useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Chart, type ChartDatum } from '../../components/chart/chart'
import { EmptyState } from '../../components/empty-state/empty-state'
import { FileUpload, type UploadedFileItem } from '../../components/file-upload/file-upload'
import {
  BarChartIcon,
  BoletoIcon,
  CalendarIcon,
  CreditCardIcon,
  DollarSignIcon,
  DownloadIcon,
  FileCheckIcon,
  FileSignatureIcon,
  Icon,
  PercentIcon,
  RefreshCwIcon,
  SendIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
} from '../../components/icon'
import { Progress } from '../../components/progress/progress'
import { Select, type SelectOption } from '../../components/select/select'
import { Textarea } from '../../components/textarea/textarea'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import { cn } from '../../lib/cn'
import { Article, Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'
import { MetricStrip } from '../data/metric-strip'
import type { InsuranceCategory } from './multi-insurer-quote'

export type PolicyStatus = 'active' | 'pending-renewal' | 'grace-period' | 'cancelled'

export type EndorsementType =
  | 'vehicle-swap'
  | 'driver-update'
  | 'address-change'
  | 'coverage-increase'
  | 'beneficiary-update'

export type ClaimStatus = 'opened' | 'docs-review' | 'inspection' | 'approved' | 'paid' | 'denied'

export interface InsurancePolicyItem {
  id: string
  policyNumber: string
  insurerName: string
  planName: string
  category: InsuranceCategory
  insuredAsset: string
  status: PolicyStatus
  validFrom: string
  validUntil: string
  monthlyInstallment: number
  nextDueDate?: string
}

export interface EndorsementSubmission {
  policyId: string
  policyNumber: string
  type: EndorsementType
  notes: string
}

export interface PolicyAndEndorsementPanelProps {
  policies: readonly InsurancePolicyItem[]
  title?: string
  subtitle?: string
  onDownloadCard?: (policy: InsurancePolicyItem) => void
  onDownloadSlip?: (policy: InsurancePolicyItem) => void
  onRequestRenewal?: (policy: InsurancePolicyItem) => void
  onSubmitEndorsement?: (submission: EndorsementSubmission) => void
  className?: string
}

export interface ClaimTrackerProps {
  claimNumber: string
  policyNumber: string
  insurerName: string
  incidentType: string
  incidentDate: string
  status: ClaimStatus
  estimatedPayout?: number
  steps: readonly TimelineItem[]
  documents?: UploadedFileItem[]
  onDocumentsChange?: (files: UploadedFileItem[]) => void
  onSubmitDocuments?: (files: UploadedFileItem[]) => void
  className?: string
}

export interface PortfolioCategoryShare {
  category: InsuranceCategory
  label: string
  premiumTotal: number
  sharePercent: number
}

export interface BrokerCommissionDashboardProps {
  brokerName: string
  susepCode?: string
  totalWrittenPremium: number
  pendingCommissions: number
  activePoliciesCount: number
  renewalRatePercent: number
  commissionTrendLabel?: string
  monthlyCommissions: ChartDatum[]
  portfolioByCategory?: readonly PortfolioCategoryShare[]
  className?: string
}

const policyStatusConfig: Record<
  PolicyStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' }
> = {
  active: { label: 'Vigente', tone: 'success' },
  'pending-renewal': { label: 'Renovação pendente', tone: 'warning' },
  'grace-period': { label: 'Em carência / atraso', tone: 'danger' },
  cancelled: { label: 'Cancelada', tone: 'neutral' },
}

const claimStatusConfig: Record<
  ClaimStatus,
  { label: string; tone: 'primary' | 'warning' | 'success' | 'danger' | 'neutral' }
> = {
  opened: { label: 'Sinistro aberto', tone: 'primary' },
  'docs-review': { label: 'Em análise documental', tone: 'warning' },
  inspection: { label: 'Vistoria agendada', tone: 'warning' },
  approved: { label: 'Indenização aprovada', tone: 'success' },
  paid: { label: 'Indenização paga', tone: 'success' },
  denied: { label: 'Negado', tone: 'danger' },
}

const endorsementOptions: SelectOption[] = [
  { value: 'vehicle-swap', label: 'Substituição de veículo / bem' },
  { value: 'driver-update', label: 'Inclusão ou alteração de condutor' },
  { value: 'address-change', label: 'Alteração de endereço de pernoite / risco' },
  { value: 'coverage-increase', label: 'Ampliação de cobertura' },
  { value: 'beneficiary-update', label: 'Atualização de beneficiários' },
]

function formatBrl(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/**
 * Policy management panel with digital ID card/slip downloads, renewal triggers,
 * and inline endorsement requests.
 */
export function PolicyAndEndorsementPanel({
  policies,
  title = 'Apólices Vigentes & Endossos',
  subtitle = 'Gerencie renovações, solicite endossos e baixe carteirinhas ou boletos.',
  onDownloadCard,
  onDownloadSlip,
  onRequestRenewal,
  onSubmitEndorsement,
  className,
}: PolicyAndEndorsementPanelProps) {
  const [endorsementPolicyId, setEndorsementPolicyId] = useState<string | null>(null)
  const [endorsementType, setEndorsementType] = useState<EndorsementType>('vehicle-swap')
  const [endorsementNotes, setEndorsementNotes] = useState('')
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null)

  const handleOpenEndorsement = (policyId: string) => {
    setSubmittedNotice(null)
    setEndorsementPolicyId((current) => (current === policyId ? null : policyId))
  }

  const handleSendEndorsement = (policy: InsurancePolicyItem) => {
    if (!endorsementNotes.trim()) return
    onSubmitEndorsement?.({
      policyId: policy.id,
      policyNumber: policy.policyNumber,
      type: endorsementType,
      notes: endorsementNotes.trim(),
    })
    setSubmittedNotice(
      `Solicitação de endosso registrada para a apólice ${policy.policyNumber}.`,
    )
    setEndorsementNotes('')
    setEndorsementPolicyId(null)
  }

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={5}>
        <Stack space={1}>
          <Heading level={2} variant="title-2">
            {title}
          </Heading>
          <Text variant="body-small" color="muted">
            {subtitle}
          </Text>
        </Stack>

        {submittedNotice ? (
          <Alert title="Endosso enviado" tone="success">
            {submittedNotice}
          </Alert>
        ) : null}

        {policies.length === 0 ? (
          <EmptyState
            title="Nenhuma apólice ativa encontrada"
            description="As apólices emitidas aparecerão aqui para gestão de boletos, carteirinhas e endossos."
          />
        ) : (
          <Stack space={4}>
            {policies.map((policy) => {
              const statusMeta = policyStatusConfig[policy.status]
              const isEndorsing = endorsementPolicyId === policy.id

              return (
                <Article
                  key={policy.id}
                  background="surface"
                  radius="lg"
                  border
                  padding={5}
                  className="shadow-am-sm"
                >
                  <Stack space={4}>
                    <Inline space={3} align="center" wrap className="justify-between">
                      <Stack space={0.5}>
                        <Inline space={2} align="center" wrap>
                          <Text variant="caption" color="muted" className="font-mono">
                            Apólice {policy.policyNumber}
                          </Text>
                          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                        </Inline>
                        <Heading level={3} variant="title-3">
                          {policy.planName} — {policy.insurerName}
                        </Heading>
                        <Text variant="body-small" color="muted">
                          Bem / Segurado: {policy.insuredAsset}
                        </Text>
                      </Stack>

                      <Box className="rounded-am-md bg-am-surface-muted px-3.5 py-2 text-right">
                        <Text variant="caption" color="muted">
                          Parcela mensal
                        </Text>
                        <Text variant="body" className="font-bold text-am-primary">
                          {formatBrl(policy.monthlyInstallment)}
                        </Text>
                      </Box>
                    </Inline>

                    <Grid columns={{ mobile: 1, tablet: 3 }} space={3}>
                      <Inline space={2} align="center" className="text-xs text-am-muted">
                        <Icon icon={CalendarIcon} size="xs" tone="muted" />
                        <Span>
                          Vigência: {policy.validFrom} até {policy.validUntil}
                        </Span>
                      </Inline>
                      {policy.nextDueDate ? (
                        <Inline space={2} align="center" className="text-xs text-am-muted">
                          <Icon icon={CreditCardIcon} size="xs" tone="muted" />
                          <Span>Próximo vencimento: {policy.nextDueDate}</Span>
                        </Inline>
                      ) : null}
                      <Inline space={2} align="center" className="text-xs text-am-muted">
                        <Icon icon={ShieldCheckIcon} size="xs" tone="primary" />
                        <Span>Cobertura ativa conforme condições gerais</Span>
                      </Inline>
                    </Grid>

                    <Inline space={2} wrap>
                      <Button
                        size="sm"
                        variant="secondary"
                        startIcon={<Icon icon={DownloadIcon} size="sm" />}
                        onClick={() => onDownloadCard?.(policy)}
                      >
                        Baixar carteirinha
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        startIcon={<Icon icon={BoletoIcon} size="sm" />}
                        onClick={() => onDownloadSlip?.(policy)}
                      >
                        Baixar boleto
                      </Button>
                      <Button
                        size="sm"
                        variant={isEndorsing ? 'primary' : 'secondary'}
                        aria-expanded={isEndorsing}
                        startIcon={<Icon icon={FileSignatureIcon} size="sm" />}
                        onClick={() => handleOpenEndorsement(policy.id)}
                      >
                        Solicitar endosso
                      </Button>
                      {policy.status === 'pending-renewal' ? (
                        <Button
                          size="sm"
                          variant="primary"
                          startIcon={<Icon icon={RefreshCwIcon} size="sm" />}
                          onClick={() => onRequestRenewal?.(policy)}
                        >
                          Renovar apólice
                        </Button>
                      ) : null}
                    </Inline>

                    {isEndorsing ? (
                      <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-4">
                        <Stack space={3}>
                          <Text variant="body-small" className="font-semibold">
                            Novo pedido de endosso — Apólice {policy.policyNumber}
                          </Text>
                          <Select
                            label="Tipo de endosso"
                            options={endorsementOptions}
                            value={endorsementType}
                            onValueChange={(value) => {
                              if (value) setEndorsementType(value as EndorsementType)
                            }}
                          />
                          <Textarea
                            label="Detalhes da alteração"
                            placeholder="Descreva os dados atualizados (ex.: placa do novo veículo, CEP de pernoite ou CPF do condutor)."
                            value={endorsementNotes}
                            onChange={(e) => setEndorsementNotes(e.target.value)}
                            rows={3}
                          />
                          <Inline space={2} className="justify-end">
                            <Button
                              size="sm"
                              variant="tertiary"
                              onClick={() => setEndorsementPolicyId(null)}
                            >
                              Cancelar
                            </Button>
                            <Button
                              size="sm"
                              variant="primary"
                              disabled={!endorsementNotes.trim()}
                              onClick={() => handleSendEndorsement(policy)}
                            >
                              Enviar solicitação de endosso
                            </Button>
                          </Inline>
                        </Stack>
                      </Box>
                    ) : null}
                  </Stack>
                </Article>
              )
            })}
          </Stack>
        )}
      </Stack>
    </Region>
  )
}

/**
 * Claim tracking section combining a status Timeline and FileUpload
 * for police reports (BO), incident photos, and repair estimates.
 */
export function ClaimTracker({
  claimNumber,
  policyNumber,
  insurerName,
  incidentType,
  incidentDate,
  status,
  estimatedPayout,
  steps,
  documents,
  onDocumentsChange,
  onSubmitDocuments,
  className,
}: ClaimTrackerProps) {
  const [internalFiles, setInternalFiles] = useState<UploadedFileItem[]>(documents ?? [])
  const [uploadNotice, setUploadNotice] = useState<string | null>(null)

  const activeFiles = documents !== undefined ? documents : internalFiles
  const statusMeta = claimStatusConfig[status]

  const handleFilesChange = (nextFiles: UploadedFileItem[]) => {
    setUploadNotice(null)
    if (documents === undefined) {
      setInternalFiles(nextFiles)
    }
    onDocumentsChange?.(nextFiles)
  }

  const handleSendDocuments = () => {
    if (activeFiles.length === 0) return
    onSubmitDocuments?.(activeFiles)
    setUploadNotice(
      `${activeFiles.length} documento(s) anexado(s) ao protocolo ${claimNumber} para análise da ${insurerName}.`,
    )
  }

  return (
    <Region aria-label={`Acompanhamento de sinistro ${claimNumber}`} className={cn('w-full', className)}>
      <Article background="surface" radius="lg" border padding={5} className="shadow-am-sm">
        <Stack space={5}>
          <Inline space={3} align="center" wrap className="justify-between">
            <Stack space={1}>
              <Inline space={2} align="center" wrap>
                <Icon icon={ShieldAlertIcon} size="md" tone="primary" />
                <Heading level={2} variant="title-2">
                  Sinistro #{claimNumber}
                </Heading>
                <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
              </Inline>
              <Text variant="body-small" color="muted">
                {incidentType} • Apólice {policyNumber} ({insurerName})
              </Text>
            </Stack>

            <Stack space={0.5} className="text-right">
              <Inline space={1.5} align="center" className="justify-end text-xs text-am-muted">
                <Icon icon={CalendarIcon} size="xs" tone="muted" />
                <Span>Ocorrência: {incidentDate}</Span>
              </Inline>
              {estimatedPayout !== undefined ? (
                <Text variant="body-small" className="font-semibold text-am-primary">
                  Indenização estimada: {formatBrl(estimatedPayout)}
                </Text>
              ) : null}
            </Stack>
          </Inline>

          <Grid columns={{ mobile: 1, desktop: 2 }} space={6}>
            <Stack space={3}>
              <Inline space={2} align="center">
                <Icon icon={FileCheckIcon} size="sm" tone="primary" />
                <Heading level={3} variant="body-small" className="font-semibold">
                  Linha do tempo do atendimento
                </Heading>
              </Inline>
              <Timeline
                items={steps}
                ariaLabel={`Etapas do sinistro ${claimNumber}`}
              />
            </Stack>

            <Stack space={4}>
              <FileUpload
                label="Documentos do sinistro (BO, fotos e orçamentos)"
                hint="Aceita PDF, JPG ou PNG de até 10 MB por arquivo."
                accept="image/*,.pdf"
                multiple
                maxSizeBytes={10 * 1024 * 1024}
                files={activeFiles}
                onFilesChange={handleFilesChange}
                dropzoneTitle="Arraste o Boletim de Ocorrência ou fotos aqui"
                dropzoneDescription="Envie BO, CNH, CRLV, laudo médico ou fotos da avaria."
                browseLabel="Selecionar documentos"
              />

              {uploadNotice ? (
                <Alert title="Documentos enviados" tone="success">
                  {uploadNotice}
                </Alert>
              ) : null}

              <Inline className="justify-end">
                <Button
                  size="sm"
                  variant="primary"
                  disabled={activeFiles.length === 0}
                  startIcon={<Icon icon={SendIcon} size="sm" />}
                  onClick={handleSendDocuments}
                >
                  Enviar documentos do sinistro
                </Button>
              </Inline>
            </Stack>
          </Grid>
        </Stack>
      </Article>
    </Region>
  )
}

/**
 * Broker commission and portfolio analytics dashboard combining
 * MetricStrip KPIs, a monthly commission Chart, and category distribution.
 */
export function BrokerCommissionDashboard({
  brokerName,
  susepCode,
  totalWrittenPremium,
  pendingCommissions,
  activePoliciesCount,
  renewalRatePercent,
  commissionTrendLabel = '+14,2% vs mês anterior',
  monthlyCommissions,
  portfolioByCategory,
  className,
}: BrokerCommissionDashboardProps) {
  return (
    <Region aria-label={`Painel do corretor ${brokerName}`} className={cn('w-full', className)}>
      <Stack space={5}>
        <Inline space={3} align="center" wrap className="justify-between">
          <Stack space={0.5}>
            <Heading level={2} variant="title-2">
              Carteira & Comissões — {brokerName}
            </Heading>
            <Text variant="body-small" color="muted">
              Acompanhamento de prêmios emitidos, repasses de seguradoras e renovações.
            </Text>
          </Stack>
          {susepCode ? <Badge tone="primary">SUSEP {susepCode}</Badge> : null}
        </Inline>

        <MetricStrip
          label="Indicadores da corretora"
          items={[
            {
              id: 'written-premium',
              label: 'Prêmio emitido (mês)',
              value: formatBrl(totalWrittenPremium),
              change: commissionTrendLabel,
              trend: 'up',
              icon: <Icon icon={DollarSignIcon} size="md" tone="primary" />,
            },
            {
              id: 'pending-commissions',
              label: 'Comissões a receber',
              value: formatBrl(pendingCommissions),
              description: 'Repasse previsto até dia 15',
              trend: 'up',
              icon: <Icon icon={TrendingUpIcon} size="md" tone="primary" />,
            },
            {
              id: 'active-policies',
              label: 'Apólices & cotas ativas',
              value: activePoliciesCount,
              description: 'Seguros e consórcios vigentes',
              trend: 'neutral',
              icon: <Icon icon={ShieldCheckIcon} size="md" tone="primary" />,
            },
            {
              id: 'renewal-rate',
              label: 'Taxa de renovação',
              value: `${renewalRatePercent}%`,
              change: 'Meta: 85%',
              trend: renewalRatePercent >= 85 ? 'up' : 'neutral',
              icon: <Icon icon={PercentIcon} size="md" tone="primary" />,
            },
          ]}
        />

        <Grid columns={{ mobile: 1, desktop: portfolioByCategory?.length ? 2 : 1 }} space={5}>
          <Article background="surface" radius="lg" border padding={5} className="shadow-am-sm">
            <Stack space={3}>
              <Inline space={2} align="center">
                <Icon icon={BarChartIcon} size="sm" tone="primary" />
                <Heading level={3} variant="title-3">
                  Comissões mensais (BRL)
                </Heading>
              </Inline>
              <Chart
                type="bar"
                data={monthlyCommissions}
                height={240}
                formatValue={formatBrl}
                showLegend={false}
              />
            </Stack>
          </Article>

          {portfolioByCategory && portfolioByCategory.length > 0 ? (
            <Article background="surface" radius="lg" border padding={5} className="shadow-am-sm">
              <Stack space={4}>
                <Heading level={3} variant="title-3">
                  Distribuição da carteira por ramo
                </Heading>
                <Stack space={3}>
                  {portfolioByCategory.map((item) => (
                    <Stack key={item.category} space={1}>
                      <Inline space={2} align="center" className="justify-between text-xs">
                        <Span className="font-medium text-am-foreground">{item.label}</Span>
                        <Span className="text-am-muted">
                          {formatBrl(item.premiumTotal)} ({item.sharePercent}%)
                        </Span>
                      </Inline>
                      <Progress
                        value={item.sharePercent}
                        label={`${item.label} (${item.sharePercent}%)`}
                      />
                    </Stack>
                  ))}
                </Stack>
              </Stack>
            </Article>
          ) : null}
        </Grid>
      </Stack>
    </Region>
  )
}
