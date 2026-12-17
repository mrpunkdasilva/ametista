import { BookOpen, Shield } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card, CardContent, CardHeader } from '../../components/card/card'
import { Combobox, type ComboboxOption } from '../../components/combobox/combobox'
import { ConfirmDialog } from '../../components/confirm-dialog/confirm-dialog'
import { CopyButton } from '../../components/copy-button/copy-button'
import { Select } from '../../components/select/select'
import { Stepper } from '../../components/stepper/stepper'
import { Switch } from '../../components/switch/switch'
import { cn } from '../../lib/cn'
import {
  Article,
  Box,
  Heading,
  Inline,
  List,
  ListItem,
  Region,
  Stack,
  Text,
} from '../../primitives'
import { CitationBadge } from '../ai/citation'
import { DiffViewer } from '../ai/diff-viewer'
import { ActivityFeed, type ActivityFeedItem } from '../data/activity-feed'

export type DsarRequestType = 'export' | 'rectification' | 'erasure'

export interface LgpdConsentPreferences {
  necessary: true
  analytics: boolean
  legalCommunications: boolean
}

export interface LgpdPrivacyCenterProps {
  /** Initial consent preference state. */
  defaultPreferences?: Partial<LgpdConsentPreferences>
  /** Historical consent & DSAR audit entries. */
  consentHistory?: readonly ActivityFeedItem[]
  /** Callback fired when preferences are saved. */
  onSavePreferences?: (prefs: LgpdConsentPreferences) => void
  /** Callback fired when a DSAR request is confirmed. */
  onSubmitDsar?: (type: DsarRequestType) => void
  className?: string
}

const DSAR_STEPS = [
  { id: 'type', title: 'Tipo de solicitação', description: 'Art. 18 LGPD' },
  { id: 'confirm', title: 'Validação', description: 'Confirmação do titular' },
  { id: 'protocol', title: 'Protocolo', description: 'Em atendimento' },
]

/**
 * LGPD compliance & privacy center with purpose-based consent switches,
 * Data Subject Access Request (DSAR) Stepper + ConfirmDialog, and consent ActivityFeed.
 */
export function LgpdPrivacyCenter({
  defaultPreferences,
  consentHistory = [],
  onSavePreferences,
  onSubmitDsar,
  className,
}: LgpdPrivacyCenterProps) {
  const [analytics, setAnalytics] = useState(defaultPreferences?.analytics ?? false)
  const [legalCommunications, setLegalCommunications] = useState(
    defaultPreferences?.legalCommunications ?? true,
  )
  const [savedNotice, setSavedNotice] = useState(false)

  const [dsarType, setDsarType] = useState<DsarRequestType>('export')
  const [dsarStep, setDsarStep] = useState(0)
  const [history, setHistory] = useState<ActivityFeedItem[]>(() => [...consentHistory])

  const handleSavePreferences = () => {
    const prefs: LgpdConsentPreferences = {
      necessary: true,
      analytics,
      legalCommunications,
    }
    setSavedNotice(true)
    onSavePreferences?.(prefs)
    setHistory((prev) => [
      {
        id: `consent-${prev.length + 1}`,
        actor: 'Titular dos Dados',
        action: 'atualizou preferências de privacidade LGPD',
        time: 'Agora',
      },
      ...prev,
    ])
  }

  const handleConfirmDsar = () => {
    setDsarStep(2)
    onSubmitDsar?.(dsarType)
    setHistory((prev) => [
      {
        id: `dsar-${prev.length + 1}`,
        actor: 'Titular dos Dados',
        action: `protocolou requisição DSAR (${dsarType})`,
        time: 'Agora',
      },
      ...prev,
    ])
  }

  return (
    <Region aria-label="Central de Privacidade e LGPD" className={cn('w-full', className)}>
      <Stack space={5}>
        <Card variant="outlined">
          <CardHeader>
            <Box className="flex flex-wrap items-center justify-between gap-3">
              <Inline space={2}>
                <Shield className="size-5 text-am-primary" aria-hidden="true" />
                <Heading level={2} className="text-lg font-semibold">
                  Central de Privacidade e Conformidade LGPD
                </Heading>
              </Inline>
              <Badge tone="primary">
                Lei nº 13.709/2018
              </Badge>
            </Box>
          </CardHeader>
          <CardContent>
            <Stack space={5}>
              <Stack space={3}>
                <Heading level={3} className="text-sm font-semibold">
                  Preferências por finalidade
                </Heading>
                <Switch
                  label="Necessários (segurança, sessão e cumprimento de obrigação legal)"
                  checked
                  disabled
                  hint="Sempre ativo para garantir autenticação e sigilo processual."
                />
                <Switch
                  label="Analíticos (métricas agregadas de desempenho do portal)"
                  checked={analytics}
                  onChange={(event) => {
                    setAnalytics(event.target.checked)
                    setSavedNotice(false)
                  }}
                />
                <Switch
                  label="Comunicações jurídicas (alertas de movimentação e informativos)"
                  checked={legalCommunications}
                  onChange={(event) => {
                    setLegalCommunications(event.target.checked)
                    setSavedNotice(false)
                  }}
                />
                <Inline space={3}>
                  <Button variant="primary" size="sm" onClick={handleSavePreferences}>
                    Salvar preferências
                  </Button>
                </Inline>
                {savedNotice ? (
                  <Alert tone="success" title="Preferências LGPD salvas">
                    <Text variant="body-small">
                      Seu registro de consentimento foi atualizado com sucesso.
                    </Text>
                  </Alert>
                ) : null}
              </Stack>

              <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-4">
                <Stack space={4}>
                  <Heading level={3} className="text-sm font-semibold">
                    Requisição do Titular (DSAR)
                  </Heading>
                  <Stepper
                    steps={DSAR_STEPS}
                    currentStep={dsarStep}
                    ariaLabel="Etapas da requisição do titular"
                  />
                  <Select
                    label="Direito exercido"
                    value={dsarType}
                    onValueChange={(value) => {
                      setDsarType((value as DsarRequestType) ?? 'export')
                      setDsarStep(1)
                    }}
                    options={[
                      { value: 'export', label: 'Exportação / Portabilidade de dados' },
                      { value: 'rectification', label: 'Retificação de dados incompletos' },
                      { value: 'erasure', label: 'Eliminação de dados pessoais' },
                    ]}
                  />
                  <Inline space={2}>
                    <ConfirmDialog
                      title="Confirmar solicitação LGPD (DSAR)"
                      description={
                        dsarType === 'erasure'
                          ? 'A eliminação de dados não essenciais será processada em até 15 dias, respeitando o prazo legal de guarda processual.'
                          : 'Sua solicitação será registrada com protocolo de atendimento ao titular.'
                      }
                      tone={dsarType === 'erasure' ? 'danger' : 'default'}
                      confirmLabel="Protocolar requisição"
                      onConfirm={handleConfirmDsar}
                      trigger={
                        <Button variant="secondary" size="sm">
                          Solicitar {dsarType === 'erasure' ? 'eliminação' : 'atendimento'}
                        </Button>
                      }
                    />
                  </Inline>
                </Stack>
              </Box>

              <Stack space={2}>
                <Heading level={3} className="text-sm font-semibold">
                  Registro de Consentimento e Requisições
                </Heading>
                <ActivityFeed
                  items={history}
                  label="Histórico de consentimento LGPD"
                  emptyMessage="Nenhum registro de consentimento ainda."
                />
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Region>
  )
}

