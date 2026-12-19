import type { Meta, StoryObj } from '@storybook/react-vite'
import { FileCheckIcon, PackageIcon, StethoscopeIcon, TruckIcon } from '../icon'
import { Text } from '../../primitives'
import { Badge } from '../badge/badge'
import { StepTracker, Timeline, type TimelineItem } from './timeline'

const orderTrackingItems: TimelineItem[] = [
  {
    id: 'placed',
    title: 'Order placed',
    description: 'Payment confirmed and invoice #4821 generated.',
    timestamp: 'Dec 10, 09:15',
    dateTime: '2026-12-10T09:15:00Z',
    status: 'completed',
    icon: <FileCheckIcon aria-hidden="true" className="size-4" />,
  },
  {
    id: 'packed',
    title: 'Packed at warehouse',
    description: 'Items inspected and sealed for dispatch.',
    timestamp: 'Dec 10, 16:40',
    dateTime: '2026-12-10T16:40:00Z',
    status: 'completed',
    icon: <PackageIcon aria-hidden="true" className="size-4" />,
  },
  {
    id: 'transit',
    title: 'Out for delivery',
    description: 'Courier is on the way to your delivery address.',
    timestamp: 'Dec 11, 08:20',
    dateTime: '2026-12-11T08:20:00Z',
    status: 'current',
    icon: <TruckIcon aria-hidden="true" className="size-4" />,
    meta: <Badge tone="primary">Tracking #BR-90421</Badge>,
  },
  {
    id: 'delivered',
    title: 'Delivered',
    description: 'Estimated arrival before 18:00.',
    status: 'upcoming',
  },
]

const clinicalHistoryItems: TimelineItem[] = [
  {
    id: 'triage',
    title: 'Initial triage',
    description: 'Vitals recorded: BP 120/78 mmHg, HR 72 bpm, SpO2 99%.',
    timestamp: '08:10',
    dateTime: '2026-12-11T08:10:00Z',
    status: 'completed',
  },
  {
    id: 'consult',
    title: 'Cardiology consultation',
    description: 'Reviewed ECG results and adjusted daily dosage.',
    timestamp: '08:45',
    dateTime: '2026-12-11T08:45:00Z',
    status: 'completed',
    icon: <StethoscopeIcon aria-hidden="true" className="size-4" />,
    meta: <Badge tone="success">Notes signed</Badge>,
  },
  {
    id: 'lab',
    title: 'Blood panel pending',
    description: 'Sample flagged for re-collection due to hemolysis.',
    timestamp: '09:30',
    dateTime: '2026-12-11T09:30:00Z',
    status: 'error',
    meta: <Badge tone="danger">Action required</Badge>,
  },
  {
    id: 'followup',
    title: 'Follow-up review',
    description: 'Scheduled after updated lab results are available.',
    status: 'upcoming',
  },
]

const roadmapItems: TimelineItem[] = [
  {
    id: 'q1',
    title: 'Q1 — Design Tokens & Primitives',
    description: 'Unified color tokens, spacing scale, and semantic layout primitives.',
    timestamp: 'Jan 2026',
    dateTime: '2026-01',
    status: 'completed',
  },
  {
    id: 'q2',
    title: 'Q2 — Core Component Suite',
    description: 'Delivered accessible forms, dialogs, drawers, and data tables.',
    timestamp: 'Apr 2026',
    dateTime: '2026-04',
    status: 'completed',
  },
  {
    id: 'q3',
    title: 'Q3 — Advanced Data Visualization',
    description: 'Expanding timeline variants, charts, and keyboard navigation.',
    timestamp: 'Jul 2026',
    dateTime: '2026-07',
    status: 'current',
    meta: <Badge tone="primary">In progress</Badge>,
  },
  {
    id: 'q4',
    title: 'Q4 — Multi-brand Theming',
    description: 'Runtime theme switching and automated visual regression checks.',
    timestamp: 'Oct 2026',
    dateTime: '2026-10',
    status: 'upcoming',
  },
]

