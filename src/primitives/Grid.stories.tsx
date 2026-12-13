import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from './Box'
import { Grid } from './Grid'

const meta = {
  title: 'Fundação/Primitivos/Grid',
  component: Grid,
  tags: ['autodocs'],
  args: {
    columns: { mobile: 1, tablet: 2, desktop: 3 },
    space: 4,
    children: (
      <>
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <Box key={item} padding={4} border radius="md">
            Célula {item}
          </Box>
        ))}
      </>
    ),
  },
  parameters: {
    docs: {
      description: {
        component: 'Grade responsiva baseada em CSS Grid com colunas e espaçamento por breakpoint.',
      },
    },
  },
} satisfies Meta<typeof Grid>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
