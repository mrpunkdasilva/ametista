import type { Meta, StoryObj } from '@storybook/react-vite'
import { Grid } from '../../primitives'
import { ActivityIcon, DollarSignIcon, UsersIcon } from '../icon'
import { DataCard } from './data-card'

const meta = {
  title: 'Components/Data Display/DataCard',
  component: DataCard,
  tags: ['autodocs'],
  args: {
    title: 'Monthly Recurring Revenue',
    value: '$48,250',
    delta: {
      value: '+14.2%',
      direction: 'up',
      label: 'vs. previous 30 days',
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'KPI and metric summary card with tabular figures, non-color directional delta indicators, custom sentiment mapping, and zero-CLS loading skeletons.',
      },
    },
  },
} satisfies Meta<typeof DataCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    icon: <DollarSignIcon className="size-4" />,
    description: 'Across 412 active accounts',
  },
}

export const InvertedSentiment: Story = {
  args: {
    title: 'Customer churn rate',
    value: '1.8%',
    delta: {
      value: '-0.6%',
      direction: 'down',
      sentiment: 'positive',
      label: 'Lowest in 6 months',
    },
    icon: <ActivityIcon className="size-4" />,
  },
}

export const LoadingState: Story = {
  args: {
    title: 'Active users',
    value: '12,480',
    loading: true,
  },
}

export const DashboardGrid: Story = {
  render: () => (
    <Grid columns={{ mobile: 1, tablet: 3 }} space={4}>
      <DataCard
        title="Net revenue"
        value="$128,400"
        delta={{ value: '+18.4%', direction: 'up', label: 'vs. last month' }}
        icon={<DollarSignIcon className="size-4" />}
      />
      <DataCard
        title="Active subscribers"
        value="3,942"
        delta={{ value: '+4.1%', direction: 'up', label: '154 new seats' }}
        icon={<UsersIcon className="size-4" />}
      />
      <DataCard
        title="Support response time"
        value="14m"
        delta={{ value: '+3m', direction: 'up', sentiment: 'negative', label: 'SLA target: 10m' }}
        icon={<ActivityIcon className="size-4" />}
      />
    </Grid>
  ),
}
