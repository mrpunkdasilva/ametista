import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AiReasoningTrace } from './ai-reasoning-trace'

const meta: Meta<typeof AiReasoningTrace> = {
  title: 'Solutions/AI/AiReasoningTrace',
  component: AiReasoningTrace,
  tags: ['autodocs'],
  args: {
    title: 'How this answer was prepared',
    status: 'complete',
    durationLabel: '2.1 s',
    onOpenChange: fn(),
    steps: [
      {
        id: '1',
        title: 'Gathered relevant project notes',
        description: 'Matched 4 documents from the Q4 planning folder.',
        status: 'complete',
        durationLabel: '0.6 s',
      },
      {
        id: '2',
        title: 'Cross-checked timeline milestones',
        description: 'Verified launch dates against the latest milestone sheet.',
        status: 'complete',
        durationLabel: '0.9 s',
      },
      {
        id: '3',
        title: 'Composed concise recommendation',
        description: 'Grouped action items by owner and priority.',
        status: 'complete',
        durationLabel: '0.6 s',
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Collapsible step-by-step AI reasoning disclosure using native `<button aria-expanded>` and ordered steps so users can verify how an answer was produced.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof AiReasoningTrace>

export const Collapsed: Story = {}

export const Expanded: Story = {
  args: {
    defaultOpen: true,
  },
}

export const InProgress: Story = {
  args: {
    defaultOpen: true,
    status: 'thinking',
    durationLabel: '1.2 s',
    steps: [
      {
        id: '1',
        title: 'Searching knowledge base',
        description: 'Found 3 relevant guidelines.',
        status: 'complete',
        durationLabel: '0.5 s',
      },
      {
        id: '2',
        title: 'Synthesizing comparison',
        description: 'Checking differences across versions.',
        status: 'active',
      },
      {
        id: '3',
        title: 'Formatting final checklist',
        status: 'pending',
      },
    ],
  },
}
