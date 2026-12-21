import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../badge'
import { SeparatorLabel } from './separator-label'

const meta = {
  title: 'Components/Data Display/SeparatorLabel',
  component: SeparatorLabel,
  tags: ['autodocs'],
  args: {
    label: 'Or continue with',
    variant: 'text',
    tone: 'neutral',
    align: 'center',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Horizontal divider with a centered or aligned text, pill, or badge label using `role="separator"`.',
      },
    },
  },
  render: (args) => (
    <div className="w-96">
      <SeparatorLabel {...args} />
    </div>
  ),
} satisfies Meta<typeof SeparatorLabel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Pill: Story = {
  args: {
    label: 'Today',
    variant: 'pill',
    tone: 'primary',
  },
}

export const BadgeTones: Story = {
  render: () => (
    <div className="flex w-96 flex-col gap-5">
      <SeparatorLabel variant="badge" tone="neutral" label="Neutral" />
      <SeparatorLabel variant="badge" tone="primary" label="Unread messages" />
      <SeparatorLabel variant="badge" tone="success" label="Completed" />
      <SeparatorLabel variant="badge" tone="warning" label="Pending review" />
      <SeparatorLabel variant="badge" tone="danger" label="Attention required" />
    </div>
  ),
}

export const Alignments: Story = {
  render: () => (
    <div className="flex w-96 flex-col gap-5">
      <SeparatorLabel align="start" label="Start aligned" />
      <SeparatorLabel align="center" label="Center aligned" />
      <SeparatorLabel align="end" label="End aligned" />
    </div>
  ),
}

export const WithBadgeComponent: Story = {
  render: () => (
    <div className="w-96">
      <SeparatorLabel>
        <Badge tone="primary" appearance="soft">
          Updated today
        </Badge>
      </SeparatorLabel>
    </div>
  ),
}
