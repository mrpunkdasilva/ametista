import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '../../components/button/button'
import { cn } from '../../lib/cn'
import { Box, Heading, ListItem, Nav, OrderedList, Text, Region, Span } from '../../primitives'

export interface WizardStep {
  id: string
  title: string
  description?: string
}

export interface WizardLayoutProps {
  steps: readonly WizardStep[]
  currentStep: number
  onBack?: () => void
  onNext?: () => void
  nextLabel?: string
  backLabel?: string
  canGoNext?: boolean
  children: ReactNode
  className?: string
}

/**
 * Multi-step wizard layout with accessible step indicator, content area, and navigation controls.
 */
export function WizardLayout({
  steps,
  currentStep,
  onBack,
  onNext,
  nextLabel = 'Continuar',
  backLabel = 'Voltar',
  canGoNext = true,
  children,
  className,
}: WizardLayoutProps) {
  const safeIndex = Math.max(0, Math.min(currentStep, Math.max(0, steps.length - 1)))
  const activeStep = steps[safeIndex]

  return (
    <Box className={cn('mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6', className)}>
      <Nav aria-label="Etapas do assistente">
        <OrderedList className="grid gap-3 sm:grid-cols-3">
          {steps.map((step, index) => {
            const isCompleted = index < safeIndex
            const isCurrent = index === safeIndex

            return (
              <ListItem
                key={step.id}
                aria-current={isCurrent ? 'step' : undefined}
                className={cn(
                  'flex items-start gap-3 rounded-am-md border p-3 transition-colors',
                  isCurrent
                    ? 'border-am-primary bg-am-surface shadow-am-sm'
                    : isCompleted
                      ? 'border-am-border bg-am-surface-muted'
                      : 'border-am-border bg-am-surface opacity-75',
                )}
              >
                <Span
                  aria-hidden="true"
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-am-full text-xs font-bold',
                    isCurrent
                      ? 'bg-am-primary text-am-primary-fg'
                      : isCompleted
                        ? 'bg-am-success-surface text-am-success'
                        : 'bg-am-surface-muted text-am-muted',
                  )}
                >
                  {isCompleted ? <Check aria-hidden="true" className="size-4" /> : index + 1}
                </Span>
                <Box className="min-w-0">
                  <Text variant="body-small" color="foreground" className="font-semibold">
                    {step.title}
                  </Text>
                  {step.description ? (
                    <Text variant="caption" color="muted" className="mt-0.5">
                      {step.description}
                    </Text>
                  ) : null}
                </Box>
              </ListItem>
            )
          })}
        </OrderedList>
      </Nav>

      <Region
        aria-label={activeStep?.title ?? 'Conteúdo da etapa'}
        className="rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6"
      >
        {activeStep ? (
          <Box className="mb-5 border-b border-am-border pb-4">
            <Text variant="eyebrow" color="muted" className="tracking-wide">
              Etapa {safeIndex + 1} de {steps.length}
            </Text>
            <Heading level={2} variant="title-3" color="foreground" className="mt-1 font-bold">
              {activeStep.title}
            </Heading>
            {activeStep.description ? (
              <Text variant="body-small" color="muted" className="mt-1">
                {activeStep.description}
              </Text>
            ) : null}
          </Box>
        ) : null}

        <Box>{children}</Box>
      </Region>

      <Box className="flex items-center justify-between gap-3">
        <Button
          variant="tertiary"
          onClick={onBack}
          disabled={safeIndex <= 0 || !onBack}
          startIcon={<ChevronLeft aria-hidden="true" className="size-4" />}
        >
          {backLabel}
        </Button>

        <Button
          variant="primary"
          onClick={onNext}
          disabled={!canGoNext || !onNext}
          endIcon={<ChevronRight aria-hidden="true" className="size-4" />}
        >
          {nextLabel}
        </Button>
      </Box>
    </Box>
  )
}
