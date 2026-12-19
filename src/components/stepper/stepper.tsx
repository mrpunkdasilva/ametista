import { CheckIcon } from '../icon'
import { cn } from '../../lib/cn'
import { Box, ListItem, Nav, OrderedList, Span } from '../../primitives'

export interface StepperStep {
  /** Unique identifier for the step. */
  id: string
  /** Step heading shown next to or below the step indicator. */
  title: string
  /** Optional supporting description for the step. */
  description?: string
}

export interface StepperProps {
  /** Ordered list of steps in the flow. */
  steps: readonly StepperStep[]
  /** Zero-based index of the active step. */
  currentStep: number
  /** Layout direction of the stepper. */
  orientation?: 'horizontal' | 'vertical'
  /** Optional callback triggered when a step is clicked. */
  onStepClick?: (index: number) => void
  /** Accessible label for the navigation landmark. */
  ariaLabel?: string
  className?: string
}

export function Stepper({
  steps,
  currentStep,
  orientation = 'horizontal',
  onStepClick,
  ariaLabel = 'Progresso das etapas',
  className,
}: StepperProps) {
  const isVertical = orientation === 'vertical'

  return (
    <Nav aria-label={ariaLabel} className={className}>
      <OrderedList className={cn('flex', isVertical ? 'flex-col' : 'flex-row items-start')}>
        {steps.map((step, index) => {
          const isCompleted = index < currentStep
          const isCurrent = index === currentStep
          const isLast = index === steps.length - 1

          const indicator = (
            <Span
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-am-full border text-xs font-semibold transition-colors',
                isCompleted && 'border-am-primary bg-am-primary text-am-primary-fg',
                isCurrent && 'border-2 border-am-primary bg-am-surface text-am-primary',
                !isCompleted &&
                  !isCurrent &&
                  'border-am-border bg-am-surface-muted text-am-muted',
              )}
            >
              {isCompleted ? (
                <CheckIcon aria-hidden="true" className="size-4" />
              ) : (
                <Span>{index + 1}</Span>
              )}
            </Span>
          )

          const content = (
            <Span
              className={cn('flex flex-col', isVertical ? 'text-left' : 'items-center text-center')}
            >
              <Span
                className={cn(
                  'text-sm font-medium',
                  isCurrent || isCompleted ? 'text-am-foreground' : 'text-am-muted',
                )}
              >
                {step.title}
              </Span>
              {step.description ? (
                <Span className="mt-0.5 text-xs text-am-muted">
                  {step.description}
                </Span>
              ) : null}
            </Span>
          )

          const triggerClassName = cn(
            'flex gap-2.5 rounded-am-md transition-colors',
            isVertical ? 'items-start text-left' : 'flex-col items-center',
            onStepClick &&
              'cursor-pointer p-1 -m-1 hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
          )

          return (
            <ListItem
              key={step.id}
              aria-current={isCurrent ? 'step' : undefined}
              className={cn(
                'flex',
                isVertical ? 'flex-col' : 'flex-1 items-start',
                !isVertical && isLast && 'flex-none',
              )}
            >
              <Box className={cn('flex', isVertical ? 'flex-col' : 'w-full items-start')}>
                {onStepClick ? (
                  <button
                    type="button"
                    onClick={() => onStepClick(index)}
                    className={triggerClassName}
                  >
                    {indicator}
                    {content}
                  </button>
                ) : (
                  <Box className={triggerClassName}>
                    {indicator}
                    {content}
                  </Box>
                )}

                {isVertical && !isLast ? (
                  <Box
                    aria-hidden="true"
                    className={cn(
                      'my-1.5 ml-4 w-0.5 min-h-6',
                      isCompleted ? 'bg-am-primary' : 'bg-am-border',
                    )}
                  />
                ) : null}

                {!isVertical && !isLast ? (
                  <Box
                    aria-hidden="true"
                    className={cn(
                      'mx-2 mt-4 h-0.5 flex-1',
                      isCompleted ? 'bg-am-primary' : 'bg-am-border',
                    )}
                  />
                ) : null}
              </Box>
            </ListItem>
          )
        })}
      </OrderedList>
    </Nav>
  )
}
