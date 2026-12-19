import { ChevronLeft, ChevronRight, Clock, Shuffle, Sparkles, UserCheck } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import { Avatar } from '../../components/avatar/avatar'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Rating } from '../../components/rating/rating'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'

export type ComboExecutionMode = 'sequential' | 'simultaneous'

export interface BeautyProfessional {
  id: string
  name: string
  role: string
  avatarSrc?: string
  rating: number
  reviewCount: number
  nextAvailableLabel: string
  specialties?: readonly string[]
}

export interface BeforeAfterItem {
  id: string
  title: string
  professionalName: string
  beforeImageSrc?: string
  afterImageSrc?: string
  beforeDescription: string
  afterDescription: string
}

export interface ProfessionalSelectorProps {
  /** Available specialists. */
  professionals: readonly BeautyProfessional[]
  /** Selected professional ID, or `'round-robin'` for no preference. */
  selectedProfessionalId?: string
  /** Callback when specialist selection changes. */
  onSelectProfessional?: (professionalId: string) => void
  /** Combo execution mode when multiple services are booked. */
  comboMode?: ComboExecutionMode
  /** Callback when combo mode changes. */
  onComboModeChange?: (mode: ComboExecutionMode) => void
  /** Whether multiple services are currently selected. */
  hasMultipleServices?: boolean
  /** Before & After portfolio items. */
  portfolio?: readonly BeforeAfterItem[]
  className?: string
}

export const ROUND_ROBIN_ID = 'round-robin'

/**
 * Specialist selector with Round Robin ("No preference") option, simultaneous vs. sequential
 * combo execution mode, and an accessible keyboard-operable Before & After comparator.
 */
