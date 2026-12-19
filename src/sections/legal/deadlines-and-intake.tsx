import { CalendarClock, CheckCircle2, Download, FileCheck2, MapPin, Video } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card, CardContent, CardHeader } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { DatePicker } from '../../components/date-picker/date-picker'
import { FileUpload, type UploadedFileItem } from '../../components/file-upload/file-upload'
import { Input } from '../../components/input/input'
import { MaskedInput } from '../../components/masked-input/masked-input'
import { Select } from '../../components/select/select'
import { Stepper } from '../../components/stepper/stepper'
import { Switch } from '../../components/switch/switch'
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
  Span,
  Stack,
  Text,
} from '../../primitives'
import { MetricStrip } from '../data/metric-strip'
import {
  buildLegalCalendarIcs,
  calculateLegalDeadline,
  type DeadlineRule,
  type LegalArea,
} from '../../domains/legal/legal.domain'

export interface DeadlineCalculatorProps {
  /** Initial ISO publication date (YYYY-MM-DD). */
  defaultPublicationDate?: string
  /** Initial deadline length in days. */
  defaultDays?: number
  /** Initial counting rule. */
  defaultRule?: DeadlineRule
  /** Optional list of local/national holiday ISO dates. */
  holidays?: readonly string[]
  /** Callback fired when calculation parameters change. */
  onCalculate?: (result: { startDate: string; fatalDate: string; daysRemaining: number }) => void
  className?: string
}

/**
 * CPC/CLT procedural deadline calculator with business-day vs. calendar-day rules,
 * judicial recess toggle (Art. 220 CPC), and fatal deadline countdown.
 */
export function DeadlineCalculator({
  defaultPublicationDate = '2026-05-04',
  defaultDays = 15,
  defaultRule = 'cpc-business-days',
  holidays = [],
  onCalculate,
  className,
}: DeadlineCalculatorProps) {
  const [publicationDate, setPublicationDate] = useState<string | undefined>(defaultPublicationDate)
  const [days, setDays] = useState(String(defaultDays))
  const [rule, setRule] = useState<DeadlineRule>(defaultRule)
  const [skipRecess, setSkipRecess] = useState(true)

  const parsedDays = Math.max(1, Number.parseInt(days, 10) || 0)

  const result = useMemo(() => {
    const computed = calculateLegalDeadline({
      publicationDate: publicationDate ?? defaultPublicationDate,
      days: parsedDays,
      rule,
      holidays,
      skipJudicialRecess: skipRecess,
    })
    onCalculate?.(computed)
    return computed
  }, [defaultPublicationDate, holidays, onCalculate, parsedDays, publicationDate, rule, skipRecess])

  return (
    <Region aria-label="Calculadora de prazos processuais" className={cn('w-full', className)}>
      <Card variant="outlined">
        <CardHeader>
          <Inline space={2}>
            <CalendarClock className="size-5 text-am-primary" aria-hidden="true" />
            <Heading level={3} className="text-base font-semibold">
              Calculadora de Prazos CPC / CLT
            </Heading>
          </Inline>
        </CardHeader>
        <CardContent>
          <Stack space={4}>
            <Grid columns={3} space={4}>
              <DatePicker
                label="Data de publicação (DJe)"
                value={publicationDate}
                onChange={setPublicationDate}
              />
              <Input
                label="Prazo (dias)"
                type="number"
                min={1}
                value={days}
                onChange={(event) => setDays(event.target.value)}
              />
              <Select
                label="Regra de contagem"
                value={rule}
                onValueChange={(value) => setRule((value as DeadlineRule) ?? 'cpc-business-days')}
                options={[
                  { value: 'cpc-business-days', label: 'Dias úteis (CPC Art. 219)' },
                  { value: 'calendar-days', label: 'Dias corridos' },
                ]}
              />
            </Grid>

            <Switch
              label="Suspender contagem no recesso forense (20/12 a 20/01 — Art. 220 CPC)"
              checked={skipRecess}
              onChange={(event) => setSkipRecess(event.target.checked)}
            />

            <Alert
              tone={result.daysRemaining <= 3 ? 'danger' : 'info'}
              title={`Prazo fatal: ${result.fatalDate}`}
            >
              <Text variant="body-small">
                Início da contagem: <Span className="font-semibold">{result.startDate}</Span> •
                Janela total estimada:{' '}
                <Span className="font-semibold">{result.daysRemaining} dias</Span>
              </Text>
            </Alert>
          </Stack>
        </CardContent>
      </Card>
    </Region>
  )
}

