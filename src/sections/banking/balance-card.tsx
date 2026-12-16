import { Eye, EyeOff, TrendingUp } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Heading, Inline, Text, Region, Span, Stack } from '../../primitives'
import { useBankingPrivacy } from '../../providers'

export interface BalanceCardProps {
  /** Heading label above the balance amount. */
  label?: string
  /** Formatted balance string. */
  balance: string
  /** Optional yield or performance text. */
  yieldText?: string
  /** Whether the balance starts hidden. */
  defaultHidden?: boolean
  /** Optional quick action elements rendered below the balance. */
  actions?: ReactNode
  className?: string
}

/**
 * Account balance summary card with privacy toggle.
 */
export function BalanceCard({
  label = 'Saldo em conta',
  balance,
  yieldText,
  defaultHidden = false,
  actions,
  className,
}: BalanceCardProps) {
  const privacy = useBankingPrivacy()
  const [localHidden, setLocalHidden] = useState(defaultHidden)
  const hidden = privacy ? privacy.hidden : localHidden
  const toggleHidden = () => {
    if (privacy) {
      privacy.toggleHidden()
    } else {
      setLocalHidden((prev) => !prev)
    }
  }

  return (
    <Region
      aria-label={label}
      padding={5}
      background="surface"
      radius="lg"
      border
      className={cn('flex flex-col gap-4 text-am-foreground shadow-am-sm', className)}
    >
      <Stack direction="row" align="center" justify="between" space={3}>
        <Heading level={2} variant="body-small" color="muted" className="font-medium">
          {label}
        </Heading>
        <button
          type="button"
          onClick={toggleHidden}
          aria-label={hidden ? 'Mostrar saldo' : 'Ocultar saldo'}
          aria-pressed={hidden}
          className="inline-flex size-9 items-center justify-center rounded-am-md border border-am-border bg-am-surface-muted text-am-foreground transition-colors hover:bg-am-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
        >
          {hidden ? (
            <Eye aria-hidden="true" className="size-4" />
          ) : (
            <EyeOff aria-hidden="true" className="size-4" />
          )}
        </button>
      </Stack>

      <Stack space={1.5}>
        <Text className="text-2xl font-bold tracking-tight sm:text-3xl">
          {hidden ? '••••••' : balance}
        </Text>
        {yieldText ? (
          <Text color="success" className="inline-flex items-center gap-1.5 text-xs font-medium">
            <TrendingUp aria-hidden="true" className="size-3.5 shrink-0" />
            <Span className="text-xs font-medium text-am-success">
              {hidden ? 'Rendimento oculto' : yieldText}
            </Span>
          </Text>
        ) : null}
      </Stack>

      {actions ? (
        <Inline space={2} className="pt-1">
          {actions}
        </Inline>
      ) : null}
    </Region>
  )
}
