import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { AiStatus } from '../../components/ai-status/ai-status'
import { Badge } from '../../components/badge/badge'
import { PromptSuggestions } from '../../components/prompt-suggestions/prompt-suggestions'
import { CitationBadge } from '../ai/citation'
import { DiffViewer } from '../ai/diff-viewer'
import { ModelSelector } from '../ai/model-selector'
import { ChatInput } from './chat-input'
import { ChatThread, type MessageBubbleProps } from './chat-thread'
import { FloatingChatWidget } from './floating-chat-widget'

const meta: Meta = {
  title: 'Solutions/Chat/General',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          '5 complete conversational interface variations: Full Assistant, Floating Widget, Split View Canvas, Compact Side Panel, and Contextual Support.',
      },
    },
  },
}

export default meta

type Story = StoryObj

type ChatMsg = MessageBubbleProps & { id: string }

function FullAssistantDemo() {
  const [model, setModel] = useState('ametista-pro')
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: '1',
      sender: 'assistant',
      authorName: 'Ametista AI',
      timestamp: '14:00',
      content: 'Hello! Choose a suggestion below or ask your question about the design system.',
    },
  ])

  const handleSend = (text: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        sender: 'user',
        authorName: 'You',
        timestamp: 'Now',
        content: text,
      },
      {
        id: String(Date.now() + 1),
        sender: 'assistant',
        authorName: 'Ametista AI',
        timestamp: 'Now',
        content: `Response generated in ${model} mode for: "${text}".`,
      },
    ])
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5 p-6 sm:p-8">
      <ModelSelector
        value={model}
        onChange={setModel}
        options={[
          { id: 'ametista-fast', name: 'Fast Mode', description: 'Short and immediate answers.' },
          {
            id: 'ametista-pro',
            name: 'Precise Mode',
            description: 'Structured reasoning.',
            badge: 'Recommended',
          },
          { id: 'ametista-creative', name: 'Creative Mode', description: 'More text variation.' },
        ]}
      />
      <div className="rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm">
        <ChatThread label="Main chat" messages={messages} />
      </div>
      <PromptSuggestions
        items={[
          { id: 'tokens', label: 'Explain color tokens' },
          { id: 'a11y', label: 'Audit WCAG accessibility' },
          { id: 'card', label: 'Generate Card example' },
        ]}
        onSelect={(item) => handleSend(item.label)}
      />
      <ChatInput allowAttachments onSend={handleSend} />
    </div>
  )
}

export const FullAssistant: Story = {
  render: () => <FullAssistantDemo />,
}

function FloatingWidgetDemo() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: '1',
      sender: 'assistant',
      authorName: 'Support',
      content: 'Hi! Need help with an order or medication?',
    },
  ])

  return (
    <div className="mx-auto flex max-w-4xl justify-end p-6 sm:p-8">
      <FloatingChatWidget
        defaultOpen
        messages={messages}
        onSendMessage={(text) =>
          setMessages((prev) => [
            ...prev,
            { id: String(Date.now()), sender: 'user', content: text },
            { id: String(Date.now() + 1), sender: 'assistant', content: `Received: "${text}".` },
          ])
        }
      />
    </div>
  )
}

export const FloatingWidget: Story = {
  render: () => <FloatingWidgetDemo />,
}

function SplitViewCanvasDemo() {
  const [diffStatus, setDiffStatus] = useState<'pending' | 'accepted' | 'rejected'>('pending')
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: '1',
      sender: 'user',
      content: 'Convert this clickable div into an accessible button.',
    },
    {
      id: '2',
      sender: 'assistant',
      content:
        'I updated the artifact on the right by replacing the element with `<button type="button">`.',
    },
  ])

  return (
    <div className="mx-auto grid max-w-6xl gap-6 p-6 sm:p-8 lg:grid-cols-12">
      <div className="flex flex-col justify-between gap-4 rounded-am-lg border border-am-border bg-am-surface p-4 lg:col-span-5">
        <ChatThread label="Canvas conversation" messages={messages} />
        <ChatInput
          placeholder="Request an artifact adjustment..."
          onSend={(text) =>
            setMessages((prev) => [
              ...prev,
              { id: String(Date.now()), sender: 'user', content: text },
            ])
          }
        />
      </div>
      <div className="lg:col-span-7">
        <DiffViewer
          title="Generated artifact (Audit, Don't Edit)"
          before={'<div onClick={save}>Save</div>'}
          after={'<button type="button" onClick={save}>Save</button>'}
          status={diffStatus}
          onAccept={() => setDiffStatus('accepted')}
          onReject={() => setDiffStatus('rejected')}
        />
      </div>
    </div>
  )
}

export const SplitViewCanvas: Story = {
  render: () => <SplitViewCanvasDemo />,
}

export const CopilotSidePanel: Story = {
  render: () => (
    <div className="mx-auto max-w-md p-6 sm:p-8">
      <aside
        aria-label="Side copilot"
        className="flex flex-col gap-4 rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-md"
      >
        <div className="flex items-center justify-between border-b border-am-border pb-3">
          <span className="text-sm font-bold">Code Copilot</span>
          <Badge tone="primary" appearance="soft">
            Active
          </Badge>
        </div>
        <ChatThread
          label="Copilot"
          messages={[
            {
              id: '1',
              sender: 'user',
              content: 'Where are the focus tokens defined?',
            },
            {
              id: '2',
              sender: 'assistant',
              content: (
                <div className="space-y-2">
                  <p>Global focus tokens are defined in `tokens.css`.</p>
                  <CitationBadge index={1} label="tokens.css" href="#tokens" />
                </div>
              ),
            },
          ]}
        />
        <ChatInput placeholder="Ask about the codebase..." onSend={() => {}} />
      </aside>
    </div>
  ),
}

export const ContextualSupport: Story = {
  render: () => (
    <div className="mx-auto max-w-2xl space-y-4 p-6 sm:p-8">
      <div className="flex items-center justify-between rounded-am-md border border-am-border bg-am-surface-muted px-4 py-3 text-sm">
        <span>
          Order <strong>#8492</strong> • Dipyrone 500mg + Vitamin D3
        </span>
        <Badge tone="success">Packing</Badge>
      </div>
      <div className="rounded-am-lg border border-am-border bg-am-surface p-5">
        <ChatThread
          label="Pharmacist support"
          messages={[
            {
              id: '1',
              sender: 'assistant',
              authorName: 'Dr. Camila (Pharmacist)',
              timestamp: '14:10',
              content: 'Hello! I reviewed your order #8492. Would you like dosage guidance?',
            },
            {
              id: '2',
              sender: 'user',
              content: 'Yes, can I take it with breakfast?',
            },
          ]}
        />
        <div className="mt-4">
          <AiStatus state="streaming" detail="Dr. Camila is typing..." />
        </div>
      </div>
      <ChatInput allowAttachments placeholder="Reply to pharmacist..." onSend={() => {}} />
    </div>
  ),
}
