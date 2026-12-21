import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SortControl } from './sort-control'

const meta: Meta<typeof SortControl> = {
  title: 'Components/Data Display/SortControl',
  component: SortControl,
  tags: ['autodocs'],
  args: {
    options: [
      { value: 'updated', label: 'Last updated' },
      { value: 'name', label: 'Name' },
      { value: 'price', label: 'Price' },
      { value: 'rating', label: 'Rating' },
    ],
    defaultValue: { field: 'updated', direction: 'desc' },
    onValueChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible sort field selector and direction toggle for tables, cards, and filtered lists with polite live-region announcements.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof SortControl>

export const Default: Story = {}

export const Small: Story = {
  args: {
    size: 'sm',
    defaultValue: { field: 'name', direction: 'asc' },
  },
}

export const HiddenGroupLabel: Story = {
  args: {
    hideLabel: true,
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}
