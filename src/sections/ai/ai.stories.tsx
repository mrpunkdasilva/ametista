import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { ChatThread, MessageBubble } from '../chat/chat-thread'
import { CitationBadge, SourceCard } from './citation'
import { DiffViewer } from './diff-viewer'
import { ModelSelector } from './model-selector'

const meta: Meta<typeof ChatThread> = {
  title: 'Solutions/AI/Patterns',
  component: ChatThread,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Interface patterns for Artificial Intelligence experiences: conversation thread (`ChatThread` and `MessageBubble`), citations and sources (`CitationBadge` and `SourceCard`), change review (`DiffViewer`), and model selector (`ModelSelector`).',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof ChatThread>

export const FullConversation: Story = {
  render: () => (
    <div className="mx-auto max-w-3xl space-y-6">
      <ChatThread label="Sample conversation">
        <MessageBubble
          sender="user"
          authorName="Marina"
          timestamp="14:02"
          content="How can I improve the accessibility of our orders table?"
        />
        <MessageBubble
          sender="assistant"
          authorName="Ametista AI"
          timestamp="14:02"
          onCopy={() => undefined}
          onRegenerate={() => undefined}
          onRate={() => undefined}
          content={
            <div className="space-y-3">
              <p>
                Use semantic headers with <code>scope=&quot;col&quot;</code>, ensure visible focus
                on action buttons, and add descriptive labels to sortable columns.
              </p>
              <div className="flex flex-wrap gap-2">
                <CitationBadge index={1} label="WCAG 2.2 AA" href="https://www.w3.org/TR/WCAG22/" />
                <CitationBadge index={2} label="Tables Guide" onClick={() => undefined} />
              </div>
            </div>
          }
        />
        <MessageBubble
          sender="assistant"
          authorName="Ametista AI"
          streaming
          content="Checking code examples compatible with your project"
        />
      </ChatThread>
    </div>
  ),
}

export const CitationsAndSources: Story = {
  render: () => (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap gap-2">
        <CitationBadge index={1} label="Base UI Docs" active />
        <CitationBadge index={2} label="Ametista Tokens" href="#tokens" />
        <CitationBadge index={3} label="WCAG Guidelines" onClick={() => undefined} />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SourceCard
          index={1}
          title="Accessible primitives with Base UI"
          domain="base-ui.com"
          href="https://base-ui.com"
          excerpt="Unstyled components with full keyboard navigation and ARIA attribute support."
        />
        <SourceCard
          index={2}
          title="Semantic tokens guide"
          domain="ametista.opala.dev"
          excerpt="Surface, border, accent, and minimum AA contrast conventions for modern interfaces."
        />
      </div>
    </div>
  ),
}

function DiffViewerDemo() {
  const [status, setStatus] = useState<'pending' | 'accepted' | 'rejected'>('pending')

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <DiffViewer
        title="Suggested refactoring for submit button"
        before={'<div onClick={handleSubmit}>Submit</div>'}
        after={'<button type="button" onClick={handleSubmit}>Submit</button>'}
        status={status}
        onAccept={() => setStatus('accepted')}
        onReject={() => setStatus('rejected')}
      />
    </div>
  )
}

export const ChangeReview: Story = {
  render: () => <DiffViewerDemo />,
}

function ModelSelectorDemo() {
  const [model, setModel] = useState('ametista-pro')

  return (
    <div className="mx-auto max-w-3xl">
      <ModelSelector
        value={model}
        onChange={setModel}
        options={[
          {
            id: 'ametista-fast',
            name: 'Ametista Fast',
            description: 'Low latency for short answers and autocomplete.',
            badge: 'Economical',
          },
          {
            id: 'ametista-pro',
            name: 'Ametista Pro',
            description: 'Ideal balance between complex reasoning and speed.',
            badge: 'Recommended',
          },
          {
            id: 'ametista-deep',
            name: 'Ametista Deep',
            description: 'Extensive code analysis and detailed auditing.',
          },
        ]}
      />
    </div>
  )
}

export const ModelSelectorPattern: Story = {
  render: () => <ModelSelectorDemo />,
}
