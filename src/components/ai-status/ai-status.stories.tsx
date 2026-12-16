import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AiStatus } from './ai-status'

const meta: Meta<typeof AiStatus> = {
  title: 'Solutions/AI/AiStatus',
  component: AiStatus,
  tags: ['autodocs'],
  args: {
    state: 'thinking',
    detail: 'Querying knowledge base',
    onCancel: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Non-modal status indicator (RVMF) for AI workflows. Uses `role="status"` while in progress and `role="alert"` on error, with a cancel option for long-running tasks.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof AiStatus>

export const Thinking: Story = {}

export const Searching: Story = {
  args: { state: 'searching', detail: '3 sources found' },
}

export const Streaming: Story = {
  args: { state: 'streaming', detail: 'Drafting summary' },
}

export const Done: Story = {
  args: { state: 'done', detail: '2 sources cited', onCancel: undefined },
}

export const ErrorState: Story = {
  args: { state: 'error', detail: 'Rate limit reached', onCancel: undefined },
}
