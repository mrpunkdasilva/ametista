import type { Meta, StoryObj } from '@storybook/react-vite'
import { Skeleton } from './skeleton'

const meta = {
  title: 'Components/Feedback/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Loading placeholder hidden from screen readers. The container should use `aria-busy` and provide equivalent text when ready.',
      },
    },
  },
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Line: Story = {
  args: { width: 280, height: 16, variant: 'text' },
}
export const TextLines: Story = {
  args: { width: 280, height: 14, variant: 'text', lines: 3 },
}
export const Card: Story = {
  render: () => (
    <div className="flex w-72 flex-col gap-3" aria-busy="true">
      <Skeleton height={140} />
      <Skeleton width="70%" variant="text" />
      <Skeleton width="45%" variant="text" />
    </div>
  ),
}
export const Avatar: Story = { args: { circle: true, width: 48, height: 48 } }
