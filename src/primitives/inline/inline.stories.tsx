import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '../box'
import { Inline } from './inline.primitives'

const meta = {
  title: 'Foundation/Primitives/Inline',
  component: Inline,
  tags: ['autodocs'],
  args: {
    space: 2,
    verticalSpace: 2,
    className: 'max-w-sm',
    children: (
      <>
        {['Painkiller', 'Antipyretic', 'Vitamin C', 'Generic'].map((item) => (
          <Box key={item} padding={2} background="muted" radius="full">
            {item}
          </Box>
        ))}
      </>
    ),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Arranges items inline with automatic wrapping and independent horizontal and vertical spacing control.',
      },
    },
  },
} satisfies Meta<typeof Inline>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
