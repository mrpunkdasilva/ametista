import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '../box'
import { Stack } from './stack.primitives'

const meta = {
  title: 'Foundation/Primitives/Stack',
  component: Stack,
  tags: ['autodocs'],
  args: {
    space: 3,
    direction: 'column',
    children: (
      <>
        <Box padding={3} background="muted" radius="md">
          Item 1
        </Box>
        <Box padding={3} background="muted" radius="md">
          Item 2
        </Box>
        <Box padding={3} background="muted" radius="md">
          Item 3
        </Box>
      </>
    ),
  },
  parameters: {
    docs: {
      description: {
        component: 'Stacks elements in a column or row with responsive spacing and direction.',
      },
    },
  },
} satisfies Meta<typeof Stack>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Horizontal: Story = {
  args: { direction: 'row', space: 4 },
}
