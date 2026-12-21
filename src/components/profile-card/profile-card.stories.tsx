import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProfileCard } from './profile-card'

const meta = {
  title: 'Components/Data Display/ProfileCard',
  component: ProfileCard,
  tags: ['autodocs'],
  args: {
    name: 'Marina Costa',
    subtitle: 'Staff Frontend Engineer',
    initials: 'MC',
    verified: true,
    status: 'online',
    location: 'Florianópolis, BR',
    bio: 'Focuses on Web Performance, accessibility architecture, and resilient React components.',
    highlights: ['WCAG 2.2', 'Core Web Vitals', 'TypeScript'],
    metrics: [
      { label: 'Components', value: 48 },
      { label: 'Audits', value: 19 },
      { label: 'Response', value: '< 2h' },
    ],
  },
  argTypes: {
    kind: { control: 'select', options: ['user', 'agent'] },
    variant: { control: 'select', options: ['elevated', 'outlined', 'filled'] },
    orientation: { control: 'select', options: ['vertical', 'horizontal'] },
    status: { control: 'select', options: ['online', 'busy', 'away', 'offline'] },
    verified: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'User and AI agent summary card featuring zero-CLS avatar sizing, accessible availability indicators, semantic metrics, capability chips, and isolated action slots.',
      },
    },
  },
} satisfies Meta<typeof ProfileCard>

export default meta
type Story = StoryObj<typeof meta>

export const UserProfile: Story = {
  args: {
    actions: (
      <>
        <button
          type="button"
          className="min-h-9 cursor-pointer rounded-am-md bg-am-primary px-3.5 py-1.5 text-xs font-semibold text-am-primary-fg hover:bg-am-primary-hover"
        >
          Send message
        </button>
        <button
          type="button"
          className="min-h-9 cursor-pointer rounded-am-md border border-am-border bg-am-surface px-3.5 py-1.5 text-xs font-semibold text-am-foreground hover:bg-am-surface-muted"
        >
          View profile
        </button>
      </>
    ),
  },
}

export const AgentProfile: Story = {
  args: {
    kind: 'agent',
    name: 'Opala Billing Assistant',
    subtitle: 'Invoice & Subscription Specialist',
    initials: 'OB',
    verified: true,
    verifiedLabel: 'Verified AI agent',
    status: 'online',
    statusLabel: 'Ready to assist',
    location: undefined,
    bio: 'Explains plan charges, drafts credit memos, and escalates complex disputes to human specialists.',
    highlights: ['Invoice explanation', 'Plan comparison', 'Human handoff'],
    metrics: [
      { label: 'Avg. reply', value: '1.2s' },
      { label: 'Resolution', value: '94%' },
      { label: 'Sources', value: 'Grounded' },
    ],
  },
}

export const Horizontal: Story = {
  args: {
    orientation: 'horizontal',
    variant: 'outlined',
    actions: (
      <button
        type="button"
        className="min-h-9 cursor-pointer rounded-am-md bg-am-primary px-3.5 py-1.5 text-xs font-semibold text-am-primary-fg hover:bg-am-primary-hover"
      >
        Connect
      </button>
    ),
  },
}