export function ProfessionalSelector({
  professionals,
  selectedProfessionalId,
  onSelectProfessional,
  comboMode = 'sequential',
  onComboModeChange,
  hasMultipleServices = false,
  portfolio = [],
  className,
}: ProfessionalSelectorProps) {
  const [internalProf, setInternalProf] = useState<string>(ROUND_ROBIN_ID)
  const [internalCombo, setInternalCombo] = useState<ComboExecutionMode>(comboMode)
  const [activePortfolioIndex, setActivePortfolioIndex] = useState(0)
  const [splitPercent, setSplitPercent] = useState(50)

  const currentProf = selectedProfessionalId ?? internalProf
  const currentCombo = onComboModeChange ? comboMode : internalCombo

  const handleSelectProf = (id: string) => {
    if (selectedProfessionalId === undefined) {
      setInternalProf(id)
    }
    onSelectProfessional?.(id)
  }

  const handleComboChange = (value: string) => {
    const next = value as ComboExecutionMode
    if (!onComboModeChange) {
      setInternalCombo(next)
    }
    onComboModeChange?.(next)
  }

  const handleSliderKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault()
      setSplitPercent((prev) => Math.max(0, prev - 5))
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault()
      setSplitPercent((prev) => Math.min(100, prev + 5))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setSplitPercent(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setSplitPercent(100)
    }
  }

  const activePortfolio = portfolio[activePortfolioIndex]

  return (
    <Region aria-label="Professional selection and portfolio" className={cn('w-full', className)}>
      <Stack space={6}>
        {hasMultipleServices ? (
          <Card variant="outlined">
            <Card.Content className="p-5">
              <RadioGroup
                label="Combo scheduling mode"
                orientation="horizontal"
                variant="card"
                value={currentCombo}
                onValueChange={handleComboChange}
                options={[
                  {
                    value: 'sequential',
                    label: 'Sequential (one after another)',
                    description: 'Ideal for Coloring + Blowout or single-specialist combos.',
                  },
                  {
                    value: 'simultaneous',
                    label: 'Simultaneous (two specialists at once)',
                    description: 'Ideal for Manicure + Pedicure or Bridal Day parallel care.',
                  },
                ]}
              />
            </Card.Content>
          </Card>
        ) : null}

        <Stack space={3}>
          <Heading level={2} className="text-lg font-semibold text-am-foreground">
            Choose Specialist
          </Heading>

          <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
            <Card
              variant={currentProf === ROUND_ROBIN_ID ? 'outlined' : 'elevated'}
              className={cn(
                'justify-between',
                currentProf === ROUND_ROBIN_ID && 'border-am-primary ring-1 ring-am-primary/20',
              )}
            >
              <Card.Content className="flex flex-1 flex-col justify-between gap-4 p-5">
                <Stack space={3}>
                  <Inline space={3} align="center">
                    <Box className="flex size-12 shrink-0 items-center justify-center rounded-am-full bg-am-secondary text-am-secondary-fg">
                      <Shuffle aria-hidden="true" className="size-5" />
                    </Box>
                    <Stack space={0.5}>
                      <Heading level={3} className="text-base font-semibold text-am-foreground">
                        No preference (Round Robin)
                      </Heading>
                      <Text variant="caption" color="muted">
                        First available specialist with balanced queue distribution
                      </Text>
                    </Stack>
                  </Inline>
                  <Badge tone="success" appearance="soft">
                    Fastest availability
                  </Badge>
                </Stack>

                <Button
                  size="md"
                  variant={currentProf === ROUND_ROBIN_ID ? 'secondary' : 'primary'}
                  aria-pressed={currentProf === ROUND_ROBIN_ID}
                  onClick={() => handleSelectProf(ROUND_ROBIN_ID)}
                  className="w-full"
                >
                  {currentProf === ROUND_ROBIN_ID ? 'Selected' : 'Select first available'}
                </Button>
              </Card.Content>
            </Card>

            {professionals.map((prof) => {
              const isSelected = currentProf === prof.id
              return (
                <Card
                  key={prof.id}
                  variant={isSelected ? 'outlined' : 'elevated'}
                  className={cn(
                    'justify-between',
                    isSelected && 'border-am-primary ring-1 ring-am-primary/20',
                  )}
                >
                  <Card.Content className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <Stack space={3}>
                      <Inline space={3} align="center">
                        <Avatar
                          src={prof.avatarSrc}
                          alt={prof.name}
                          initials={prof.name
                            .split(' ')
                            .map((part) => part[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                          size="lg"
                        />
                        <Stack space={0.5} className="min-w-0">
                          <Heading level={3} className="text-base font-semibold text-am-foreground">
                            {prof.name}
                          </Heading>
                          <Text variant="caption" color="muted">
                            {prof.role}
                          </Text>
                          <Inline space={1.5} align="center">
                            <Rating
                              label={`${prof.name} rating ${prof.rating.toFixed(1)} out of 5`}
                              hideLabel
                              value={Math.round(prof.rating)}
                              readOnly
                            />
                            <Span className="text-xs text-am-muted">({prof.reviewCount})</Span>
                          </Inline>
                        </Stack>
                      </Inline>

                      {prof.specialties && prof.specialties.length > 0 ? (
                        <Inline space={1.5} wrap>
                          {prof.specialties.map((spec) => (
                            <Badge key={spec} tone="neutral">
                              {spec}
                            </Badge>
                          ))}
                        </Inline>
                      ) : null}

                      <Inline
                        space={1.5}
                        align="center"
                        className="text-xs font-medium text-am-primary"
                      >
                        <Clock aria-hidden="true" className="size-3.5" />
                        <Span>Next slot: {prof.nextAvailableLabel}</Span>
                      </Inline>
                    </Stack>

                    <Button
                      size="md"
                      variant={isSelected ? 'secondary' : 'primary'}
                      aria-pressed={isSelected}
                      onClick={() => handleSelectProf(prof.id)}
                      className="w-full"
                      startIcon={
                        isSelected ? (
                          <UserCheck aria-hidden="true" className="size-4 text-am-success" />
                        ) : undefined
                      }
                    >
                      {isSelected ? 'Selected' : 'Select specialist'}
                    </Button>
                  </Card.Content>
                </Card>
              )
            })}
          </Grid>
        </Stack>

        {activePortfolio ? (
          <Card variant="elevated">
            <Card.Content className="p-5 sm:p-6">
              <Stack space={4}>
                <Box className="flex flex-wrap items-center justify-between gap-3">
                  <Stack space={0.5}>
                    <Inline space={2} align="center">
                      <Sparkles aria-hidden="true" className="size-4 text-am-primary" />
                      <Heading level={2} className="text-lg font-semibold text-am-foreground">
                        Before &amp; After Portfolio
                      </Heading>
                    </Inline>
                    <Text variant="caption" color="muted">
                      {activePortfolio.title} • by {activePortfolio.professionalName}
                    </Text>
                  </Stack>

                  {portfolio.length > 1 ? (
                    <Inline space={2} align="center">
                      <Button
                        size="sm"
                        variant="secondary"
                        aria-label="Previous portfolio result"
                        onClick={() =>
                          setActivePortfolioIndex((prev) =>
                            prev === 0 ? portfolio.length - 1 : prev - 1,
                          )
                        }
                        startIcon={<ChevronLeft aria-hidden="true" className="size-4" />}
                      >
                        Prev
                      </Button>
                      <Span className="text-xs font-medium text-am-muted">
                        {activePortfolioIndex + 1} / {portfolio.length}
                      </Span>
                      <Button
                        size="sm"
                        variant="secondary"
                        aria-label="Next portfolio result"
                        onClick={() =>
                          setActivePortfolioIndex((prev) =>
                            prev === portfolio.length - 1 ? 0 : prev + 1,
                          )
                        }
                        endIcon={<ChevronRight aria-hidden="true" className="size-4" />}
                      >
                        Next
                      </Button>
                    </Inline>
                  ) : null}
                </Box>

                <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                  <Card variant="outlined" className="overflow-hidden">
                    <Card.MediaFrame
                      topLeft={
                        <Badge tone="neutral" appearance="solid">
                          Before
                        </Badge>
                      }
                      className="h-48 bg-am-surface-muted"
                    >
                      {activePortfolio.beforeImageSrc ? (
                        <Card.Media
                          src={activePortfolio.beforeImageSrc}
                          alt={`Before: ${activePortfolio.beforeDescription}`}
                          aspectRatio="4/3"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Stack align="center" justify="center" className="h-full p-4 text-center">
                          <Text variant="body-small" color="muted">
                            {activePortfolio.beforeDescription}
                          </Text>
                        </Stack>
                      )}
                    </Card.MediaFrame>
                    <Card.Content className="p-3">
                      <Text variant="caption" color="muted">
                        {activePortfolio.beforeDescription}
                      </Text>
                    </Card.Content>
                  </Card>

                  <Card variant="outlined" className="overflow-hidden">
                    <Card.MediaFrame
                      topLeft={
                        <Badge tone="success" appearance="solid">
                          After
                        </Badge>
                      }
                      className="h-48 bg-am-surface-muted"
                    >
                      {activePortfolio.afterImageSrc ? (
                        <Card.Media
                          src={activePortfolio.afterImageSrc}
                          alt={`After: ${activePortfolio.afterDescription}`}
                          aspectRatio="4/3"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Stack align="center" justify="center" className="h-full p-4 text-center">
                          <Text variant="body-small" color="muted">
                            {activePortfolio.afterDescription}
                          </Text>
                        </Stack>
                      )}
                    </Card.MediaFrame>
                    <Card.Content className="p-3">
                      <Text variant="caption" color="muted">
                        {activePortfolio.afterDescription}
                      </Text>
                    </Card.Content>
                  </Card>
                </Grid>

                <Stack space={2}>
                  <Box className="flex flex-wrap items-center justify-between gap-2">
                    <Text variant="caption" className="font-medium text-am-foreground">
                      Comparison focus ({100 - splitPercent}% Before / {splitPercent}% After)
                    </Text>
                    <Inline space={2}>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setSplitPercent((prev) => Math.max(0, prev - 10))}
                      >
                        More Before
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setSplitPercent((prev) => Math.min(100, prev + 10))}
                      >
                        More After
                      </Button>
                    </Inline>
                  </Box>

                  <Box
                    role="slider"
                    tabIndex={0}
                    aria-label="Before and after comparison balance"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={splitPercent}
                    onKeyDown={handleSliderKeyDown}
                    className="relative h-3 w-full cursor-pointer overflow-hidden rounded-am-full bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                  >
                    <Box
                      className="h-full bg-am-primary transition-all"
                      style={{ width: `${splitPercent}%` }}
                    />
                  </Box>
                </Stack>
              </Stack>
            </Card.Content>
          </Card>
        ) : null}
      </Stack>
    </Region>
  )
}
