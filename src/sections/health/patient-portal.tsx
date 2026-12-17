import {
  Calendar,
  Download,
  FileText,
  Mic,
  MicOff,
  Send,
  Video,
  VideoOff,
} from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { DatePicker } from '../../components/date-picker/date-picker'
import { EmptyState } from '../../components/empty-state/empty-state'
import { FileUpload, type UploadedFileItem } from '../../components/file-upload/file-upload'
import { Input } from '../../components/input/input'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { Textarea } from '../../components/textarea/textarea'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import { cn } from '../../lib/cn'
import {
  Aside,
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

export type ConsultationStatus = 'completed' | 'scheduled' | 'cancelled'
export type DigitalDocumentType = 'prescription' | 'certificate' | 'exam-request'

export interface ConsultationHistoryItem {
  id: string
  date: string
  doctorName: string
  specialty: string
  modality: 'in-person' | 'telehealth'
  unit?: string
  status: ConsultationStatus
  summary?: string
}

export interface DigitalDocumentItem {
  id: string
  type: DigitalDocumentType
  title: string
  issuedAt: string
  doctorName: string
  fileName?: string
}

export interface PatientPortalProps {
  patientName: string
  consultations: readonly ConsultationHistoryItem[]
  documents: readonly DigitalDocumentItem[]
  uploadedExams?: UploadedFileItem[]
  defaultUploadedExams?: UploadedFileItem[]
  onUploadedExamsChange?: (files: UploadedFileItem[]) => void
  onDownloadDocument?: (doc: DigitalDocumentItem) => void
  className?: string
}

const consultationStatusMeta: Record<
  ConsultationStatus,
  { label: string; tone: 'success' | 'primary' | 'danger' }
> = {
  completed: { label: 'Realizada', tone: 'success' },
  scheduled: { label: 'Agendada', tone: 'primary' },
  cancelled: { label: 'Cancelada', tone: 'danger' },
}

const documentTypeMeta: Record<
  DigitalDocumentType,
  { label: string; tone: 'primary' | 'warning' | 'neutral' }
> = {
  prescription: { label: 'Receituário', tone: 'primary' },
  certificate: { label: 'Atestado', tone: 'warning' },
  'exam-request': { label: 'Solicitação de Exames', tone: 'neutral' },
}

/**
 * Patient portal aggregating consultation history, downloadable clinical
 * documents (prescriptions, certificates, exam requests), and prior exam uploads.
 */
export function PatientPortal({
  patientName,
  consultations,
  documents,
  uploadedExams,
  defaultUploadedExams,
  onUploadedExamsChange,
  onDownloadDocument,
  className,
}: PatientPortalProps) {
  const tabs: TabItem[] = [
    {
      value: 'history',
      label: `Histórico (${consultations.length})`,
      content:
        consultations.length === 0 ? (
          <EmptyState
            icon={<Calendar aria-hidden="true" className="size-8" />}
            title="Nenhuma consulta registrada"
            description="Seu histórico de consultas presenciais e teleconsultas aparecerá aqui."
          />
        ) : (
          <List className="space-y-3 pt-4">
            {consultations.map((item) => {
              const status = consultationStatusMeta[item.status]
              return (
                <ListItem key={item.id}>
                  <Card>
                    <Card.Content className="p-4">
                      <Inline align="start" wrap className="justify-between gap-3">
                        <Stack space={1}>
                          <Inline space={2} align="center" wrap>
                            <Heading level={3} className="text-base font-semibold">
                              {`${item.doctorName} — ${item.specialty}`}
                            </Heading>
                            <Badge tone={status.tone}>{status.label}</Badge>
                            <Badge tone="neutral">
                              {item.modality === 'telehealth' ? 'Teleconsulta' : (item.unit ?? 'Presencial')}
                            </Badge>
                          </Inline>
                          <Text variant="caption" color="muted">
                            {item.date}
                          </Text>
                          {item.summary ? (
                            <Text variant="body-small">{item.summary}</Text>
                          ) : null}
                        </Stack>
                      </Inline>
                    </Card.Content>
                  </Card>
                </ListItem>
              )
            })}
          </List>
        ),
    },
    {
      value: 'documents',
      label: `Documentos (${documents.length})`,
      content:
        documents.length === 0 ? (
          <EmptyState
            icon={<FileText aria-hidden="true" className="size-8" />}
            title="Nenhum documento disponível"
            description="Receituários, atestados e solicitações de exames emitidos estarão disponíveis para download."
          />
        ) : (
          <List className="space-y-3 pt-4">
            {documents.map((doc) => {
              const meta = documentTypeMeta[doc.type]
              return (
                <ListItem key={doc.id}>
                  <Card>
                    <Card.Content className="p-4">
                      <Inline align="center" wrap className="justify-between gap-3">
                        <Stack space={1}>
                          <Inline space={2} align="center" wrap>
                            <Badge tone={meta.tone}>{meta.label}</Badge>
                            <Heading level={3} className="text-base font-semibold">
                              {doc.title}
                            </Heading>
                          </Inline>
                          <Text variant="caption" color="muted">
                            {`Emitido em ${doc.issuedAt} • ${doc.doctorName}`}
                          </Text>
                        </Stack>

                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => onDownloadDocument?.(doc)}
                          startIcon={<Download aria-hidden="true" className="size-4" />}
                        >
                          Baixar PDF
                        </Button>
                      </Inline>
                    </Card.Content>
                  </Card>
                </ListItem>
              )
            })}
          </List>
        ),
    },
    {
      value: 'uploads',
      label: 'Enviar Exames',
      content: (
        <Box className="pt-4">
          <FileUpload
            label="Resultados de exames prévios"
            hint="Envie laudos laboratoriais ou imagens em PDF, PNG ou JPG para avaliação médica."
            accept=".pdf,image/*"
            multiple
            files={uploadedExams}
            defaultFiles={defaultUploadedExams}
            onFilesChange={onUploadedExamsChange}
          />
        </Box>
      ),
    },
  ]

  return (
    <Region aria-label="Portal do paciente" className={cn('w-full', className)}>
      <Card>
        <Card.Content className="p-6">
          <Stack space={5}>
            <Stack space={1}>
              <Heading level={2} className="text-xl font-semibold">
                Portal do Paciente
              </Heading>
              <Text variant="body-small" color="muted">
                {`Paciente: ${patientName}`}
              </Text>
            </Stack>

            <Tabs
              label="Seções do portal do paciente"
              items={tabs}
              defaultValue="history"
            />
          </Stack>
        </Card.Content>
      </Card>
    </Region>
  )
}

