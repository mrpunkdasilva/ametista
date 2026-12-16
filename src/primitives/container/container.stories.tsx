import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '../box'
import { Container } from './container.primitives'

const meta = {
  title: 'Foundation/Primitives/Container',
  component: Container,
  tags: ['autodocs'],
  args: {
    maxWidth: 'md',
    children: (
      <Box padding={4} background="muted" radius="md" border>
        Centered content with controlled maximum width.
      </Box>
    ),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Centered structural container with maximum width presets and responsive horizontal padding.',
      },
    },
  },
} satisfies Meta<typeof Container>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Small: Story = { args: { maxWidth: 'sm' } }
