import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { OnboardingChecklist } from './onboarding-checklist'

const meta: Meta<typeof OnboardingChecklist> = {
  title: 'Components/Feedback/OnboardingChecklist',
  component: OnboardingChecklist,
  tags: ['autodocs'],
  args: {
    title: 'Workspace setup',
    description: 'Complete these steps to get your team ready.',
    collapsible: true,
    onToggleItem: fn(),
    onCompletedIdsChange: fn(),
    items: [
      {
        id: 'account',
        title: 'Create your organization',
        description: 'Set workspace name, timezone, and currency.',
        completed: true,
        badge: '1 min',
      },
      {
        id: 'team',
        title: 'Invite your team',
        description: 'Add collaborators with role-based permissions.',
        badge: '2 min',
        actionLabel: 'Invite members',
        onAction: fn(),
      },
      {
        id: 'billing',
        title: 'Configure billing alerts',
        description: 'Avoid unexpected usage spikes with threshold alerts.',
        badge: 'Optional',
        actionLabel: 'Set limits',
        onAction: fn(),
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Interactive onboarding progress checklist built with native checkboxes, GPU-composited progress tracking, collapsible body, and polite live-region announcements.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof OnboardingChecklist>

export const Default: Story = {}

export const AllCompleted: Story = {
  args: {
    defaultCompletedIds: ['account', 'team', 'billing'],
    completionMessage: 'All setup steps are complete. Your workspace is ready!',
  },
}
