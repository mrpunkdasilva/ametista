import { Check, Copy, KeyRound } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { cn } from '../../lib/cn'
import { Article, Box, Inline, Text, Span } from '../../primitives'

export type PixKeyType = 'CPF' | 'E-mail' | 'Telefone' | 'Aleatória'

export interface PixKeyCardProps {
  /** Type of Pix key. */
  keyType: PixKeyType
  /** Pix key value. */
  keyValue: string
  /** Optional callback triggered when the key is copied. */
  onCopy?: () => void
  className?: string
}

/**
 * Pix key summary card with one-click copy action.
 */
export function PixKeyCard({ keyType, keyValue, onCopy, className }: PixKeyCardProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard?.writeText(keyValue)
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
    setCopied(true)
    onCopy?.()
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Article
      aria-label={`Chave Pix ${keyType}`}
      padding={4}
      background="surface"
      radius="lg"
      border
      className={cn(
        'flex flex-col justify-between gap-3 text-am-foreground shadow-am-sm sm:flex-row sm:items-center',
        className,
      )}
    >
      <Inline space={3} wrap={false} className="min-w-0">
        <Span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-am-md bg-am-secondary text-am-secondary-fg"
        >
          <KeyRound className="size-4" />
        </Span>
        <Box className="min-w-0">
          <Inline space={2} wrap={false}>
            <Badge tone="primary">{keyType}</Badge>
          </Inline>
          <Text truncate variant="body-small" className="mt-1 font-mono font-medium">
            {keyValue}
          </Text>
        </Box>
      </Inline>

      <Button
        variant="secondary"
        size="sm"
        onClick={handleCopy}
        startIcon={
          copied ? (
            <Check aria-hidden="true" className="size-3.5" />
          ) : (
            <Copy aria-hidden="true" className="size-3.5" />
          )
        }
      >
        {copied ? 'Copiado!' : 'Copiar chave'}
      </Button>
    </Article>
  )
}
