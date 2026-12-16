import { MessageCircle, X } from 'lucide-react'
import { useState } from 'react'
import { IconButton } from '../../components/icon-button/icon-button'
import { Box, Heading, Text, Region, Stack } from '../../primitives'
import { ChatInput } from './chat-input'
import { ChatThread, type MessageBubbleProps } from './chat-thread'

export interface FloatingChatWidgetProps {
  title?: string
  subtitle?: string
  messages: readonly (MessageBubbleProps & { id?: string })[]
  onSendMessage: (message: string) => void
  defaultOpen?: boolean
  placeholder?: string
  className?: string
}

/**
 * Compact expandable chat widget with launcher button, message thread, and composer.
 */
export function FloatingChatWidget({
  title = 'Assistente Ametista',
  subtitle = 'Online agora',
  messages,
  onSendMessage,
  defaultOpen = false,
  placeholder = 'Como podemos ajudar?',
  className,
}: FloatingChatWidgetProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <Stack space={3} align="end" className={className}>
      {open ? (
        <Region
          aria-label={title}
          background="surface"
          radius="lg"
          border
          className="flex w-full max-w-sm flex-col overflow-hidden shadow-am-md"
        >
          <Stack
            direction="row"
            align="center"
            justify="between"
            space={3}
            className="bg-am-primary px-4 py-3 text-am-primary-fg"
          >
            <Box>
              <Heading level={2} className="text-sm font-semibold text-inherit">
                {title}
              </Heading>
              <Text className="text-xs text-inherit opacity-85">
                {subtitle}
              </Text>
            </Box>
            <IconButton
              label="Fechar chat"
              variant="tertiary"
              size="sm"
              onClick={() => setOpen(false)}
              className="text-am-primary-fg hover:bg-white/15"
              icon={<X aria-hidden="true" className="size-4" />}
            />
          </Stack>

          <Box padding={4} className="max-h-72 overflow-y-auto">
            <ChatThread label={`Mensagens de ${title}`} messages={messages} />
          </Box>

          <Box padding={3} className="border-t border-am-border">
            <ChatInput onSend={onSendMessage} placeholder={placeholder} />
          </Box>
        </Region>
      ) : null}

      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? 'Minimizar chat' : `Abrir ${title}`}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex size-12 cursor-pointer items-center justify-center rounded-am-full bg-am-primary text-am-primary-fg shadow-am-md transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
      >
        {open ? (
          <X aria-hidden="true" className="size-5" />
        ) : (
          <MessageCircle aria-hidden="true" className="size-5" />
        )}
      </button>
    </Stack>
  )
}
