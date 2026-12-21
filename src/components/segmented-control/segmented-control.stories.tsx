import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { LayoutGridIcon, ListIcon, MoonIcon, SunIcon } from '../icon'
import { SegmentedControl } from './segmented-control'

const meta = {
  title: 'Components/Selection/SegmentedControl',
  component: SegmentedControl,
  tags: ['autodocs'],
  args: {
    label: 'Timeframe',
    defaultValue: 'week',
    onValueChange: fn(),
    options: [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week' },
      { value: 'month', label: 'Month' },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible mutually exclusive segmented toggle group implementing the WAI-ARIA Radio Group pattern with roving tabindex and arrow key navigation.',
      },
    },
  },
} satisfies Meta<typeof SegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithIcons: Story = {
  args: {
    label: 'Appearance',
    defaultValue: 'light',
    options: [
      {
        value: 'light',
        label: 'Light',
        icon: <SunIcon aria-hidden="true" className="size-4" />,
      },
      {
        value: 'dark',
        label: 'Dark',
        icon: <MoonIcon aria-hidden="true" className="size-4" />,
      },
    ],
  },
}

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-4">
      <SegmentedControl {...args} size="sm" label="Small segmented control" />
      <SegmentedControl {...args} size="md" label="Medium segmented control" />
      <SegmentedControl {...args} size="lg" label="Large segmented control" />
    </div>
  ),
}

export const FullWidth: Story = {
  args: {
    label: 'View layout',
    defaultValue: 'grid',
    fullWidth: true,
    options: [
      {
        value: 'grid',
        label: 'Grid view',
        icon: <LayoutGridIcon aria-hidden="true" className="size-4" />,
      },
      {
        value: 'list',
        label: 'List view',
        icon: <ListIcon aria-hidden="true" className="size-4" />,
      },
    ],
  },
  render: (args) => (
    <div className="w-80">
      <SegmentedControl {...args} />
    </div>
  ),
}

export const WithDisabledOption: Story = {
  args: {
    label: 'Subscription plan',
    defaultValue: 'monthly',
    options: [
      { value: 'monthly', label: 'Monthly' },
      { value: 'quarterly', label: 'Quarterly', disabled: true },
      { value: 'annual', label: 'Annual' },
    ],
  },
}
