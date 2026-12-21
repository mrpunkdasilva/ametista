import type { Meta, StoryObj } from '@storybook/react-vite'
import { BarList } from './bar-list'

const sampleData = [
  { id: '1', name: 'Organic Search', value: 1240 },
  { id: '2', name: 'Direct', value: 860 },
  { id: '3', name: 'Social Media', value: 540 },
  { id: '4', name: 'Referral', value: 310, href: 'https://example.com', target: '_blank' },
]

const meta = {
  title: 'Components/Data Display/BarList',
  component: BarList,
  tags: ['autodocs'],
  args: {
    data: sampleData,
    sortOrder: 'descending',
    label: 'Acquisition channels',
    valueFormatter: (value: number) => `${value.toLocaleString('en-US')} visits`,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Horizontal proportional bar comparison list with compositor-only scaleX rendering and accessible links.',
      },
    },
  },
} satisfies Meta<typeof BarList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SuccessTone: Story = {
  args: {
    tone: 'success',
  },
}

export const CustomMaxScale: Story = {
  args: {
    maxValue: 2000,
    sortOrder: 'none',
  },
}

export const Empty: Story = {
  args: {
    data: [],
    emptyLabel: 'No traffic data available yet.',
  },
}