export interface TelehealthChatMessage {
  id: string
  sender: string
  text: string
  timestamp: string
}

export interface TelehealthRoomShellProps {
  doctorName: string
  specialty: string
  scheduledTime: string
  initialMicEnabled?: boolean
  initialCameraEnabled?: boolean
  initialMessages?: readonly TelehealthChatMessage[]
  onSendMessage?: (text: string) => void
  onJoinCall?: (state: { micEnabled: boolean; cameraEnabled: boolean }) => void
  className?: string
}

/**
 * Telehealth digital waiting room with audio/camera pre-flight toggles and side chat.
 */
export function TelehealthRoomShell({
  doctorName,
  specialty,
  scheduledTime,
  initialMicEnabled = true,
  initialCameraEnabled = true,
  initialMessages = [],
  onSendMessage,
  onJoinCall,
  className,
}: TelehealthRoomShellProps) {
  const [micEnabled, setMicEnabled] = useState(initialMicEnabled)
  const [cameraEnabled, setCameraEnabled] = useState(initialCameraEnabled)
  const [messages, setMessages] = useState<readonly TelehealthChatMessage[]>(initialMessages)
  const [draft, setDraft] = useState('')
  const [joined, setJoined] = useState(false)

  const handleSend = () => {
    const trimmed = draft.trim()
    if (!trimmed) return
    const nextMessage: TelehealthChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'Paciente',
      text: trimmed,
      timestamp: 'Agora',
    }
    setMessages((prev) => [...prev, nextMessage])
    setDraft('')
    onSendMessage?.(trimmed)
  }

  return (
    <Region aria-label="Sala de teleconsulta" className={cn('w-full', className)}>
      <Grid columns={{ mobile: 1, desktop: 3 }} space={4}>
        <Card className="lg:col-span-2">
          <Card.Content className="p-6">
            <Stack space={5}>
              <Inline align="center" wrap className="justify-between">
                <Stack space={1}>
                  <Heading level={2} className="text-xl font-semibold">
                    Sala de Espera Digital
                  </Heading>
                  <Text variant="body-small" color="muted">
                    {`${doctorName} • ${specialty} • Horário: ${scheduledTime}`}
                  </Text>
                </Stack>
                <Badge tone={joined ? 'success' : 'primary'}>
                  {joined ? 'Conectado à sala' : 'Aguardando início'}
                </Badge>
              </Inline>

              <Box className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-am-border bg-am-surface-muted p-6 text-center">
                <Stack space={2} align="center">
                  {cameraEnabled ? (
                    <Video aria-hidden="true" className="size-10 text-am-primary" />
                  ) : (
                    <VideoOff aria-hidden="true" className="size-10 text-am-muted" />
                  )}
                  <Text variant="body-small" className="font-medium">
                    {cameraEnabled ? 'Câmera ativa para pré-visualização' : 'Câmera desativada'}
                  </Text>
                  <Text variant="caption" color="muted">
                    {micEnabled ? 'Microfone pronto para teste de áudio' : 'Microfone silenciado'}
                  </Text>
                </Stack>
              </Box>

              <Inline align="center" wrap className="justify-between gap-3">
                <Inline space={2} wrap>
                  <Button
                    variant={micEnabled ? 'secondary' : 'tertiary'}
                    aria-pressed={micEnabled}
                    onClick={() => setMicEnabled((prev) => !prev)}
                    startIcon={
                      micEnabled ? (
                        <Mic aria-hidden="true" className="size-4" />
                      ) : (
                        <MicOff aria-hidden="true" className="size-4" />
                      )
                    }
                  >
                    {micEnabled ? 'Microfone ligado' : 'Microfone desligado'}
                  </Button>

                  <Button
                    variant={cameraEnabled ? 'secondary' : 'tertiary'}
                    aria-pressed={cameraEnabled}
                    onClick={() => setCameraEnabled((prev) => !prev)}
                    startIcon={
                      cameraEnabled ? (
                        <Video aria-hidden="true" className="size-4" />
                      ) : (
                        <VideoOff aria-hidden="true" className="size-4" />
                      )
                    }
                  >
                    {cameraEnabled ? 'Câmera ligada' : 'Câmera desligada'}
                  </Button>
                </Inline>

                <Button
                  onClick={() => {
                    setJoined(true)
                    onJoinCall?.({ micEnabled, cameraEnabled })
                  }}
                >
                  {joined ? 'Em atendimento' : 'Entrar na teleconsulta'}
                </Button>
              </Inline>
            </Stack>
          </Card.Content>
        </Card>

        <Aside aria-label="Chat lateral da teleconsulta">
          <Card className="h-full">
            <Card.Content className="flex h-full flex-col justify-between gap-4 p-5">
              <Stack space={3}>
                <Heading level={3} className="text-base font-semibold">
                  Chat da sala
                </Heading>

                {messages.length === 0 ? (
                  <Text variant="caption" color="muted">
                    Envie uma mensagem para a recepção ou para o profissional antes da chamada.
                  </Text>
                ) : (
                  <List className="space-y-2">
                    {messages.map((msg) => (
                      <ListItem
                        key={msg.id}
                        className="rounded-lg border border-am-border bg-am-surface-muted p-2.5"
                      >
                        <Stack space={0.5}>
                          <Inline align="center" className="justify-between">
                            <Span className="text-xs font-semibold text-am-foreground">
                              {msg.sender}
                            </Span>
                            <Span className="text-xs text-am-muted">{msg.timestamp}</Span>
                          </Inline>
                          <Text variant="body-small">{msg.text}</Text>
                        </Stack>
                      </ListItem>
                    ))}
                  </List>
                )}
              </Stack>

              <Stack space={2}>
                <Input
                  label="Mensagem no chat"
                  placeholder="Digite sua mensagem..."
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                />
                <Button
                  size="sm"
                  onClick={handleSend}
                  startIcon={<Send aria-hidden="true" className="size-3.5" />}
                >
                  Enviar mensagem
                </Button>
              </Stack>
            </Card.Content>
          </Card>
        </Aside>
      </Grid>
    </Region>
  )
}

