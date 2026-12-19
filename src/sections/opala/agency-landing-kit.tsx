import { CheckCircle2, MessageCircle, Sparkles, TrendingUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { Input } from '../../components/input/input'
import { Link } from '../../components/link/link'
import { Select } from '../../components/select/select'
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

export interface PortfolioCase {
  id: string
  segment: string
  clientName: string
  summary: string
  outcomeMetric: string
}

export interface MvpTier {
  id: string
  name: string
  price: string
  deliveryWindow: string
  description: string
  features: readonly string[]
  recommended?: boolean
}

export interface LocalProofItem {
  id: string
  businessName: string
  city: string
  quote: string
  resultBadge: string
}

export interface AgencyLandingKitProps {
  /** Agency headline rendered at the top of the landing kit. */
  headline?: string
  /** Supporting subtitle explaining local MVP consulting. */
  subheadline?: string
  /** Segment portfolio cases (e.g. Farmácia, Depósito, Pizzaria, Estética). */
  portfolioCases: readonly PortfolioCase[]
  /** MVP tier comparison plans. */
  tiers: readonly MvpTier[]
  /** Local proof testimonials and outcomes. */
  localProofs: readonly LocalProofItem[]
  /** Agency WhatsApp number (digits with country code). */
  whatsappNumber: string
  className?: string
}

/**
 * Institutional consulting landing kit (`landing-opala`) featuring segment portfolio
 * showcase, MVP tier comparison, local proof, and WhatsApp pre-qualification.
 */
export function AgencyLandingKit({
  headline = 'MVPs locais que transformam visitas em pedidos no WhatsApp',
  subheadline = 'Catálogos rápidos, SEO local e gestão enxuta para farmácias, depósitos, pizzarias e clínicas.',
  portfolioCases,
  tiers,
  localProofs,
  whatsappNumber,
  className,
}: AgencyLandingKitProps) {
  const segments = useMemo(
    () => ['Todos', ...Array.from(new Set(portfolioCases.map((item) => item.segment)))],
    [portfolioCases],
  )
  const [activeSegment, setActiveSegment] = useState<string>('Todos')

  // Pre-qualification state
  const [businessName, setBusinessName] = useState('')
  const [leadSegment, setLeadSegment] = useState<string>(portfolioCases[0]?.segment ?? 'Farmácia')
  const [mainGoal, setMainGoal] = useState('')
  const [selectedTier, setSelectedTier] = useState<string>(tiers[0]?.name ?? '')

  const visibleCases = useMemo(() => {
    if (activeSegment === 'Todos') return portfolioCases
    return portfolioCases.filter((item) => item.segment === activeSegment)
  }, [portfolioCases, activeSegment])

  const preQualificationMessage = useMemo(() => {
    const company = businessName.trim() || 'Minha empresa'
    const goal = mainGoal.trim() || 'Estruturar catálogo digital e conversão no WhatsApp'
    const tierLine = selectedTier ? `\nPlano de interesse: ${selectedTier}` : ''
    return `Olá, Opala Consultoria! Sou da *${company}* (segmento: ${leadSegment}).${tierLine}\nObjetivo principal: ${goal}\nGostaria de agendar um diagnóstico rápido.`
  }, [businessName, leadSegment, mainGoal, selectedTier])

  const whatsappHref = useMemo(() => {
    const digits = whatsappNumber.replace(/\D/g, '')
    return `https://wa.me/${digits}?text=${encodeURIComponent(preQualificationMessage)}`
  }, [whatsappNumber, preQualificationMessage])

  const segmentOptions = useMemo(
    () =>
      segments.filter((s) => s !== 'Todos').map((segment) => ({ value: segment, label: segment })),
    [segments],
  )

  return (
    <Region
      aria-label="Landing institucional de consultoria local Opala"
      className={cn('w-full', className)}
    >
      <Stack space={8}>
        {/* Hero Banner */}
        <Box className="rounded-am-lg border border-am-border bg-am-surface p-6 shadow-am-sm">
          <Stack space={3}>
            <Badge tone="primary" className="w-fit">
              Opala Consultoria • MVPs Locais
            </Badge>
            <Heading level={1} className="text-2xl font-bold text-am-foreground sm:text-3xl">
              {headline}
            </Heading>
            <Text className="max-w-2xl text-base text-am-muted">{subheadline}</Text>
          </Stack>
        </Box>

        {/* Segment Portfolio Showcase */}
        <Stack space={4}>
          <Inline space={3} align="center" className="w-full justify-between" wrap>
            <Heading level={2} className="text-xl font-semibold text-am-foreground">
              Portfólio por Segmento
            </Heading>
            <Inline space={2} wrap role="group" aria-label="Filtrar portfólio por segmento">
              {segments.map((segment) => {
                const isActive = activeSegment === segment
                return (
                  <Button
                    key={segment}
                    variant={isActive ? 'primary' : 'secondary'}
                    size="sm"
                    aria-pressed={isActive}
                    onClick={() => setActiveSegment(segment)}
                  >
                    {segment}
                  </Button>
                )
              })}
            </Inline>
          </Inline>

          <Grid columns={1} space={4} className="sm:grid-cols-2 lg:grid-cols-4">
            {visibleCases.map((item) => (
              <Article
                key={item.id}
                className="flex flex-col justify-between rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-sm"
              >
                <Stack space={2}>
                  <Badge tone="neutral" className="w-fit">
                    {item.segment}
                  </Badge>
                  <Heading level={3} className="text-base font-semibold text-am-foreground">
                    {item.clientName}
                  </Heading>
                  <Text variant="caption" className="text-am-muted">
                    {item.summary}
                  </Text>
                </Stack>
                <Box className="mt-4 border-t border-am-border pt-3">
                  <Inline
                    space={1.5}
                    align="center"
                    className="text-xs font-semibold text-am-success"
                  >
                    <TrendingUp aria-hidden="true" className="size-3.5" />
                    <Span>{item.outcomeMetric}</Span>
                  </Inline>
                </Box>
              </Article>
            ))}
          </Grid>
        </Stack>

        {/* MVP Tier Comparison */}
        <Stack space={4}>
          <Heading level={2} className="text-xl font-semibold text-am-foreground">
            Comparativo de Planos MVP
          </Heading>
          <Grid columns={1} space={4} className="lg:grid-cols-3">
            {tiers.map((tier) => (
              <Card
                key={tier.id}
                className={cn(
                  'h-full justify-between',
                  tier.recommended && 'border-am-primary ring-1 ring-am-primary',
                )}
              >
                <Card.Content className="flex h-full flex-col justify-between gap-5 p-5">
                  <Stack space={3}>
                    <Inline space={2} align="center" className="w-full justify-between">
                      <Heading level={3} className="text-lg font-semibold text-am-foreground">
                        {tier.name}
                      </Heading>
                      {tier.recommended ? (
                        <Badge tone="primary" appearance="solid">
                          <Sparkles aria-hidden="true" className="size-3" />
                          Recomendado
                        </Badge>
                      ) : null}
                    </Inline>

                    <Stack space={0.5}>
                      <Text className="text-2xl font-bold text-am-foreground">{tier.price}</Text>
                      <Text variant="caption" className="text-am-muted">
                        Entrega: {tier.deliveryWindow}
                      </Text>
                    </Stack>

                    <Text variant="caption" className="text-am-muted">
                      {tier.description}
                    </Text>

                    <List className="space-y-2 pt-1">
                      {tier.features.map((feature) => (
                        <ListItem
                          key={feature}
                          className="flex items-start gap-2 text-sm text-am-foreground"
                        >
                          <CheckCircle2
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0 text-am-success"
                          />
                          <Span>{feature}</Span>
                        </ListItem>
                      ))}
                    </List>
                  </Stack>

                  <Button
                    variant={tier.recommended ? 'primary' : 'secondary'}
                    size="md"
                    className="w-full"
                    onClick={() => setSelectedTier(tier.name)}
                  >
                    {selectedTier === tier.name
                      ? 'Selecionado na qualificação'
                      : `Escolher ${tier.name}`}
                  </Button>
                </Card.Content>
              </Card>
            ))}
          </Grid>
        </Stack>

        {/* Local Proof & WhatsApp Pre-Qualification */}
        <Grid columns={1} space={6} className="lg:grid-cols-12">
          <Stack space={4} className="lg:col-span-6">
            <Heading level={2} className="text-xl font-semibold text-am-foreground">
              Prova Local
            </Heading>
            <Stack space={3}>
              {localProofs.map((proof) => (
                <Article
                  key={proof.id}
                  className="rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-sm"
                >
                  <Stack space={2}>
                    <Inline space={2} align="center" className="w-full justify-between" wrap>
                      <Text className="text-sm font-semibold text-am-foreground">
                        {proof.businessName} • {proof.city}
                      </Text>
                      <Badge tone="success">{proof.resultBadge}</Badge>
                    </Inline>
                    <Text variant="caption" className="text-am-muted">
                      “{proof.quote}”
                    </Text>
                  </Stack>
                </Article>
              ))}
            </Stack>
          </Stack>

          <Card className="lg:col-span-6">
            <Card.Content className="p-5">
              <Stack space={4}>
                <Heading level={2} className="text-xl font-semibold text-am-foreground">
                  Pré-qualificação rápida via WhatsApp
                </Heading>

                <Input
                  label="Nome do negócio"
                  placeholder="Ex.: Farma Naldo, Depósito Ebenezer..."
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />

                {segmentOptions.length > 0 ? (
                  <Select
                    label="Segmento"
                    options={segmentOptions}
                    value={leadSegment}
                    onValueChange={(val) => {
                      if (val) setLeadSegment(val)
                    }}
                  />
                ) : null}

                <Input
                  label="Principal objetivo"
                  placeholder="Ex.: Receber pedidos organizados no WhatsApp"
                  value={mainGoal}
                  onChange={(e) => setMainGoal(e.target.value)}
                />

                <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-3">
                  <Text variant="caption" className="whitespace-pre-line text-am-foreground">
                    {preQualificationMessage}
                  </Text>
                </Box>

                <Inline space={2} wrap>
                  <CopyButton
                    value={preQualificationMessage}
                    label="Copiar resumo"
                    copiedLabel="Resumo copiado"
                    variant="secondary"
                    size="md"
                  />
                  <Link
                    href={whatsappHref}
                    external
                    className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-am-md bg-am-primary px-4 py-2 text-sm font-semibold text-am-primary-fg no-underline hover:bg-am-primary-hover"
                  >
                    <MessageCircle aria-hidden="true" className="size-4" />
                    <Span>Iniciar conversa no WhatsApp</Span>
                  </Link>
                </Inline>
              </Stack>
            </Card.Content>
          </Card>
        </Grid>
      </Stack>
    </Region>
  )
}
