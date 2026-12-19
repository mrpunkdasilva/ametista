import { useMemo, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  AwardIcon,
  BuildingIcon,
  CalendarIcon,
  CarIcon,
  CheckCircleIcon,
  HeartIcon,
  HeartPulseIcon,
  HomeIcon,
  Icon,
  PiggyBankIcon,
  SearchIcon,
  ShieldCheckIcon,
  type IconComponent,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Select, type SelectOption } from '../../components/select/select'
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

export type InsuranceCategory =
  | 'auto'
  | 'life'
  | 'home'
  | 'business'
  | 'consortium'
  | 'health'

export type DeductibleTier = 'reduced' | 'standard' | 'increased'

export interface InsurerQuotePlan {
  id: string
  insurerName: string
  planName: string
  category: InsuranceCategory
  /** Annual premium for insurance plans, or total credit letter target for consortium when monthlyFee is not used. */
  annualPremium: number
  /** Insured coverage limit (or credit letter value for consortium). */
  coverageLimit: number
  /** Standard deductible amount in BRL (0 for life/health/consortium). */
  deductibleAmount: number
  /** Highlighted coverages included in the plan. */
  coverages: readonly string[]
  /** Optional SUSEP/ANS registration or rating label (e.g. "4.9 • 24h"). */
  insurerRating?: string
  /** Optional consortium metadata. */
  consortiumDetails?: {
    termMonths: number
    adminFeePercent: number
    monthlyInstallment: number
  }
  /** Optional interest rate (%) applied above 6 installments. Defaults to 0 (interest-free). */
  installmentInterestPercent?: number
  /** Marks the quote as recommended / best value. */
  recommended?: boolean
  /** Optional badge note (e.g. "Assistência 24h + Guincho ilimitado"). */
  highlightNote?: string
}

export interface SelectedQuotePayload {
  quote: InsurerQuotePlan
  deductibleTier: DeductibleTier
  installments: number
  finalPremium: number
  installmentValue: number
}

export interface MultiInsurerQuoteProps {
  quotes: readonly InsurerQuotePlan[]
  title?: string
  subtitle?: string
  defaultCategory?: InsuranceCategory | 'all'
  defaultDeductibleTier?: DeductibleTier
  defaultInstallments?: number
  selectedQuoteId?: string | null
  onSelectQuote?: (payload: SelectedQuotePayload) => void
  className?: string
}

const categoryLabels: Record<InsuranceCategory, string> = {
  auto: 'Auto',
  life: 'Vida',
  home: 'Residencial',
  business: 'Empresarial',
  consortium: 'Consórcio',
  health: 'Plano de Saúde',
}

const categoryIcons: Record<InsuranceCategory, IconComponent> = {
  auto: CarIcon,
  life: HeartIcon,
  home: HomeIcon,
  business: BuildingIcon,
  consortium: PiggyBankIcon,
  health: HeartPulseIcon,
}

const deductibleTierMeta: Record<
  DeductibleTier,
  { label: string; premiumFactor: number; deductibleFactor: number }
> = {
  reduced: { label: 'Franquia Reduzida (50%)', premiumFactor: 1.12, deductibleFactor: 0.5 },
  standard: { label: 'Franquia Normal (100%)', premiumFactor: 1, deductibleFactor: 1 },
  increased: { label: 'Franquia Majorada (150%)', premiumFactor: 0.88, deductibleFactor: 1.5 },
}

const deductibleOptions: SelectOption[] = [
  { value: 'reduced', label: deductibleTierMeta.reduced.label },
  { value: 'standard', label: deductibleTierMeta.standard.label },
  { value: 'increased', label: deductibleTierMeta.increased.label },
]

const installmentOptions: SelectOption[] = [
  { value: '1', label: '1x à vista (sem juros)' },
  { value: '3', label: '3x sem juros' },
  { value: '6', label: '6x sem juros' },
  { value: '10', label: '10x mensais' },
  { value: '12', label: '12x mensais' },
]

