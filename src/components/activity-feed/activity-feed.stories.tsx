import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Badge } from '../badge/badge'
import { ActivityFeed, type ActivityFeedItem } from './activity-feed'

const sampleEvents: ActivityFeedItem[] = [
  {
    id: 'evt-1',
    actor: { name: 'Ametista Assistant', isAgent: true },
    action: 'generated draft for',
    target: 'Annual Accessibility Audit',
    href: '#audit',
    description: 'Synthesized 5 findings with traceable references.',
    timestamp: 'Just now',
    dateTime: '2026-12-19T23:05:00Z',
    category: 'ai',
    meta: <Badge tone="primary">Grounded · 5 sources</Badge>,
  },
  {
    id: 'evt-2',
    actor: { name: 'Marina Costa', avatarInitials: 'MC', roleLabel: 'Lead Editor' },
    action: 'approved changes in',
    target: 'Design Tokens Spec',
    timestamp: '14 min ago',
    dateTime: '2026-12-19T22:51:00Z',
    category: 'success',
  },
  {
    id: 'evt-3',
    actor: { name: 'Workspace Monitor' },
    action: 'detected stale reference in',
    target: 'Vendor SLA 2024',
    description: 'Document has not been updated in over 180 days.',
    timestamp: '2 hours ago',
    dateTime: '2026-12-19T21:05:00Z',
    category: 'warning',
  },
]

const meta: Meta<typeof ActivityFeed> = {
  title: 'Components/Data Display/ActivityFeed',
  component: ActivityFeed,
  tags: ['autodocs'],
  args: {
    title: 'Workspace activity',
    items: sampleEvents,
    onLoadMore: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Chronological event and audit stream list supporting human and AI assistant actors, semantic `<time>` stamps, zero-CLS skeletons, and non-interruptive live status announcements.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof ActivityFeed>

export const Default: Story = {}

export const AuditMode: Story = {
  args: {
    variant: 'audit',
    hasMore: true,
  },
}

export const Compact: Story = {
  args: {
    variant: 'compact',
  },
}

export const Loading: Story = {
  args: {
    items: [],
    loading: true,
    skeletonCount: 3,
  },
}

export const Empty: Story = {
  args: {
    items: [],
  },
}
