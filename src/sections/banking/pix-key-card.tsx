import { Check, Copy, KeyRound } from 'lucide-react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import type { PixKeyType } from '../../domains/banking/banking.domain'
import { useClipboard } from '../../hooks'
import { cn } from '../../lib/cn'
import { Article, Box, Inline, Span, Stack, Text } from '../../primitives'

export type { PixKeyType }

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
  const { copied, copy } = useClipboard({ onCopy: () => onCopy?.() })

  return (
    <Article
      aria-label={`Chave Pix ${keyType}`}
      padding={4}
      background="surface"
      radius="lg"
      border
      className={cn(
        'flex flex-col justify-between gap-4 text-am-foreground shadow-am-sm sm:flex-row sm:items-center',
        className,
      )}
    >
      <Inline space={3} align="center" wrap={false} className="min-w-0 flex-1">
        <Span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-am-md bg-am-secondary text-am-secondary-fg"
        >
          <KeyRound className="size-4" />
        </Span>
        <Stack space={1.5} className="min-w-0 flex-1">
          <Box>
            <Badge tone="primary">{keyType}</Badge>
          </Box>
          <Text truncate variant="body-small" className="font-mono font-medium">
            {keyValue}
          </Text>
        </Stack>
      </Inline>

      <Button
        variant="secondary"
        size="sm"
        className="shrink-0"
        onClick={() => void copy(keyValue)}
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
