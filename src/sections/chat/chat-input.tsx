import { Paperclip, Send, Square } from 'lucide-react'
import { type FormEvent, type KeyboardEvent, type ReactNode, useState } from 'react'
import { Button } from '../../components/button/button'
import { IconButton } from '../../components/icon-button/icon-button'
import { cn } from '../../lib/cn'
import { Inline, Stack } from '../../primitives'

export interface ChatInputProps {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onSend: (message: string) => void
  onStop?: () => void
  streaming?: boolean
  placeholder?: string
  label?: string
  allowAttachments?: boolean
  onAttach?: () => void
  footerLeft?: ReactNode
  disabled?: boolean
  className?: string
}

/**
 * Accessible chat composer supporting Enter-to-send, Shift+Enter newline, attachment trigger, and stop-streaming action.
 */
export function ChatInput({
  value: controlledValue,
  defaultValue = '',
  onChange,
  onSend,
  onStop,
  streaming = false,
  placeholder = 'Digite sua mensagem...',
  label = 'Mensagem para o chat',
  allowAttachments = false,
  onAttach,
  footerLeft,
  disabled = false,
  className,
}: ChatInputProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const isControlled = controlledValue !== undefined
  const value = isControlled ? controlledValue : uncontrolledValue

  const setValue = (next: string) => {
    if (!isControlled) {
      setUncontrolledValue(next)
    }
    onChange?.(next)
  }

  const submitMessage = () => {
    const trimmed = value.trim()
    if (!trimmed || disabled || streaming) return
    onSend(trimmed)
    setValue('')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submitMessage()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submitMessage()
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'flex flex-col gap-2 rounded-am-lg border border-am-border bg-am-surface p-3 shadow-am-sm focus-within:border-am-primary',
        className,
      )}
    >
      <label htmlFor="am-chat-input" className="sr-only">
        {label}
      </label>
      <textarea
        id="am-chat-input"
        rows={2}
        disabled={disabled}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="w-full resize-none bg-transparent text-sm text-am-foreground placeholder:text-am-muted focus:outline-none disabled:opacity-50"
      />

      <Stack direction="row" align="center" justify="between" space={2} className="pt-1">
        <Inline space={2}>
          {allowAttachments ? (
            <IconButton
              label="Anexar arquivo"
              variant="tertiary"
              size="sm"
              disabled={disabled}
              onClick={onAttach}
              icon={<Paperclip aria-hidden="true" className="size-4" />}
            />
          ) : null}
          {footerLeft}
        </Inline>

        <Inline space={2}>
          {streaming ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onStop}
              startIcon={<Square aria-hidden="true" className="size-3.5" />}
            >
              Parar
            </Button>
          ) : (
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={disabled || value.trim().length === 0}
              startIcon={<Send aria-hidden="true" className="size-3.5" />}
            >
              Enviar
            </Button>
          )}
        </Inline>
      </Stack>
    </form>
  )
}
