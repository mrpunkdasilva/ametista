import type { Meta, StoryObj } from '@storybook/react-vite'
import { Divider } from './divider'

const meta = {
  title: 'Components/Data Display/Divider',
  component: Divider,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Separator with `role="separator"`. The vertical variant sets `aria-orientation`.',
      },
    },
  },
} satisfies Meta<typeof Divider>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {
  render: () => (
    <div className="w-80">
      <Divider />
    </div>
  ),
}
export const WithLabel: Story = {
  render: () => (
    <div className="w-80">
      <Divider label="or continue with" />
    </div>
  ),
}
export const Vertical: Story = {
  render: () => (
    <div className="flex h-8 items-center gap-3">
      <span>Name</span>
      <Divider orientation="vertical" />
      <span>Phone</span>
    </div>
  ),
}