export type ToothStatus = 'healthy' | 'caries' | 'restored' | 'treatment' | 'missing'

export interface OdontogramTooth {
  number: string
  arch: 'upper' | 'lower'
  status: ToothStatus
}

export interface ClinicalRecordProps {
  patientName: string
  recordNumber?: string
  evolutionItems: readonly TimelineItem[]
  teeth?: readonly OdontogramTooth[]
  onToothStatusChange?: (toothNumber: string, nextStatus: ToothStatus) => void
  onAddReturnNote?: (entry: { date: string; summary: string }) => void
  className?: string
}

const TOOTH_STATUS_ORDER: readonly ToothStatus[] = [
  'healthy',
  'caries',
  'restored',
  'treatment',
  'missing',
]

const TOOTH_STATUS_META: Record<
  ToothStatus,
  { label: string; tone: 'neutral' | 'danger' | 'primary' | 'warning' | 'success' }
> = {
  healthy: { label: 'Saudável', tone: 'success' },
  caries: { label: 'Cárie', tone: 'danger' },
  restored: { label: 'Restaurado', tone: 'primary' },
  treatment: { label: 'Em tratamento', tone: 'warning' },
  missing: { label: 'Ausente', tone: 'neutral' },
}

const DEFAULT_ODONTOGRAM: readonly OdontogramTooth[] = [
  { number: '14', arch: 'upper', status: 'healthy' },
  { number: '13', arch: 'upper', status: 'healthy' },
  { number: '12', arch: 'upper', status: 'restored' },
  { number: '11', arch: 'upper', status: 'healthy' },
  { number: '21', arch: 'upper', status: 'healthy' },
  { number: '22', arch: 'upper', status: 'caries' },
  { number: '23', arch: 'upper', status: 'healthy' },
  { number: '24', arch: 'upper', status: 'treatment' },
  { number: '44', arch: 'lower', status: 'healthy' },
  { number: '43', arch: 'lower', status: 'healthy' },
  { number: '42', arch: 'lower', status: 'healthy' },
  { number: '41', arch: 'lower', status: 'healthy' },
  { number: '31', arch: 'lower', status: 'restored' },
  { number: '32', arch: 'lower', status: 'healthy' },
  { number: '33', arch: 'lower', status: 'healthy' },
  { number: '34', arch: 'lower', status: 'missing' },
]