export type LegalCalendarCategory = 'Prazos Fatais' | 'Audiências' | 'Perícias/Diligências'

export interface LegalCalendarEvent {
  id: string
  category: LegalCalendarCategory
  title: string
  caseCnj: string
  date: string
  time: string
  modality?: 'Presencial' | 'Telepresencial'
  locationOrLink?: string
  urgent?: boolean
}

export interface LegalCalendarProps {
  events: readonly LegalCalendarEvent[]
  className?: string
}

const CALENDAR_FILTERS: Array<'Todos' | LegalCalendarCategory> = [
  'Todos',
  'Prazos Fatais',
  'Audiências',
  'Perícias/Diligências',
]

/**
 * Legal agenda separating fatal deadlines, in-person/remote hearings (with meeting links),
 * and expert inspections/diligences.
 */
export function LegalCalendar({ events, className }: LegalCalendarProps) {
  const [filter, setFilter] = useState<'Todos' | LegalCalendarCategory>('Todos')

  const visibleEvents = useMemo(
    () => (filter === 'Todos' ? events : events.filter((event) => event.category === filter)),
    [events, filter],
  )

  return (
    <Region aria-label="Agenda jurídica" className={cn('w-full', className)}>
      <Stack space={4}>
        <Box className="flex flex-wrap items-center justify-between gap-3">
          <Heading level={3} className="text-base font-semibold">
            Agenda Jurídica
          </Heading>
          <Inline space={2}>
            {CALENDAR_FILTERS.map((item) => (
              <Button
                key={item}
                size="sm"
                variant={filter === item ? 'primary' : 'secondary'}
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
              >
                {item}
              </Button>
            ))}
          </Inline>
        </Box>

        <List className="space-y-3">
          {visibleEvents.map((event) => (
            <ListItem key={event.id}>
              <Card variant="outlined">
                <CardContent>
                  <Box className="flex flex-wrap items-start justify-between gap-3">
                    <Stack space={1}>
                      <Inline space={2}>
                        <Badge
                          tone={
                            event.urgent || event.category === 'Prazos Fatais'
                              ? 'danger'
                              : 'primary'
                          }
                        >
                          {event.category}
                        </Badge>
                        {event.modality ? (
                          <Badge tone="neutral">
                            <Inline space={1}>
                              {event.modality === 'Telepresencial' ? (
                                <Video className="size-3" aria-hidden="true" />
                              ) : (
                                <MapPin className="size-3" aria-hidden="true" />
                              )}
                              <Span>{event.modality}</Span>
                            </Inline>
                          </Badge>
                        ) : null}
                      </Inline>
                      <Heading level={4} className="text-sm font-semibold">
                        {event.title}
                      </Heading>
                      <Text variant="caption" className="font-mono text-am-muted">
                        CNJ: {event.caseCnj}
                      </Text>
                      {event.locationOrLink ? (
                        <Text variant="caption" className="text-am-muted">
                          {event.locationOrLink}
                        </Text>
                      ) : null}
                    </Stack>

                    <Stack space={1} className="items-end">
                      <Badge tone={event.urgent ? 'danger' : 'warning'}>
                        {event.date} • {event.time}
                      </Badge>
                    </Stack>
                  </Box>
                </CardContent>
              </Card>
            </ListItem>
          ))}
        </List>
      </Stack>
    </Region>
  )
}

export interface LegalIntakeSubmission {
  area: LegalArea
  summary: string
  opposingParty: string
  opposingDocument: string
  hasConflict: boolean
  clientName: string
  clientPhone: string
  files: UploadedFileItem[]
}

