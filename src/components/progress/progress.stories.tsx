import type { Meta, StoryObj } from '@storybook/react-vite'
import { Progress } from './progress'

const meta = {
  title: 'Components/Feedback/Progress',
  component: Progress,
  tags: ['autodocs'],
  args: { label: 'Order progress', value: 60, showValue: true },
  parameters: {
    docs: {
      description: {
        component:
          'Progress bar with `role="progressbar"`, `aria-valuenow`, minimum, and maximum values. The text label complements keyboard and screen reader output.',
      },
    },
  },
} satisfies Meta<typeof Progress>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Completed: Story = { args: { value: 100 } }
export const WithoutPercentage: Story = { args: { showValue: false } }
