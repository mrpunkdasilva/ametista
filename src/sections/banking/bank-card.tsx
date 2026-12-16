import { Check, Copy, CreditCard, Eye, EyeOff, Lock } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { cn } from '../../lib/cn'
import { Article, Box, Inline, Text, Span, Stack } from '../../primitives'

export type BankCardBrand = 'visa' | 'mastercard' | 'elo'
export type BankCardType = 'Crédito' | 'Débito' | 'Virtual'
export type BankCardStatus = 'active' | 'blocked'
export type BankCardVariant = 'primary' | 'dark' | 'gradient'

export interface BankCardProps {
  /** Cardholder full name. */
  holderName: string
  /** Last four digits of the card number. */
  last4: string
  /** Full card number shown when sensitive data is revealed. */
  fullNumber?: string
  /** Expiration date in MM/YY format. */
  expiry: string
  /** Security code shown when sensitive data is revealed. */
  cvv?: string
  /** Card network brand. */
  brand?: BankCardBrand
  /** Card modality label. */
  type?: BankCardType
  /** Operational status of the card. */
  status?: BankCardStatus
  /** Visual surface variant. */
  variant?: BankCardVariant
  /** Optional callback triggered when the card number is copied. */
  onCopy?: () => void
  className?: string
}

const brandLabels: Record<BankCardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  elo: 'Elo',
}

const variantClasses: Record<BankCardVariant, string> = {
  primary: 'bg-am-primary text-am-primary-fg border-transparent',
  dark: 'bg-am-foreground text-am-surface border-transparent',
  gradient: 'bg-gradient-to-br from-am-primary to-am-primary-active text-am-primary-fg border-transparent',
}

/**
 * Interactive bank card display with sensitive data masking and copy support.
 */
export function BankCard({
  holderName,
  last4,
  fullNumber,
  expiry,
  cvv,
  brand = 'mastercard',
  type = 'Crédito',
  status = 'active',
  variant = 'primary',
  onCopy,
  className,
}: BankCardProps) {
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)

  const maskedNumber = `•••• •••• •••• ${last4}`
  const displayedNumber = revealed && fullNumber ? fullNumber : maskedNumber
  const displayedCvv = revealed && cvv ? cvv : '•••'
  const isBlocked = status === 'blocked'

  async function handleCopy() {
    const valueToCopy = fullNumber ?? last4
    try {
      await navigator.clipboard?.writeText(valueToCopy)
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
    setCopied(true)
    onCopy?.()
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Article
      aria-label={`Cartão ${type} ${brandLabels[brand]} final ${last4}`}
      padding={5}
      radius="lg"
      border
      className={cn(
        'relative flex w-full max-w-sm flex-col justify-between gap-6 overflow-hidden shadow-am-md',
        variantClasses[variant],
        isBlocked && 'opacity-80',
        className,
      )}
    >
      <Stack direction="row" align="start" justify="between" space={3}>
        <Inline space={2} wrap={false}>
          <CreditCard aria-hidden="true" className="size-5 shrink-0 opacity-90" />
          <Span className="text-xs font-semibold uppercase tracking-wider text-inherit opacity-90">
            {type}
          </Span>
        </Inline>

        <Inline space={1.5} wrap={false}>
          {isBlocked ? (
            <Badge tone="danger" appearance="solid">
              <Lock aria-hidden="true" className="size-3" />
              Bloqueado
            </Badge>
          ) : (
            <Span className="rounded-am-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
              {brandLabels[brand]}
            </Span>
          )}
        </Inline>
      </Stack>

      <Stack space={2}>
        <Stack direction="row" align="center" justify="between" space={2}>
          <Text className="font-mono text-lg font-semibold tracking-widest text-inherit sm:text-xl">
            {displayedNumber}
          </Text>
          <Inline space={1} wrap={false}>
            <button
              type="button"
              onClick={() => setRevealed((prev) => !prev)}
              aria-label={revealed ? 'Ocultar dados do cartão' : 'Mostrar dados do cartão'}
              aria-pressed={revealed}
              className="inline-flex size-8 items-center justify-center rounded-am-md bg-white/15 transition-colors hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
            >
              {revealed ? (
                <EyeOff aria-hidden="true" className="size-4" />
              ) : (
                <Eye aria-hidden="true" className="size-4" />
              )}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? 'Número copiado' : 'Copiar número do cartão'}
              className="inline-flex size-8 items-center justify-center rounded-am-md bg-white/15 transition-colors hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
            >
              {copied ? (
                <Check aria-hidden="true" className="size-4" />
              ) : (
                <Copy aria-hidden="true" className="size-4" />
              )}
            </button>
          </Inline>
        </Stack>
      </Stack>

      <Stack direction="row" align="end" justify="between" space={4} className="text-xs">
        <Box className="min-w-0">
          <Text className="text-xs text-inherit opacity-75">
            Titular
          </Text>
          <Text truncate className="text-sm font-semibold uppercase tracking-wide text-inherit">
            {holderName}
          </Text>
        </Box>
        <Inline align="end" space={4} wrap={false} className="shrink-0">
          <Box>
            <Text className="text-xs text-inherit opacity-75">
              Validade
            </Text>
            <Text className="font-mono text-sm font-semibold text-inherit">
              {expiry}
            </Text>
          </Box>
          {cvv !== undefined ? (
            <Box>
              <Text className="text-xs text-inherit opacity-75">
                CVV
              </Text>
              <Text className="font-mono text-sm font-semibold text-inherit">
                {displayedCvv}
              </Text>
            </Box>
          ) : null}
        </Inline>
      </Stack>
    </Article>
  )
}