export interface LegalIntakeFlowProps {
  /** Known opposing party documents/names to flag preliminary conflict of interest. */
  restrictedEntities?: readonly string[]
  /** Callback fired on final intake submission. */
  onSubmit?: (data: LegalIntakeSubmission) => void
  className?: string
}

const INTAKE_STEPS = [
  { id: 'area', title: 'Área e Relato', description: 'Enquadramento inicial' },
  { id: 'conflict', title: 'Conflito de Interesses', description: 'Verificação preliminar' },
  { id: 'client', title: 'Dados do Cliente', description: 'Contato e identificação' },
  { id: 'docs', title: 'Documentos', description: 'Anexos iniciais' },
]

/**
 * Multi-step legal intake wizard with conflict-of-interest check, masked inputs,
 * and initial document upload (RG/CNH, contracts, notices).
 */
export function LegalIntakeFlow({
  restrictedEntities = [],
  onSubmit,
  className,
}: LegalIntakeFlowProps) {
  const [step, setStep] = useState(0)
  const [area, setArea] = useState<LegalArea>('Cível')
  const [summary, setSummary] = useState('')
  const [opposingParty, setOpposingParty] = useState('')
  const [opposingDocument, setOpposingDocument] = useState('')
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [files, setFiles] = useState<UploadedFileItem[]>([])
  const [submitted, setSubmitted] = useState(false)

  const hasConflict = useMemo(() => {
    const normalizedParty = opposingParty.trim().toLowerCase()
    const normalizedDoc = opposingDocument.replace(/\D/g, '')
    return restrictedEntities.some((entry) => {
      const clean = entry.trim().toLowerCase()
      return (
        (normalizedParty.length > 2 && clean.includes(normalizedParty)) ||
        (normalizedDoc.length > 4 && clean.replace(/\D/g, '') === normalizedDoc)
      )
    })
  }, [opposingDocument, opposingParty, restrictedEntities])

  const handleFinish = () => {
    setSubmitted(true)
    onSubmit?.({
      area,
      summary,
      opposingParty,
      opposingDocument,
      hasConflict,
      clientName,
      clientPhone,
      files,
    })
  }

  return (
    <Region aria-label="Triagem jurídica inicial" className={cn('w-full', className)}>
      <Card variant="outlined">
        <CardHeader>
          <Heading level={3} className="text-base font-semibold">
            Triagem Jurídica do Cliente
          </Heading>
        </CardHeader>
        <CardContent>
          <Stack space={5}>
            <Stepper
              steps={INTAKE_STEPS}
              currentStep={step}
              onStepClick={setStep}
              ariaLabel="Etapas da triagem jurídica"
            />

            {submitted ? (
              <Alert tone="success" title="Triagem registrada com sucesso">
                <Text variant="body-small">
                  Os dados e documentos de {clientName || 'cliente'} foram encaminhados para análise
                  da equipe jurídica.
                </Text>
              </Alert>
            ) : null}

            {step === 0 ? (
              <Stack space={3}>
                <Select
                  label="Área jurídica"
                  value={area}
                  onValueChange={(value) => setArea((value as LegalArea) ?? 'Cível')}
                  options={[
                    { value: 'Cível', label: 'Cível' },
                    { value: 'Trabalhista', label: 'Trabalhista' },
                    { value: 'Tributário', label: 'Tributário' },
                    { value: 'Família', label: 'Família' },
                    { value: 'Empresarial', label: 'Empresarial' },
                  ]}
                />
                <Textarea
                  label="Relato resumido do caso"
                  placeholder="Descreva os fatos principais, datas e pedidos..."
                  value={summary}
                  onChange={(event) => setSummary(event.target.value)}
                />
              </Stack>
            ) : null}

            {step === 1 ? (
              <Stack space={3}>
                <Input
                  label="Parte contrária (Nome ou Razão Social)"
                  value={opposingParty}
                  onChange={(event) => setOpposingParty(event.target.value)}
                  placeholder="Ex.: Banco Horizonte S.A."
                />
                <MaskedInput
                  label="CPF/CNPJ da parte contrária"
                  mask="cnpj"
                  value={opposingDocument}
                  onValueChange={setOpposingDocument}
                />
                {opposingParty.trim() || opposingDocument.trim() ? (
                  <Alert
                    tone={hasConflict ? 'danger' : 'success'}
                    title={
                      hasConflict
                        ? 'Possível conflito de interesses detectado'
                        : 'Nenhum conflito de interesses identificado'
                    }
                  >
                    <Text variant="body-small">
                      {hasConflict
                        ? 'A parte contrária consta na base ativa ou restrita do escritório.'
                        : 'Verificação preliminar concluída sem impedimentos éticos.'}
                    </Text>
                  </Alert>
                ) : null}
              </Stack>
            ) : null}

            {step === 2 ? (
              <Stack space={3}>
                <Input
                  label="Nome completo do cliente"
                  value={clientName}
                  onChange={(event) => setClientName(event.target.value)}
                  placeholder="Ex.: Mariana Oliveira"
                />
                <MaskedInput
                  label="Telefone / WhatsApp"
                  mask="phone"
                  value={clientPhone}
                  onValueChange={setClientPhone}
                />
              </Stack>
            ) : null}

            {step === 3 ? (
              <FileUpload
                label="Documentos iniciais (RG/CNH, contratos, notificações)"
                accept=".pdf,image/*"
                multiple
                files={files}
                onFilesChange={setFiles}
                hint="Formatos aceitos: PDF, JPG ou PNG."
              />
            ) : null}

            <Box className="flex items-center justify-between gap-3">
              <Button
                variant="secondary"
                disabled={step === 0}
                onClick={() => setStep((prev) => Math.max(0, prev - 1))}
              >
                Voltar
              </Button>
              {step < INTAKE_STEPS.length - 1 ? (
                <Button
                  variant="primary"
                  onClick={() => setStep((prev) => Math.min(INTAKE_STEPS.length - 1, prev + 1))}
                >
                  Próxima etapa
                </Button>
              ) : (
                <Button variant="primary" onClick={handleFinish}>
                  Finalizar triagem
                </Button>
              )}
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Region>
  )
}

