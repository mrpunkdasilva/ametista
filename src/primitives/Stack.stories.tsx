import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from './Box'
import { Stack } from './Stack'

const meta = {
  title: 'Fundação/Primitivos/Stack',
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
        component: 'Empilha elementos em coluna ou linha com espaçamento e direção responsivos.',
      },
    },
  },
} satisfies Meta<typeof Stack>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Horizontal: Story = {
  args: { direction: 'row', space: 4 },
}
