import type { Meta, StoryObj } from '@storybook/react-vite'
import { AiTokenMeter } from './ai-token-meter'

const meta: Meta<typeof AiTokenMeter> = {
  title: 'Solutions/AI/AiTokenMeter',
  component: AiTokenMeter,
  tags: ['autodocs'],
  args: {
    used: 42,
    limit: 100,
    label: 'Conversation capacity',
    resetLabel: 'Resets in 6 days',
    showPercentage: true,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Human-friendly usage and capacity meter using `role="meter"` and plain-language guidance instead of raw technical token counts.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof AiTokenMeter>

export const Healthy: Story = {}

export const ApproachingLimit: Story = {
  args: {
    used: 80,
    limit: 100,
  },
}

export const LimitReached: Story = {
  args: {
    used: 100,
    limit: 100,
    label: 'Monthly assistant allowance',
    resetLabel: 'Renews May 1',
  },
}

export const Compact: Story = {
  args: {
    used: 65,
    limit: 100,
    compact: true,
    resetLabel: undefined,
  },
}
