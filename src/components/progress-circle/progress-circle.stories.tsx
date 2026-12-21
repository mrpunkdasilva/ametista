import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProgressCircle } from './progress-circle'

const meta = {
  title: 'Components/Feedback/ProgressCircle',
  component: ProgressCircle,
  tags: ['autodocs'],
  args: {
    label: 'Profile completion',
    value: 68,
    size: 'md',
    tone: 'primary',
    showValue: true,
    showLabel: false,
    indeterminate: false,
  },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    size: { control: 'select', options: ['sm', 'md', 'lg', 'xl'] },
    tone: { control: 'select', options: ['primary', 'success', 'warning', 'danger'] },
    showValue: { control: 'boolean' },
    showLabel: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Circular SVG progress indicator with fixed dimensions to prevent layout shift, reduced-motion awareness, and full `role="progressbar"` accessibility.',
      },
    },
  },
} satisfies Meta<typeof ProgressCircle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-6">
      <ProgressCircle label="Small progress" value={35} size="sm" showLabel />
      <ProgressCircle label="Medium progress" value={60} size="md" showLabel />
      <ProgressCircle label="Large progress" value={85} size="lg" showLabel />
      <ProgressCircle label="Extra large progress" value={100} size="xl" tone="success" showLabel />
    </div>
  ),
}

export const Tones: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-6">
      <ProgressCircle label="Primary" value={65} tone="primary" showLabel />
      <ProgressCircle label="Success" value={100} tone="success" showLabel />
      <ProgressCircle label="Warning" value={45} tone="warning" showLabel />
      <ProgressCircle label="Danger" value={15} tone="danger" showLabel />
    </div>
  ),
}

export const CustomValueText: Story = {
  args: {
    label: 'Onboarding steps',
    value: 3,
    max: 5,
    valueText: '3/5',
    size: 'lg',
    showLabel: true,
  },
}

export const Indeterminate: Story = {
  args: {
    label: 'Processing document',
    indeterminate: true,
    showLabel: true,
  },
}
