import { Ban, CheckCircle2, Lock, MessageCircle, ShieldAlert } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { Link } from '../../components/link/link'
import { Select } from '../../components/select/select'
import { Switch } from '../../components/switch/switch'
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

export type MatrixPriority = 'P1' | 'P2' | 'P3'
export type CrmVerdict = 'GO' | 'NURTURE' | 'NO-GO'
export type DossierEvidenceTag = 'fato' | 'hipótese' | 'a confirmar'

export interface DossierCardItem {
  id: string
  pillar: string
  title: string
  summary: string
  tag: DossierEvidenceTag
}

export interface WhatsAppCadenceStep {
  id: string
  stepLabel: string
  channelNote: string
  messageTemplate: string
  sent?: boolean
}

export interface CrmLeadRecord {
  id: string
  companyName: string
  segment: string
  city: string
  whatsappNumber: string
  /** 0-6 Matrix score used for priority curation. */
  matrixScore: number
  priority: MatrixPriority
  verdict: CrmVerdict
  /** Separate qualification score (0-100) and letter grade. */
  score: number
  grade: 'A' | 'B' | 'C' | 'D'
  /** LGPD opt-out flag (`nao-contatar`) that blocks outreach. */
  naoContatar: boolean
  dossier: readonly DossierCardItem[]
  cadence: readonly WhatsAppCadenceStep[]
}

export interface OpalaCrmWorkspaceProps {
  /** Leads available in the 4P curation workspace. */
  leads: readonly CrmLeadRecord[]
  /** Initial selected lead ID. */
  defaultLeadId?: string
  /** Callback invoked when a lead is updated (matrix, verdict, or opt-out). */
  onLeadUpdate?: (lead: CrmLeadRecord) => void
  className?: string
}

const verdictMeta: Record<CrmVerdict, { tone: 'success' | 'warning' | 'danger'; label: string }> = {
  GO: { tone: 'success', label: 'GO' },
  NURTURE: { tone: 'warning', label: 'NURTURE' },
  'NO-GO': { tone: 'danger', label: 'NO-GO' },
}

const priorityMeta: Record<MatrixPriority, { tone: 'primary' | 'neutral' | 'warning' }> = {
  P1: { tone: 'primary' },
  P2: { tone: 'warning' },
  P3: { tone: 'neutral' },
}

const dossierTagMeta: Record<
  DossierEvidenceTag,
  { label: string; tone: 'success' | 'warning' | 'neutral' }
> = {
  fato: { label: '[fato]', tone: 'success' },
  hipótese: { label: '[hipótese]', tone: 'warning' },
  'a confirmar': { label: '[a confirmar]', tone: 'neutral' },
}

function matrixScoreToPriority(score: number): MatrixPriority {
  if (score >= 5) return 'P1'
  if (score >= 3) return 'P2'
  return 'P3'
}

/**
 * 4P commercial curation workspace (`app-crm`) with 0-6 Matrix selector (`P1/P2/P3`),
 * `GO/NURTURE/NO-GO` verdict, separated Score/Grade, LGPD `nao-contatar` lock,
 * `[fato]/[hipótese]/[a confirmar]` dossier cards, and consultative WhatsApp cadence.
 */
