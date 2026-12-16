import type { Meta, StoryObj } from '@storybook/react-vite'
import { Heading } from '../heading'
import { Text } from '../text'
import { Stack } from '../stack'
import { Aside } from './aside.primitives'

const meta = {
  title: 'Foundation/Primitives/Aside',
  component: Aside,
  tags: ['autodocs'],
  args: {
    padding: 4,
    background: 'muted',
    radius: 'md',
    border: true,
    'aria-label': 'Complementary sidebar',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Semantic `<aside>` landmark primitive for complementary content, sidebars, or callout panels.',
      },
    },
  },
} satisfies Meta<typeof Aside>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Aside {...args}>
      <Stack space={2}>
        <Heading level={4}>Related notes</Heading>
        <Text variant="body-small" color="muted">
          Complementary information placed alongside the primary content.
        </Text>
      </Stack>
    </Aside>
  ),
}
