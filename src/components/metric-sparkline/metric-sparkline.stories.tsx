import type { Meta, StoryObj } from '@storybook/react-vite'
import { MetricSparkline } from './metric-sparkline'

const meta = {
  title: 'Components/Data/MetricSparkline',
  component: MetricSparkline,
  tags: ['autodocs'],
  args: {
    label: 'Weekly active users',
    data: [120, 134, 128, 152, 174, 196, 218],
    value: '218',
    delta: '+18.4%',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Compact inline SVG trend sparkline with explicit dimensions to prevent layout shift, directional trend iconography, and an auto-generated accessible summary.',
      },
    },
  },
} satisfies Meta<typeof MetricSparkline>

export default meta
type Story = StoryObj<typeof meta>

export const PositiveTrend: Story = {}

export const NegativeTrend: Story = {
  args: {
    label: 'Bounce rate',
    data: [44, 41, 43, 39, 36, 32],
    value: '32%',
    delta: '-12.0%',
    tone: 'negative',
  },
}

export const SteadyPrimary: Story = {
  args: {
    label: 'API latency',
    data: [82, 84, 81, 83, 82, 82],
    value: '82 ms',
    delta: '0.0%',
    tone: 'primary',
  },
}

export const CompactBare: Story = {
  args: {
    label: 'Throughput',
    hideLabel: true,
    data: [12, 19, 17, 25, 31, 28, 36],
  },
}