export function OpalaCrmWorkspace({
  leads,
  defaultLeadId,
  onLeadUpdate,
  className,
}: OpalaCrmWorkspaceProps) {
  const [leadList, setLeadList] = useState<CrmLeadRecord[]>([...leads])
  const [selectedLeadId, setSelectedLeadId] = useState<string>(defaultLeadId ?? leads[0]?.id ?? '')

  const activeLead = useMemo(
    () => leadList.find((lead) => lead.id === selectedLeadId) ?? leadList[0],
    [leadList, selectedLeadId],
  )

  const updateActiveLead = (updater: (lead: CrmLeadRecord) => CrmLeadRecord) => {
    if (!activeLead) return
    const updated = updater(activeLead)
    setLeadList((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
    onLeadUpdate?.(updated)
  }

  if (!activeLead) {
    return null
  }

  const verdictInfo = verdictMeta[activeLead.verdict]
  const priorityInfo = priorityMeta[activeLead.priority]

  return (
    <Region aria-label="Workspace CRM e Curadoria 4P Opala" className={cn('w-full', className)}>
      <Grid columns={1} space={6} className="lg:grid-cols-12 lg:items-start">
        {/* Lead Selector Sidebar */}
        <Card className="lg:col-span-4">
          <Card.Content className="p-4">
            <Stack space={3}>
              <Heading level={2} className="text-base font-semibold text-am-foreground">
                Leads em Curadoria 4P
              </Heading>
              <List className="space-y-2">
                {leadList.map((lead) => {
                  const isSelected = lead.id === activeLead.id
                  return (
                    <ListItem key={lead.id}>
                      <Button
                        variant={isSelected ? 'primary' : 'secondary'}
                        size="md"
                        aria-pressed={isSelected}
                        className="w-full justify-between text-left"
                        onClick={() => setSelectedLeadId(lead.id)}
                      >
                        <Span className="truncate font-medium">{lead.companyName}</Span>
                        <Inline space={1.5} align="center">
                          {lead.naoContatar ? (
                            <Badge tone="danger">nao-contatar</Badge>
                          ) : (
                            <Badge tone={priorityMeta[lead.priority].tone}>{lead.priority}</Badge>
                          )}
                        </Inline>
                      </Button>
                    </ListItem>
                  )
                })}
              </List>
            </Stack>
          </Card.Content>
        </Card>

        {/* Active Lead Curation Workspace */}
        <Stack space={5} className="lg:col-span-8">
          {/* Header with Priority, Verdict, Score/Grade & LGPD Lock */}
          <Card>
            <Card.Content className="p-5">
              <Stack space={4}>
                <Inline space={3} align="start" className="w-full justify-between" wrap>
                  <Stack space={1}>
                    <Heading level={1} className="text-xl font-bold text-am-foreground">
                      {activeLead.companyName}
                    </Heading>
                    <Text variant="caption" className="text-am-muted">
                      {activeLead.segment} • {activeLead.city}
                    </Text>
                  </Stack>

                  <Inline space={2} align="center" wrap>
                    <Badge tone={priorityInfo.tone}>
                      Matriz {activeLead.matrixScore}/6 ({activeLead.priority})
                    </Badge>
                    <Badge tone={verdictInfo.tone} appearance="solid">
                      {verdictInfo.label}
                    </Badge>
                    <Badge tone="neutral">
                      Score {activeLead.score} • Grade {activeLead.grade}
                    </Badge>
                  </Inline>
                </Inline>

                {activeLead.naoContatar ? (
                  <Alert tone="danger" title="Bloqueio LGPD ativo: nao-contatar">
                    Este lead solicitou opt-out. Envios pelo WhatsApp e ações de cadência estão
                    bloqueados.
                  </Alert>
                ) : null}

                {/* Controls: 0-6 Matrix, Verdict, nao-contatar toggle */}
                <Grid columns={1} space={4} className="sm:grid-cols-3">
                  <Select
                    label="Matriz 0–6 (Prioridade)"
                    value={String(activeLead.matrixScore)}
                    options={[0, 1, 2, 3, 4, 5, 6].map((num) => ({
                      value: String(num),
                      label: `${num}/6 — ${matrixScoreToPriority(num)}`,
                    }))}
                    onValueChange={(val) => {
                      if (!val) return
                      const nextScore = Number(val)
                      updateActiveLead((lead) => ({
                        ...lead,
                        matrixScore: nextScore,
                        priority: matrixScoreToPriority(nextScore),
                      }))
                    }}
                  />

                  <Select
                    label="Veredito 4P"
                    value={activeLead.verdict}
                    options={[
                      { value: 'GO', label: 'GO' },
                      { value: 'NURTURE', label: 'NURTURE' },
                      { value: 'NO-GO', label: 'NO-GO' },
                    ]}
                    onValueChange={(val) => {
                      if (!val) return
                      updateActiveLead((lead) => ({
                        ...lead,
                        verdict: val as CrmVerdict,
                      }))
                    }}
                  />

                  <Box className="flex items-end pb-1">
                    <Switch
                      label="Bloqueio nao-contatar (LGPD)"
                      checked={activeLead.naoContatar}
                      onChange={(e) =>
                        updateActiveLead((lead) => ({
                          ...lead,
                          naoContatar: e.target.checked,
                        }))
                      }
                    />
                  </Box>
                </Grid>
              </Stack>
            </Card.Content>
          </Card>

          {/* Dossier Cards with [fato] / [hipótese] / [a confirmar] */}
          <Card>
            <Card.Content className="p-5">
              <Stack space={4}>
                <Heading level={2} className="text-lg font-semibold text-am-foreground">
                  Dossiê 4P & Evidências
                </Heading>
                <Grid columns={1} space={3} className="sm:grid-cols-2">
                  {activeLead.dossier.map((item) => {
                    const tagMeta = dossierTagMeta[item.tag]
                    return (
                      <Article
                        key={item.id}
                        className="rounded-am-md border border-am-border bg-am-surface-muted p-4"
                      >
                        <Stack space={2}>
                          <Inline space={2} align="center" className="w-full justify-between">
                            <Text variant="caption" className="font-semibold text-am-muted">
                              {item.pillar}
                            </Text>
                            <Badge tone={tagMeta.tone}>{tagMeta.label}</Badge>
                          </Inline>
                          <Heading level={3} className="text-sm font-semibold text-am-foreground">
                            {item.title}
                          </Heading>
                          <Text variant="caption" className="text-am-muted">
                            {item.summary}
                          </Text>
                        </Stack>
                      </Article>
                    )
                  })}
                </Grid>
              </Stack>
            </Card.Content>
          </Card>

          {/* Consultative WhatsApp Cadence */}
          <Card>
            <Card.Content className="p-5">
              <Stack space={4}>
                <Inline space={2} align="center" className="w-full justify-between" wrap>
                  <Inline space={2} align="center">
                    {activeLead.naoContatar ? (
                      <Lock aria-hidden="true" className="size-5 text-am-danger" />
                    ) : (
                      <MessageCircle aria-hidden="true" className="size-5 text-am-primary" />
                    )}
                    <Heading level={2} className="text-lg font-semibold text-am-foreground">
                      Cadência Consultiva no WhatsApp
                    </Heading>
                  </Inline>
                  {activeLead.naoContatar ? (
                    <Badge tone="danger">
                      <Ban aria-hidden="true" className="size-3" />
                      Bloqueado (nao-contatar)
                    </Badge>
                  ) : null}
                </Inline>

                <List className="space-y-3">
                  {activeLead.cadence.map((step) => {
                    const digits = activeLead.whatsappNumber.replace(/\D/g, '')
                    const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(step.messageTemplate)}`

                    return (
                      <ListItem
                        key={step.id}
                        className="rounded-am-md border border-am-border bg-am-surface-muted p-4"
                      >
                        <Stack space={2.5}>
                          <Inline space={2} align="center" className="w-full justify-between" wrap>
                            <Inline space={2} align="center">
                              <Text className="text-sm font-semibold text-am-foreground">
                                {step.stepLabel}
                              </Text>
                              <Badge tone={step.sent ? 'success' : 'neutral'}>
                                {step.sent ? (
                                  <Inline space={1} align="center">
                                    <CheckCircle2 aria-hidden="true" className="size-3" />
                                    <Span>Enviado</Span>
                                  </Inline>
                                ) : (
                                  step.channelNote
                                )}
                              </Badge>
                            </Inline>
                          </Inline>

                          <Text variant="caption" className="text-am-foreground">
                            {step.messageTemplate}
                          </Text>

                          {activeLead.naoContatar ? (
                            <Inline space={1.5} align="center" className="text-xs text-am-danger">
                              <ShieldAlert aria-hidden="true" className="size-4" />
                              <Span>Envio bloqueado pelo opt-out nao-contatar.</Span>
                            </Inline>
                          ) : (
                            <Inline space={2} wrap>
                              <CopyButton
                                value={step.messageTemplate}
                                label="Copiar mensagem"
                                copiedLabel="Copiada"
                                variant="secondary"
                                size="sm"
                              />
                              <Link
                                href={waUrl}
                                external
                                className="inline-flex min-h-8 items-center gap-1.5 rounded-am-md bg-am-primary px-3 py-1.5 text-xs font-semibold text-am-primary-fg no-underline hover:bg-am-primary-hover"
                              >
                                <MessageCircle aria-hidden="true" className="size-3.5" />
                                <Span>Abrir no WhatsApp</Span>
                              </Link>
                            </Inline>
                          )}
                        </Stack>
                      </ListItem>
                    )
                  })}
                </List>
              </Stack>
            </Card.Content>
          </Card>
        </Stack>
      </Grid>
    </Region>
  )
}
