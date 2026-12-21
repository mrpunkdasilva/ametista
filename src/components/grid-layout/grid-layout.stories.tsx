import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../card'
import { GridLayout } from './grid-layout'

const meta = {
  title: 'Components/Layout/GridLayout',
  component: GridLayout,
  tags: ['autodocs'],
  args: {
    columns: { mobile: 1, tablet: 2, desktop: 3 },
    gap: 4,
    align: 'stretch',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Responsive CSS Grid layout wrapper with per-breakpoint columns and gaps, intrinsic `auto-fit` tracks via `minItemWidth`, and spanning cells via `GridLayout.Item`.',
      },
    },
  },
} satisfies Meta<typeof GridLayout>

export default meta
type Story = StoryObj<typeof meta>

export const ResponsiveColumns: Story = {
  render: (args) => (
    <GridLayout {...args}>
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <Card key={item} variant="outlined" className="p-4">
          <p className="text-sm font-semibold text-am-foreground">Card {item}</p>
          <p className="mt-1 text-xs text-am-muted">Responsive grid cell content.</p>
        </Card>
      ))}
    </GridLayout>
  ),
}

export const AutoFitCards: Story = {
  args: {
    minItemWidth: '220px',
    gap: 4,
  },
  render: (args) => (
    <GridLayout {...args}>
      {['Analytics', 'Billing', 'Security', 'Integrations'].map((title) => (
        <Card key={title} variant="filled" className="p-4">
          <p className="text-sm font-semibold text-am-foreground">{title}</p>
          <p className="mt-1 text-xs text-am-muted">
            Automatically wraps based on available space.
          </p>
        </Card>
      ))}
    </GridLayout>
  ),
}

export const AsymmetricSpans: Story = {
  args: {
    as: 'ul',
    columns: { mobile: 1, tablet: 2, desktop: 4 },
    gap: 4,
  },
  render: (args) => (
    <GridLayout {...args}>
      <GridLayout.Item as="li" colSpan={{ mobile: 1, tablet: 2, desktop: 2 }} rowSpan={2}>
        <Card variant="elevated" className="h-full p-5">
          <p className="text-base font-semibold text-am-foreground">Featured metric</p>
          <p className="mt-1 text-xs text-am-muted">Spans 2 columns and 2 rows on desktop.</p>
        </Card>
      </GridLayout.Item>
      <GridLayout.Item as="li">
        <Card variant="outlined" className="p-4">
          <p className="text-sm font-medium text-am-foreground">Latency</p>
        </Card>
      </GridLayout.Item>
      <GridLayout.Item as="li">
        <Card variant="outlined" className="p-4">
          <p className="text-sm font-medium text-am-foreground">Uptime</p>
        </Card>
      </GridLayout.Item>
      <GridLayout.Item as="li" colSpan={{ mobile: 1, tablet: 2, desktop: 2 }}>
        <Card variant="outlined" className="p-4">
          <p className="text-sm font-medium text-am-foreground">Throughput summary</p>
        </Card>
      </GridLayout.Item>
    </GridLayout>
  ),
}