export interface ConsultationBookingProps {
  /** Pix copy-and-paste payload for consultation fee payment. */
  pixCode: string
  /** Consultation fee label (e.g. R$ 350,00). */
  feeLabel: string
  /** Optional callback when .ics export is triggered. */
  onExportIcs?: (icsContent: string) => void
  className?: string
}

const TIME_SLOTS = ['09:00', '11:00', '14:30', '16:30']

/**
 * Consultation booking widget supporting online/in-person modality, DatePicker,
 * Pix CopyButton payment, and RFC 5545 .ics calendar export.
 */
export function ConsultationBooking({
  pixCode,
  feeLabel,
  onExportIcs,
  className,
}: ConsultationBookingProps) {
  const [modality, setModality] = useState<'Online' | 'Presencial'>('Online')
  const [date, setDate] = useState<string | undefined>('2026-05-12')
  const [slot, setSlot] = useState('14:30')

  const handleExportIcs = () => {
    const ics = buildLegalCalendarIcs({
      title: `Consulta Jurídica (${modality})`,
      date: date ?? '2026-05-12',
      time: slot,
      location: modality === 'Online' ? 'Videoconferência Segura' : 'Escritório Central',
      description: `Atendimento agendado via portal jurídico. Honorários: ${feeLabel}`,
    })
    onExportIcs?.(ics)
  }

  return (
    <Region aria-label="Agendamento de consulta jurídica" className={cn('w-full', className)}>
      <Card variant="outlined">
        <CardHeader>
          <Heading level={3} className="text-base font-semibold">
            Agendamento de Consulta
          </Heading>
        </CardHeader>
        <CardContent>
          <Stack space={4}>
            <Grid columns={2} space={4}>
              <Select
                label="Modalidade"
                value={modality}
                onValueChange={(value) =>
                  setModality((value as 'Online' | 'Presencial') ?? 'Online')
                }
                options={[
                  { value: 'Online', label: 'Online (Telepresencial)' },
                  { value: 'Presencial', label: 'Presencial no escritório' },
                ]}
              />
              <DatePicker label="Data da consulta" value={date} onChange={setDate} />
            </Grid>

            <Stack space={2}>
              <Text variant="body-small" className="font-medium">
                Horários disponíveis
              </Text>
              <Inline space={2}>
                {TIME_SLOTS.map((time) => (
                  <Button
                    key={time}
                    size="sm"
                    variant={slot === time ? 'primary' : 'secondary'}
                    aria-pressed={slot === time}
                    onClick={() => setSlot(time)}
                  >
                    {time}
                  </Button>
                ))}
              </Inline>
            </Stack>

            <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-4">
              <Box className="flex flex-wrap items-center justify-between gap-3">
                <Stack space={1}>
                  <Text variant="body-small" className="font-semibold">
                    Pagamento via Pix • {feeLabel}
                  </Text>
                  <Text variant="caption" className="font-mono text-am-muted">
                    {pixCode.slice(0, 36)}...
                  </Text>
                </Stack>
                <Inline space={2}>
                  <CopyButton value={pixCode} label="Copiar código Pix" copiedLabel="Pix copiado" />
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleExportIcs}
                    startIcon={<Download className="size-4" aria-hidden="true" />}
                  >
                    Exportar .ics
                  </Button>
                </Inline>
              </Box>
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Region>
  )
}