const auditLogItems: TimelineItem[] = [
  {
    id: 'log-1',
    title: 'Role permissions updated by admin@opala.dev',
    description: 'Added read-only billing access to workspace members.',
    timestamp: '14:02',
    dateTime: '2026-12-11T14:02:00Z',
    status: 'completed',
  },
  {
    id: 'log-2',
    title: 'API key rotated for production gateway',
    timestamp: '14:18',
    dateTime: '2026-12-11T14:18:00Z',
    status: 'completed',
  },
  {
    id: 'log-3',
    title: 'Webhook delivery failed (HTTP 502)',
    description: 'Retrying automatically in 5 minutes.',
    timestamp: '14:35',
    dateTime: '2026-12-11T14:35:00Z',
    status: 'error',
  },
  {
    id: 'log-4',
    title: 'Scheduled database snapshot running',
    timestamp: '14:40',
    dateTime: '2026-12-11T14:40:00Z',
    status: 'current',
  },
]

const collapsibleItems: TimelineItem[] = [
  {
    id: 'spec',
    title: 'Architecture specification approved',
    description: 'Reviewed and signed off by platform engineering.',
    details: (
      <Text variant="caption" color="muted">
        ADR-014 published with latency budgets and fallback strategy.
      </Text>
    ),
    timestamp: 'Dec 08',
    dateTime: '2026-12-08',
    status: 'completed',
  },
  {
    id: 'rollout',
    title: 'Canary deployment active',
    description: 'Traffic split at 10% across eu-west-1 and sa-east-1.',
    details: (
      <Text variant="caption" color="muted">
        Error rate 0.02%, p95 latency 42ms. Monitoring for 24 hours.
      </Text>
    ),
    timestamp: 'Dec 11',
    dateTime: '2026-12-11',
    status: 'current',
    meta: <Badge tone="primary">Canary 10%</Badge>,
  },
  {
    id: 'ga',
    title: 'General availability',
    description: 'Full rollout to 100% of production traffic.',
    status: 'upcoming',
  },
]

const stepTrackerSteps = [
  {
    id: 'account',
    title: 'Account setup',
    description: 'Credentials verified',
    timestamp: '10:00',
    dateTime: '2026-12-11T10:00:00Z',
  },
  {
    id: 'identity',
    title: 'Identity check',
    description: 'Document uploaded',
    timestamp: '10:08',
    dateTime: '2026-12-11T10:08:00Z',
  },
  {
    id: 'review',
    title: 'Compliance review',
    description: 'In progress',
  },
  {
    id: 'activation',
    title: 'Activation',
    description: 'Ready to launch',
  },
]

const meta = {
  title: 'Components/Data/Timeline',
  component: Timeline,
  tags: ['autodocs'],
  args: {
    items: orderTrackingItems,
    variant: 'default',
    orientation: 'vertical',
    ariaLabel: 'Order tracking timeline',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'alternating', 'compact', 'cards', 'milestone', 'collapsible'],
    },
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Chronological timeline and step-progress tracker built with semantic primitives. Marks active entries with `aria-current="step"` and renders timestamps inside `<time>`.',
      },
    },
  },
} satisfies Meta<typeof Timeline>

export default meta
type Story = StoryObj<typeof meta>

export const OrderTracking: Story = {}

export const ClinicalHistory: Story = {
  args: {
    items: clinicalHistoryItems,
    ariaLabel: 'Clinical history timeline',
  },
}

export const StepTrackerHorizontal: Story = {
  render: () => (
    <StepTracker
      steps={stepTrackerSteps}
      currentStepIndex={2}
      orientation="horizontal"
      ariaLabel="Onboarding step progress"
    />
  ),
}

export const AlternatingRoadmap: Story = {
  args: {
    items: roadmapItems,
    variant: 'alternating',
    ariaLabel: 'Product roadmap timeline',
  },
}

export const CompactAuditLog: Story = {
  args: {
    items: auditLogItems,
    variant: 'compact',
    ariaLabel: 'Audit log timeline',
  },
}

export const CardsTimeline: Story = {
  args: {
    items: clinicalHistoryItems,
    variant: 'cards',
    ariaLabel: 'Clinical cards timeline',
  },
}

export const MilestoneProgress: Story = {
  args: {
    items: orderTrackingItems,
    variant: 'milestone',
    ariaLabel: 'Delivery milestones',
  },
}

export const CollapsibleDetails: Story = {
  args: {
    items: collapsibleItems,
    variant: 'collapsible',
    ariaLabel: 'Release rollout timeline',
  },
}
