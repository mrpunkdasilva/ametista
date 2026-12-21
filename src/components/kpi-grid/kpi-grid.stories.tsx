import type { Meta, StoryObj } from '@storybook/react-vite'
import { ActivityIcon, CheckCircleIcon, DollarSignIcon, UsersIcon } from '../icon'
import { Badge } from '../badge/badge'
import { KpiCard, KpiGrid, type KpiItem } from './kpi-grid'

const dashboardItems: KpiItem[] = [
  {
    id: 'mrr',
    label: 'Monthly Recurring Revenue',
    value: '$84,210',
    delta: '+12.4%',
    deltaTone: 'positive',
    deltaLabel: 'vs. prior 30 days',
    icon: <DollarSignIcon className="size-4" />,
    href: '#mrr',
  },
  {
    id: 'active-users',
    label: 'Active Customers',
    value: '3,418',
    delta: '+5.8%',
    deltaTone: 'positive',
    deltaLabel: 'vs. prior 30 days',
    icon: <UsersIcon className="size-4" />,
  },
  {
    id: 'error-rate',
    label: 'Failed Requests',
    value: '0.42%',
    delta: '+0.11%',
    deltaTone: 'negative',
    deltaLabel: 'above 0.30% target',
    icon: <ActivityIcon className="size-4" />,
    badge: <Badge tone="warning">Watch</Badge>,
  },
  {
    id: 'uptime',
    label: 'API Availability',
    value: '99.98%',
    delta: '0.00%',
    deltaTone: 'neutral',
    deltaLabel: 'SLA met',
    icon: <CheckCircleIcon className="size-4" />,
  },
]

const meta = {
  title: 'Components/Data Display/KpiGrid',
  component: KpiGrid,
  tags: ['autodocs'],
  args: {
    items: dashboardItems,
    density: 'comfortable',
    loading: false,
  },
  argTypes: {
    density: {
      control: 'select',
      options: ['comfortable', 'compact'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Responsive KPI dashboard card grid supporting data-driven items or composable `KpiCard` children, tabular numerals, non-color-only trend indicators, and zero-CLS loading skeletons.',
      },
    },
  },
} satisfies Meta<typeof KpiGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CompactTwoColumns: Story = {
  args: {
    density: 'compact',
    columns: { mobile: 1, tablet: 2, desktop: 2 },
  },
}

export const LoadingSkeleton: Story = {
  args: {
    loading: true,
    skeletonCount: 4,
  },
}

export const ComposableCards: Story = {
  render: () => (
    <KpiGrid columns={{ mobile: 1, tablet: 3, desktop: 3 }}>
      <KpiCard
        label="Conversion Rate"
        value="4.65%"
        delta="+0.8%"
        deltaTone="positive"
        description="Checkout completion across web & mobile"
      />
      <KpiCard
        label="Average Order Value"
        value="$128.40"
        delta="-1.2%"
        deltaTone="negative"
        deltaLabel="vs. last week"
      />
      <KpiCard
        label="Fulfillment SLA"
        value="98.4%"
        badge={<Badge tone="success">On track</Badge>}
        href="#sla"
      />
    </KpiGrid>
  ),
}
