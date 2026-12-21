import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../badge'
import { Button } from '../button'
import { SummaryCard } from './summary-card'

const meta = {
  title: 'Components/Data Display/SummaryCard',
  component: SummaryCard,
  tags: ['autodocs'],
  args: {
    title: 'Order summary',
    description: 'Review your items before payment.',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Structured summary card for checkout, billing, and task execution breakdowns with semantic definition list items, token tones, and tabular-nums alignment.',
      },
    },
  },
} satisfies Meta<typeof SummaryCard>

export default meta
type Story = StoryObj<typeof meta>

export const Checkout: Story = {
  render: () => (
    <div className="max-w-md">
      <SummaryCard
        title="Checkout summary"
        description="Order #AM-2048"
        status={<Badge tone="primary">Annual</Badge>}
        headerAction={
          <Button variant="tertiary" size="sm">
            Edit
          </Button>
        }
        items={[
          {
            id: 'workspace',
            label: 'Design System Workspace',
            description: '5 seats × $18.00 / month',
            value: '$90.00',
          },
          {
            id: 'discount',
            label: 'Team bundle discount',
            badge: <Badge tone="success">-15%</Badge>,
            value: '-$13.50',
            tone: 'success',
          },
          {
            id: 'onboarding',
            label: 'Onboarding fee',
            value: '$49.00',
            tone: 'muted',
            strikethrough: true,
          },
          {
            id: 'tax',
            label: 'Estimated tax',
            value: '$6.12',
            tone: 'muted',
          },
        ]}
        total={{
          label: 'Total due today',
          description: 'Billed annually · Cancel anytime',
          value: '$82.62',
        }}
        footer={
          <Button variant="primary" className="w-full">
            Confirm and pay
          </Button>
        }
      />
    </div>
  ),
}

export const TaskBreakdown: Story = {
  render: () => (
    <div className="max-w-md">
      <SummaryCard
        variant="filled"
        title="Workflow execution"
        status={<Badge tone="success">Completed</Badge>}
        items={[
          { label: 'Files audited', value: '142', tone: 'default' },
          { label: 'Passed checks', value: '139', tone: 'success' },
          { label: 'Warnings', value: '3', tone: 'warning' },
          { label: 'Blocking failures', value: '0', tone: 'muted' },
        ]}
        total={{
          label: 'Duration',
          value: '1.84 s',
        }}
      />
    </div>
  ),
}
