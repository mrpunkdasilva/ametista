import { Check, Copy, RotateCcw, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Avatar } from '../../components/avatar/avatar'
import { IconButton } from '../../components/icon-button/icon-button'
import { cn } from '../../lib/cn'
import { Article, Box, Inline, Region, Span, Stack, Time } from '../../primitives'

export interface MessageBubbleProps {
  /** Message author role. */
  sender: 'user' | 'assistant'
  /** Message body content. */
  content: ReactNode
  /** Optional display name for the author. */
  authorName?: string
  /** Optional formatted timestamp. */
  timestamp?: string
  /** Whether the assistant is currently streaming this message. */
  streaming?: boolean
  /** Callback invoked when the copy action is clicked. */
  onCopy?: () => void
  /** Callback invoked when the regenerate action is clicked. */
  onRegenerate?: () => void
  /** Callback invoked when thumbs up/down rating is clicked. */
  onRate?: (rating: 'up' | 'down') => void
  /** Additional container classes. */
  className?: string
}

/**
 * Single chat message bubble supporting user and assistant roles, streaming state, and feedback actions.
 */
export function MessageBubble({
  sender,
  content,
  authorName,
  timestamp,
  streaming = false,
  onCopy,
  onRegenerate,
  onRate,
  className,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false)
  const [rating, setRating] = useState<'up' | 'down' | null>(null)

  const isUser = sender === 'user'
  const resolvedAuthor = authorName ?? (isUser ? 'Você' : 'Assistente')
  const hasActions = Boolean(onCopy || onRegenerate || onRate)

  function handleCopy() {
    onCopy?.()
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  function handleRate(next: 'up' | 'down') {
    const resolved = rating === next ? null : next
    setRating(resolved)
    if (resolved) {
      onRate?.(resolved)
    }
  }

  return (
    <Article
      aria-label={`Mensagem de ${resolvedAuthor}`}
      className={cn(
        'flex w-full gap-3',
        isUser ? 'flex-row-reverse' : 'flex-row',
        className,
      )}
    >
      <Avatar
        alt={resolvedAuthor}
        initials={isUser ? 'VC' : 'IA'}
        size="sm"
        className={cn(
          'mt-0.5',
          isUser ? 'bg-am-primary text-am-primary-fg' : 'bg-am-secondary text-am-secondary-fg',
        )}
      />

      <Stack
        space={1.5}
        align={isUser ? 'end' : 'start'}
        className="max-w-[85%] sm:max-w-[75%]"
      >
        <Box
          className={cn(
            'flex items-center gap-2 text-xs text-am-muted',
            isUser ? 'flex-row-reverse' : 'flex-row',
          )}
        >
          <Span className="text-xs font-semibold text-am-foreground">
            {resolvedAuthor}
          </Span>
          {timestamp ? <Time>{timestamp}</Time> : null}
        </Box>

        <Box
          radius="lg"
          paddingX={4}
          paddingY={3}
          className={cn(
            'text-sm leading-relaxed',
            isUser
              ? 'bg-am-primary text-am-primary-fg'
              : 'border border-am-border bg-am-surface text-am-foreground shadow-am-sm',
          )}
        >
          <Box>{content}</Box>
          {streaming ? (
            <Box
              className="mt-2 inline-flex items-center gap-1.5 text-xs text-am-muted"
              aria-live="polite"
            >
              <Span className="inline-flex gap-1" aria-hidden="true">
                <Span className="size-1.5 animate-pulse rounded-am-full bg-current" />
                <Span className="size-1.5 animate-pulse rounded-am-full bg-current [animation-delay:150ms]" />
                <Span className="size-1.5 animate-pulse rounded-am-full bg-current [animation-delay:300ms]" />
              </Span>
              <Span className="text-xs text-am-muted">
                Gerando resposta...
              </Span>
            </Box>
          ) : null}
        </Box>

        {hasActions && !streaming ? (
          <Inline space={1}>
            {onCopy ? (
              <IconButton
                label={copied ? 'Mensagem copiada' : 'Copiar mensagem'}
                size="sm"
                variant="tertiary"
                onClick={handleCopy}
                icon={
                  copied ? (
                    <Check className="size-3.5 text-am-success" aria-hidden="true" />
                  ) : (
                    <Copy className="size-3.5" aria-hidden="true" />
                  )
                }
              />
            ) : null}
            {onRegenerate ? (
              <IconButton
                label="Gerar resposta novamente"
                size="sm"
                variant="tertiary"
                onClick={onRegenerate}
                icon={<RotateCcw className="size-3.5" aria-hidden="true" />}
              />
            ) : null}
            {onRate ? (
              <>
                <button
                  type="button"
                  aria-label="Avaliar positivamente"
                  aria-pressed={rating === 'up'}
                  onClick={() => handleRate('up')}
                  className={cn(
                    'inline-flex size-8 items-center justify-center rounded-am-md border border-am-border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                    rating === 'up'
                      ? 'border-am-success bg-am-success-surface text-am-success'
                      : 'bg-transparent text-am-muted hover:bg-am-surface-muted hover:text-am-foreground',
                  )}
                >
                  <ThumbsUp className="size-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Avaliar negativamente"
                  aria-pressed={rating === 'down'}
                  onClick={() => handleRate('down')}
                  className={cn(
                    'inline-flex size-8 items-center justify-center rounded-am-md border border-am-border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                    rating === 'down'
                      ? 'border-am-danger bg-am-danger-surface text-am-danger'
                      : 'bg-transparent text-am-muted hover:bg-am-surface-muted hover:text-am-foreground',
                  )}
                >
                  <ThumbsDown className="size-3.5" aria-hidden="true" />
                </button>
              </>
            ) : null}
          </Inline>
        ) : null}
      </Stack>
    </Article>
  )
}

export interface ChatThreadProps {
  /** Optional list of messages to render. Can also pass MessageBubble children directly. */
  messages?: readonly (MessageBubbleProps & { id?: string })[]
  /** Custom children, used when composing messages manually. */
  children?: ReactNode
  /** Accessible label for the conversation region. */
  label?: string
  /** Optional empty state rendered when there are no messages or children. */
  emptyState?: ReactNode
  /** Additional container classes. */
  className?: string
}

/**
 * Accessible conversation thread container for AI chat experiences.
 */
export function ChatThread({
  messages,
  children,
  label = 'Conversa com assistente',
  emptyState,
  className,
}: ChatThreadProps) {
  const hasMessages = Boolean(messages && messages.length > 0)
  const hasContent = hasMessages || Boolean(children)

  return (
    <Region aria-label={label} className={cn('w-full', className)}>
      {hasContent ? (
        <Stack role="log" aria-live="polite" space={4}>
          {messages?.map((message, index) => (
            <MessageBubble key={message.id ?? `${message.sender}-${index}`} {...message} />
          ))}
          {children}
        </Stack>
      ) : (
        <Box
          padding={8}
          radius="lg"
          className="border border-dashed border-am-border bg-am-surface-muted/40 text-center text-sm text-am-muted"
        >
          {emptyState ?? 'Nenhuma mensagem nesta conversa ainda.'}
        </Box>
      )}
    </Region>
  )
}