function formatBrl(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

function computeAdjustedQuote(
  quote: InsurerQuotePlan,
  tier: DeductibleTier,
  installments: number,
) {
  if (quote.category === 'consortium' && quote.consortiumDetails) {
    return {
      finalPremium: quote.consortiumDetails.monthlyInstallment * quote.consortiumDetails.termMonths,
      adjustedDeductible: 0,
      installmentValue: quote.consortiumDetails.monthlyInstallment,
    }
  }

  const tierMeta = deductibleTierMeta[tier]
  const appliesDeductible = quote.deductibleAmount > 0
  const adjustedPremium = quote.annualPremium * (appliesDeductible ? tierMeta.premiumFactor : 1)
  const adjustedDeductible = quote.deductibleAmount * tierMeta.deductibleFactor

  const hasInterest = installments > 6 && (quote.installmentInterestPercent ?? 0) > 0
  const interestFactor = hasInterest ? 1 + (quote.installmentInterestPercent ?? 0) / 100 : 1
  const totalWithInterest = adjustedPremium * interestFactor

  return {
    finalPremium: totalWithInterest,
    adjustedDeductible,
    installmentValue: totalWithInterest / Math.max(1, installments),
  }
}

/**
 * Multi-insurer comparative quote section supporting Auto, Life, Home,
 * Business, Consortium, and Health plans with deductible and installment controls.
 */
export function MultiInsurerQuote({
  quotes,
  title = 'Cotador Multicalculo de Seguros & Consórcios',
  subtitle = 'Compare seguradoras, coberturas, franquias e condições de parcelamento em tempo real.',
  defaultCategory = 'all',
  defaultDeductibleTier = 'standard',
  defaultInstallments = 12,
  selectedQuoteId: controlledSelectedId,
  onSelectQuote,
  className,
}: MultiInsurerQuoteProps) {
  const [selectedCategory, setSelectedCategory] = useState<InsuranceCategory | 'all'>(
    defaultCategory,
  )
  const [deductibleTier, setDeductibleTier] = useState<DeductibleTier>(defaultDeductibleTier)
  const [installments, setInstallments] = useState<number>(defaultInstallments)
  const [searchQuery, setSearchQuery] = useState('')
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null)

  const activeSelectedId =
    controlledSelectedId !== undefined ? controlledSelectedId : internalSelectedId

  const availableCategories = useMemo(() => {
    const present = new Set(quotes.map((q) => q.category))
    return (Object.keys(categoryLabels) as InsuranceCategory[]).filter((cat) => present.has(cat))
  }, [quotes])

  const filteredQuotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return quotes.filter((quote) => {
      if (selectedCategory !== 'all' && quote.category !== selectedCategory) {
        return false
      }
      if (!query) return true
      const haystack = [
        quote.insurerName,
        quote.planName,
        categoryLabels[quote.category],
        ...quote.coverages,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(query)
    })
  }, [quotes, selectedCategory, searchQuery])

  const handleSelectQuote = (quote: InsurerQuotePlan) => {
    if (controlledSelectedId === undefined) {
      setInternalSelectedId(quote.id)
    }
    const { finalPremium, installmentValue } = computeAdjustedQuote(
      quote,
      deductibleTier,
      installments,
    )
    onSelectQuote?.({
      quote,
      deductibleTier,
      installments,
      finalPremium,
      installmentValue,
    })
  }

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={6}>
        <Stack space={1}>
          <Heading level={2} variant="title-2">
            {title}
          </Heading>
          <Text variant="body-small" color="muted">
            {subtitle}
          </Text>
        </Stack>

        <Box className="rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-sm">
          <Stack space={4}>
            <Box role="group" aria-label="Ramo do seguro" className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={selectedCategory === 'all' ? 'primary' : 'secondary'}
                aria-pressed={selectedCategory === 'all'}
                onClick={() => setSelectedCategory('all')}
              >
                Todos os ramos
              </Button>
              {availableCategories.map((category) => {
                const CategoryIcon = categoryIcons[category]
                return (
                  <Button
                    key={category}
                    size="sm"
                    variant={selectedCategory === category ? 'primary' : 'secondary'}
                    aria-pressed={selectedCategory === category}
                    onClick={() => setSelectedCategory(category)}
                    startIcon={<Icon icon={CategoryIcon} size="sm" />}
                  >
                    {categoryLabels[category]}
                  </Button>
                )
              })}
            </Box>

            <Grid columns={{ mobile: 1, tablet: 3 }} space={3}>
              <Input
                label="Buscar seguradora ou cobertura"
                placeholder="Ex.: Porto, guincho, carta de crédito..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                prefix={<Icon icon={SearchIcon} size="sm" tone="muted" />}
              />
              <Select
                label="Perfil de franquia"
                options={deductibleOptions}
                value={deductibleTier}
                onValueChange={(value) => {
                  if (value === 'reduced' || value === 'standard' || value === 'increased') {
                    setDeductibleTier(value)
                  }
                }}
              />
              <Select
                label="Parcelamento"
                options={installmentOptions}
                value={String(installments)}
                onValueChange={(value) => {
                  const parsed = Number(value)
                  if (Number.isFinite(parsed) && parsed > 0) {
                    setInstallments(parsed)
                  }
                }}
              />
            </Grid>
          </Stack>
        </Box>

        {filteredQuotes.length === 0 ? (
          <EmptyState
            title="Nenhuma cotação encontrada"
            description="Ajuste o ramo, termo de busca ou perfil de franquia para visualizar opções disponíveis."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSelectedCategory('all')
                  setSearchQuery('')
                }}
              >
                Limpar filtros
              </Button>
            }
          />
        ) : (
          <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
            {filteredQuotes.map((quote) => {
              const CategoryIcon = categoryIcons[quote.category]
              const isSelected = activeSelectedId === quote.id
              const { finalPremium, adjustedDeductible, installmentValue } = computeAdjustedQuote(
                quote,
                deductibleTier,
                installments,
              )
              const isConsortium = quote.category === 'consortium' && Boolean(quote.consortiumDetails)

              return (
                <Article
                  key={quote.id}
                  background="surface"
                  radius="lg"
                  border
                  padding={5}
                  className={cn(
                    'flex flex-col justify-between gap-4 shadow-am-sm transition-colors',
                    isSelected && 'border-am-primary ring-2 ring-am-primary/20',
                    quote.recommended && !isSelected && 'border-am-primary/60',
                  )}
                >
                  <Stack space={4}>
                    <Inline space={2} align="center" className="justify-between">
                      <Inline space={2} align="center">
                        <Box className="flex size-9 items-center justify-center rounded-am-md bg-am-surface-muted text-am-primary">
                          <Icon icon={CategoryIcon} size="md" />
                        </Box>
                        <Stack space={0}>
                          <Text variant="caption" color="muted" className="font-medium">
                            {quote.insurerName}
                          </Text>
                          <Heading level={3} variant="title-3">
                            {quote.planName}
                          </Heading>
                        </Stack>
                      </Inline>

                      {quote.recommended ? (
                        <Badge tone="primary">
                          <Icon icon={AwardIcon} size="xs" />
                          <Span>Recomendado</Span>
                        </Badge>
                      ) : (
                        <Badge tone="neutral">{categoryLabels[quote.category]}</Badge>
                      )}
                    </Inline>

                    <Box className="rounded-am-md bg-am-surface-muted p-3">
                      <Stack space={1}>
                        {isConsortium && quote.consortiumDetails ? (
                          <>
                            <Text variant="caption" color="muted">
                              Parcela mensal ({quote.consortiumDetails.termMonths}x)
                            </Text>
                            <Text variant="body" className="text-xl font-bold text-am-primary">
                              {formatBrl(quote.consortiumDetails.monthlyInstallment)}
                              <Span className="text-xs font-normal text-am-muted"> /mês</Span>
                            </Text>
                            <Text variant="caption" color="muted">
                              Carta de crédito: {formatBrl(quote.coverageLimit)} • Taxa adm.{' '}
                              {quote.consortiumDetails.adminFeePercent}%
                            </Text>
                          </>
                        ) : (
                          <>
                            <Text variant="caption" color="muted">
                              {installments === 1
                                ? 'Prêmio anual à vista'
                                : `Em ${installments}x de`}
                            </Text>
                            <Text variant="body" className="text-xl font-bold text-am-primary">
                              {formatBrl(installmentValue)}
                              {installments > 1 ? (
                                <Span className="text-xs font-normal text-am-muted"> /mês</Span>
                              ) : null}
                            </Text>
                            <Text variant="caption" color="muted">
                              Total anual: {formatBrl(finalPremium)}
                            </Text>
                          </>
                        )}
                      </Stack>
                    </Box>

                    <Grid columns={2} space={2}>
                      <Box className="rounded-am-sm border border-am-border p-2.5">
                        <Text variant="caption" color="muted">
                          {isConsortium ? 'Crédito' : 'Cobertura máxima'}
                        </Text>
                        <Text variant="body-small" className="font-semibold">
                          {formatBrl(quote.coverageLimit)}
                        </Text>
                      </Box>
                      <Box className="rounded-am-sm border border-am-border p-2.5">
                        <Text variant="caption" color="muted">
                          {isConsortium ? 'Prazo' : 'Franquia'}
                        </Text>
                        <Text variant="body-small" className="font-semibold">
                          {isConsortium && quote.consortiumDetails
                            ? `${quote.consortiumDetails.termMonths} meses`
                            : adjustedDeductible > 0
                              ? formatBrl(adjustedDeductible)
                              : 'Sem franquia'}
                        </Text>
                      </Box>
                    </Grid>

                    <Stack space={2}>
                      <Inline space={1.5} align="center">
                        <Icon icon={ShieldCheckIcon} size="xs" tone="primary" />
                        <Text variant="caption" className="font-semibold uppercase tracking-wide">
                          Coberturas inclusas
                        </Text>
                      </Inline>
                      <List className="space-y-1.5">
                        {quote.coverages.map((coverage) => (
                          <ListItem key={coverage} className="flex items-start gap-2 text-xs">
                            <Icon
                              icon={CheckCircleIcon}
                              size="xs"
                              tone="success"
                              className="mt-0.5 shrink-0"
                            />
                            <Span className="text-am-foreground">{coverage}</Span>
                          </ListItem>
                        ))}
                      </List>
                    </Stack>

                    {quote.highlightNote || quote.insurerRating ? (
                      <Inline space={2} align="center" className="text-xs text-am-muted">
                        <Icon icon={CalendarIcon} size="xs" tone="muted" />
                        <Span>
                          {[quote.insurerRating, quote.highlightNote].filter(Boolean).join(' • ')}
                        </Span>
                      </Inline>
                    ) : null}
                  </Stack>

                  <Button
                    variant={isSelected ? 'primary' : 'secondary'}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectQuote(quote)}
                    className="w-full"
                  >
                    {isSelected ? 'Plano selecionado' : 'Selecionar plano'}
                  </Button>
                </Article>
              )
            })}
          </Grid>
        )}
      </Stack>
    </Region>
  )
}
