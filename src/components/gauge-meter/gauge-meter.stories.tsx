import type { Meta, StoryObj } from '@storybook/react-vite'
import { GaugeMeter } from './gauge-meter'

const meta = {
  title: 'Components/Data Display/GaugeMeter',
  component: GaugeMeter,
  tags: ['autodocs'],
  args: {
    label: 'System reliability',
    value: 84,
    min: 0,
    max: 100,
    variant: 'semicircle',
    size: 'md',
    tone: 'auto',
    showValue: true,
    showBounds: true,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible SVG semicircular or linear gauge implementing `role="meter"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, and `aria-valuetext` with explicit dimensions for zero layout shift.',
      },
    },
  },
} satisfies Meta<typeof GaugeMeter>

export default meta
type Story = StoryObj<typeof meta>

export const Semicircle: Story = {}

export const Linear: Story = {
  args: {
    variant: 'linear',
    label: 'Storage quota',
    value: 64,
    unit: ' GB',
    max: 100,
    description: '64 GB of 100 GB workspace storage used.',
  },
}

export const WarningState: Story = {
  args: {
    value: 52,
    tone: 'auto',
    label: 'Latency budget',
    description: 'Approaching the 200ms INP threshold.',
  },
}

export const CriticalState: Story = {
  args: {
    value: 18,
    tone: 'auto',
    label: 'Battery reserve',
    description: 'Connect power soon to avoid interruption.',
  },
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-end gap-8">
      <GaugeMeter label="Small" value={72} size="sm" tone="primary" />
      <GaugeMeter label="Medium" value={72} size="md" tone="success" />
      <GaugeMeter label="Large" value={72} size="lg" tone="warning" />
    </div>
  ),
}