export interface ClientPortalViewProps {
  clientName: string
  caseTitle: string
  cnj: string
  stages: readonly TimelineItem[]
  pendingDocumentsLabel: string
  financialSummary: {
    totalAgreed: string
    paidAmount: string
    nextInstallment: string
  }
  onUploadPendingDocs?: (files: UploadedFileItem[]) => void
  className?: string
}

/**
 * Accessible, jargon-free client portal featuring a simplified Timeline,
 * pending document FileUpload inbox, and financial summary.
 */
export function ClientPortalView({
  clientName,
  caseTitle,
  cnj,
  stages,
  pendingDocumentsLabel,
  financialSummary,
  onUploadPendingDocs,
  className,
}: ClientPortalViewProps) {
  const [files, setFiles] = useState<UploadedFileItem[]>([])

  const handleFilesChange = (nextFiles: UploadedFileItem[]) => {
    setFiles(nextFiles)
    onUploadPendingDocs?.(nextFiles)
  }

  return (
    <Article aria-label={`Portal do cliente ${clientName}`} className={cn('w-full', className)}>
      <Stack space={5}>
        <Card variant="outlined">
          <CardHeader>
            <Box className="flex flex-wrap items-center justify-between gap-3">
              <Stack space={1}>
                <Heading level={2} className="text-lg font-semibold">
                  Olá, {clientName}
                </Heading>
                <Text variant="body-small" className="text-am-muted">
                  {caseTitle} • Processo {cnj}
                </Text>
              </Stack>
              <Badge tone="success">
                <Inline space={1}>
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  <Span>Acompanhamento ativo</Span>
                </Inline>
              </Badge>
            </Box>
          </CardHeader>
          <CardContent>
            <Stack space={5}>
              <MetricStrip
                label="Resumo financeiro do cliente"
                columns={3}
                items={[
                  {
                    id: 'agreed',
                    label: 'Honorários contratados',
                    value: financialSummary.totalAgreed,
                  },
                  { id: 'paid', label: 'Valor quitado', value: financialSummary.paidAmount },
                  { id: 'next', label: 'Próxima parcela', value: financialSummary.nextInstallment },
                ]}
              />

              <Timeline
                items={stages}
                ariaLabel="Andamento simplificado do seu processo"
                variant="milestone"
              />

              <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-4">
                <Stack space={3}>
                  <Inline space={2}>
                    <FileCheck2 className="size-4 text-am-primary" aria-hidden="true" />
                    <Heading level={3} className="text-sm font-semibold">
                      Pendências documentais
                    </Heading>
                  </Inline>
                  <FileUpload
                    label={pendingDocumentsLabel}
                    accept=".pdf,image/*"
                    multiple
                    files={files}
                    onFilesChange={handleFilesChange}
                  />
                </Stack>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Article>
  )
}
