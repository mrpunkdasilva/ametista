import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from '../text'
import { Time } from './time.primitives'

const meta = {
  title: 'Foundation/Primitives/Time',
  component: Time,
  tags: ['autodocs'],
  args: {
    dateTime: '2026-12-16T15:00:00Z',
    children: 'December 16, 2026',
    className: 'font-medium text-am-foreground',
  },
  parameters: {
    docs: {
      description: {
        component: 'Semantic `<time>` primitive for machine-readable dates and timestamps.',
      },
    },
  },
} satisfies Meta<typeof Time>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Text variant="body-small" color="muted">
      Published on <Time {...args} />
    </Text>
  ),
}
