import type { Meta, StoryObj } from '@storybook/react-vite'
import { ResponsiveLayout } from './responsive-layout.primitives'
import { Heading } from '../heading'
import { Text } from '../text'
import { Stack } from '../stack'

const meta = {
  title: 'Foundation/Primitives/ResponsiveLayout',
  component: ResponsiveLayout,
  tags: ['autodocs'],
  args: {
    width: 'content',
    className: 'bg-am-surface-muted py-6',
    children: (
      <Stack space={2}>
        <Heading level={2} variant="title-3">
          Page layout
        </Heading>
        <Text variant="body-small" color="muted">
          Adapts width and horizontal padding based on the viewport.
        </Text>
      </Stack>
    ),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Page container with content-constrained or full-screen maximum width and responsive horizontal padding.',
      },
    },
  },
} satisfies Meta<typeof ResponsiveLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const FullWidth: Story = { args: { width: 'full' } }
