import type { Meta, StoryObj } from '@storybook/react-vite'
import { BarChartIcon, GaugeIcon } from '../icon'
import { StatComparison } from './stat-comparison'

const meta: Meta<typeof StatComparison> = {
  title: 'Components/Data Display/StatComparison',
  component: StatComparison,
  tags: ['autodocs'],
  args: {
    label: 'Monthly revenue',
    previousLabel: 'Last month',
    previousValue: '$12,400',
    currentLabel: 'This month',
    currentValue: '$15,500',
    delta: '+25.0%',
    trend: 'up',
    description: 'Compared against the prior 30-day billing window.',
    icon: <BarChartIcon className="size-4" />,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Before/after or period-over-period comparison card pairing baseline and current values in a semantic definition list.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof StatComparison>

export const PeriodOverPeriod: Story = {}

export const LatencyImprovement: Story = {
  args: {
    label: 'P95 response latency',
    previousLabel: 'Before caching',
    previousValue: '420 ms',
    currentLabel: 'After caching',
    currentValue: '165 ms',
    delta: '-60.7%',
    trend: 'down',
    sentiment: 'positive',
    description: 'Lower latency indicates faster user-perceived responses.',
    icon: <GaugeIcon className="size-4" />,
  },
}

export const Stacked: Story = {
  args: {
    layout: 'stacked',
    label: 'Conversion rate',
    previousValue: '3.8%',
    currentValue: '3.2%',
    delta: '-0.6 pp',
    trend: 'down',
    sentiment: 'negative',
  },
}
