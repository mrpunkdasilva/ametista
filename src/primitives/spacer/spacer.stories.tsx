import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '../box'
import { Spacer } from './spacer.primitives'

const meta = {
  title: 'Foundation/Primitives/Spacer',
  component: Spacer,
  tags: ['autodocs'],
  args: {
    size: 6,
    axis: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Spacing primitive to separate blocks without ad-hoc margins. Supports responsive values and `flex` mode to fill available space.',
      },
    },
  },
} satisfies Meta<typeof Spacer>

export default meta
type Story = StoryObj<typeof meta>

export const Vertical: Story = {
  render: (args) => (
    <div>
      <Box padding={3} background="muted" radius="md">
        Top block
      </Box>
      <Spacer {...args} />
      <Box padding={3} background="muted" radius="md">
        Bottom block
      </Box>
    </div>
  ),
}

export const HorizontalFlex: Story = {
  render: () => (
    <div className="flex w-96 items-center rounded-am-md border border-am-border p-3">
      <span>Left</span>
      <Spacer flex />
      <span>Right</span>
    </div>
  ),
}
