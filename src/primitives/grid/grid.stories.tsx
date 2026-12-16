import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '../box'
import { Grid } from './grid.primitives'

const meta = {
  title: 'Foundation/Primitives/Grid',
  component: Grid,
  tags: ['autodocs'],
  args: {
    columns: { mobile: 1, tablet: 2, desktop: 3 },
    space: 4,
    children: (
      <>
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <Box key={item} padding={4} border radius="md">
            Cell {item}
          </Box>
        ))}
      </>
    ),
  },
  parameters: {
    docs: {
      description: {
        component: 'Responsive CSS Grid layout with per-breakpoint columns and spacing.',
      },
    },
  },
} satisfies Meta<typeof Grid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