/**
 * Internal clinical record view combining evolution `Timeline`, simplified
 * interactive odontogram, and return-visit registration.
 */
export function ClinicalRecord({
  patientName,
  recordNumber = 'PRONT-001',
  evolutionItems,
  teeth: initialTeeth = DEFAULT_ODONTOGRAM,
  onToothStatusChange,
  onAddReturnNote,
  className,
}: ClinicalRecordProps) {
  const [teethState, setTeethState] = useState<readonly OdontogramTooth[]>(initialTeeth)
  const [timelineState, setTimelineState] = useState<readonly TimelineItem[]>(evolutionItems)
  const [returnDate, setReturnDate] = useState<string | undefined>('2026-06-01')
  const [returnSummary, setReturnSummary] = useState('')

  const handleCycleTooth = (tooth: OdontogramTooth) => {
    const currentIndex = TOOTH_STATUS_ORDER.indexOf(tooth.status)
    const nextStatus = TOOTH_STATUS_ORDER[(currentIndex + 1) % TOOTH_STATUS_ORDER.length]
    setTeethState((prev) =>
      prev.map((item) =>
        item.number === tooth.number ? { ...item, status: nextStatus } : item,
      ),
    )
    onToothStatusChange?.(tooth.number, nextStatus)
  }

  const handleRegisterReturn = () => {
    const summary = returnSummary.trim()
    if (!summary || !returnDate) return

    const nextItem: TimelineItem = {
      id: `return-${Date.now()}`,
      title: 'Retorno registrado',
      description: summary,
      timestamp: returnDate,
      dateTime: returnDate,
      status: 'upcoming',
    }
    setTimelineState((prev) => [nextItem, ...prev])
    setReturnSummary('')
    onAddReturnNote?.({ date: returnDate, summary })
  }

  const upperTeeth = teethState.filter((t) => t.arch === 'upper')
  const lowerTeeth = teethState.filter((t) => t.arch === 'lower')

  return (
    <Region aria-label="Prontuário clínico" className={cn('w-full', className)}>
      <Card>
        <Card.Content className="p-6">
          <Stack space={6}>
            <Inline align="center" wrap className="justify-between">
              <Stack space={1}>
                <Heading level={2} className="text-xl font-semibold">
                  Prontuário & Odontograma
                </Heading>
                <Text variant="body-small" color="muted">
                  {`Paciente: ${patientName}`}
                </Text>
              </Stack>
              <Badge tone="neutral">{recordNumber}</Badge>
            </Inline>

            <Stack space={3}>
              <Heading level={3} className="text-base font-semibold">
                Odontograma simplificado
              </Heading>
              <Text variant="caption" color="muted">
                Clique em um dente para alternar o status clínico.
              </Text>

              <Stack space={3}>
                <Stack space={1.5}>
                  <Text variant="body-small" className="font-medium">
                    Arcada Superior
                  </Text>
                  <Box
                    role="group"
                    aria-label="Arcada Superior"
                    className="grid grid-cols-4 gap-2 sm:grid-cols-8"
                  >
                    {upperTeeth.map((tooth) => {
                      const meta = TOOTH_STATUS_META[tooth.status]
                      return (
                        <Button
                          key={tooth.number}
                          size="sm"
                          variant="secondary"
                          onClick={() => handleCycleTooth(tooth)}
                          aria-label={`Dente ${tooth.number}: ${meta.label}. Clique para alterar status.`}
                          className="flex h-auto flex-col gap-1 py-2"
                        >
                          <Span className="text-xs font-bold">{tooth.number}</Span>
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                        </Button>
                      )
                    })}
                  </Box>
                </Stack>

                <Stack space={1.5}>
                  <Text variant="body-small" className="font-medium">
                    Arcada Inferior
                  </Text>
                  <Box
                    role="group"
                    aria-label="Arcada Inferior"
                    className="grid grid-cols-4 gap-2 sm:grid-cols-8"
                  >
                    {lowerTeeth.map((tooth) => {
                      const meta = TOOTH_STATUS_META[tooth.status]
                      return (
                        <Button
                          key={tooth.number}
                          size="sm"
                          variant="secondary"
                          onClick={() => handleCycleTooth(tooth)}
                          aria-label={`Dente ${tooth.number}: ${meta.label}. Clique para alterar status.`}
                          className="flex h-auto flex-col gap-1 py-2"
                        >
                          <Span className="text-xs font-bold">{tooth.number}</Span>
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                        </Button>
                      )
                    })}
                  </Box>
                </Stack>
              </Stack>
            </Stack>

            <Stack space={3}>
              <Heading level={3} className="text-base font-semibold">
                Timeline de evolução
              </Heading>
              <Timeline
                items={timelineState}
                variant="cards"
                ariaLabel="Timeline de evolução clínica"
              />
            </Stack>

            <Box className="rounded-xl border border-am-border bg-am-surface-muted p-4">
              <Stack space={3}>
                <Heading level={3} className="text-base font-semibold">
                  Registrar retorno
                </Heading>
                <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                  <DatePicker
                    label="Data do retorno"
                    value={returnDate}
                    onChange={setReturnDate}
                  />
                  <Textarea
                    label="Observações do retorno"
                    placeholder="Conduta, exames a revisar ou orientações..."
                    value={returnSummary}
                    onChange={(event) => setReturnSummary(event.target.value)}
                    rows={2}
                  />
                </Grid>
                <Inline className="justify-end">
                  <Button size="sm" onClick={handleRegisterReturn}>
                    Registrar retorno
                  </Button>
                </Inline>
              </Stack>
            </Box>
          </Stack>
        </Card.Content>
      </Card>
    </Region>
  )
}
