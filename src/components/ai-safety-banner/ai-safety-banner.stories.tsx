import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AiSafetyBanner } from './ai-safety-banner'

const meta: Meta<typeof AiSafetyBanner> = {
  title: 'Solutions/AI/AiSafetyBanner',
  component: AiSafetyBanner,
  tags: ['autodocs'],
  args: {
    title: 'Verify important details before acting',
    description:
      'Responses are drafted from your connected workspace files and should be reviewed for final accuracy.',
    tone: 'info',
    dismissible: true,
    onDismiss: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Modeless AI guardrails and verification notice banner. Uses `role="region"` for informational/caution notices and `role="alert"` for critical restrictions.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof AiSafetyBanner>

export const Info: Story = {}

export const Warning: Story = {
  args: {
    tone: 'warning',
    title: 'Double-check calculations and dates',
    description: 'Some figures could not be matched to a verified source document.',
  },
}

export const Restricted: Story = {
  args: {
    tone: 'danger',
    title: 'Sensitive action requires manual confirmation',
    description: 'The assistant cannot modify billing or access permissions automatically.',
    dismissible: false,
  },
}

export const Neutral: Story = {
  args: {
    tone: 'neutral',
    title: 'Workspace privacy mode active',
    description: 'Your prompts and attachments stay private to this organization.',
  },
}
