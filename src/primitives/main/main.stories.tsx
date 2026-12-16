import type { Meta, StoryObj } from '@storybook/react-vite'
import { Heading } from '../heading'
import { Text } from '../text'
import { Stack } from '../stack'
import { Main } from './main.primitives'

const meta = {
  title: 'Foundation/Primitives/Main',
  component: Main,
  tags: ['autodocs'],
  args: {
    padding: 6,
    background: 'surface',
    radius: 'lg',
    border: true,
  },
  parameters: {
    docs: {
      description: {
        component: 'Semantic `<main>` landmark primitive for the dominant content of a document.',
      },
    },
  },
} satisfies Meta<typeof Main>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Main {...args}>
      <Stack space={2}>
        <Heading level={2}>Primary workspace</Heading>
        <Text color="muted">
          Wraps the primary content region so assistive technologies can jump directly to it.
        </Text>
      </Stack>
    </Main>
  ),
}