export interface JurisprudenceRecord {
  id: string
  tribunal: string
  code: string
  title: string
  summary: string
  formattedCitation: string
  href?: string
}

export interface JurisprudenceSearchProps {
  precedents: readonly JurisprudenceRecord[]
  /** Optional AI-assisted draft clause revision tied to the selected precedent. */
  draftReview?: {
    title: string
    before: string
    after: string
  }
  onAcceptDraft?: () => void
  onRejectDraft?: () => void
  className?: string
}

/**
 * Jurisprudence and precedent search with Combobox lookup, CitationBadge,
 * formatted citation CopyButton, and optional DiffViewer draft review.
 */
export function JurisprudenceSearch({
  precedents,
  draftReview,
  onAcceptDraft,
  onRejectDraft,
  className,
}: JurisprudenceSearchProps) {
  const [selectedId, setSelectedId] = useState(precedents[0]?.id ?? '')
  const [draftStatus, setDraftStatus] = useState<'pending' | 'accepted' | 'rejected'>('pending')

  const options: ComboboxOption[] = useMemo(
    () =>
      precedents.map((item) => ({
        value: item.id,
        label: `${item.tribunal} • ${item.code}`,
        description: item.title,
      })),
    [precedents],
  )

  const selected = useMemo(
    () => precedents.find((item) => item.id === selectedId) ?? precedents[0],
    [precedents, selectedId],
  )

  return (
    <Region aria-label="Pesquisa de jurisprudência e revisão assistida" className={cn('w-full', className)}>
      <Stack space={5}>
        <Card variant="outlined">
          <CardHeader>
            <Inline space={2}>
              <BookOpen className="size-5 text-am-primary" aria-hidden="true" />
              <Heading level={2} className="text-lg font-semibold">
                Pesquisa de Precedentes e Súmulas
              </Heading>
            </Inline>
          </CardHeader>
          <CardContent>
            <Stack space={4}>
              <Combobox
                label="Buscar súmula, tema repetitivo ou acórdão"
                options={options}
                value={selectedId}
                onValueChange={setSelectedId}
                placeholder="Digite o tema ou tribunal..."
              />

              {selected ? (
                <Article
                  aria-label={selected.code}
                  className="rounded-am-md border border-am-border bg-am-surface-muted p-4"
                >
                  <Stack space={3}>
                    <Box className="flex flex-wrap items-center justify-between gap-2">
                      <CitationBadge
                        index={selected.tribunal}
                        label={selected.code}
                        href={selected.href}
                        active
                      />
                      <CopyButton
                        value={selected.formattedCitation}
                        label="Copiar citação"
                        copiedLabel="Citação copiada"
                      />
                    </Box>
                    <Heading level={3} className="text-sm font-semibold">
                      {selected.title}
                    </Heading>
                    <Text variant="body-small" className="text-am-muted">
                      {selected.summary}
                    </Text>
                  </Stack>
                </Article>
              ) : null}

              {precedents.length > 1 ? (
                <List className="flex flex-wrap gap-2">
                  {precedents.map((item) => (
                    <ListItem key={item.id}>
                      <CitationBadge
                        index={item.tribunal}
                        label={item.code}
                        active={item.id === selected?.id}
                        onClick={() => setSelectedId(item.id)}
                      />
                    </ListItem>
                  ))}
                </List>
              ) : null}
            </Stack>
          </CardContent>
        </Card>

        {draftReview ? (
          <DiffViewer
            title={draftReview.title}
            before={draftReview.before}
            after={draftReview.after}
            beforeLabel="Minuta atual"
            afterLabel="Sugestão com precedente vinculado"
            status={draftStatus}
            onAccept={() => {
              setDraftStatus('accepted')
              onAcceptDraft?.()
            }}
            onReject={() => {
              setDraftStatus('rejected')
              onRejectDraft?.()
            }}
          />
        ) : null}
      </Stack>
    </Region>
  )
}
