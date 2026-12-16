import type { Meta, StoryObj } from '@storybook/react-vite'
import { Heading } from '../heading'
import { Text } from '../text'
import { Stack } from '../stack'
import { Article } from './article.primitives'

const meta = {
  title: 'Foundation/Primitives/Article',
  component: Article,
  tags: ['autodocs'],
  args: {
    padding: 5,
    background: 'surface',
    radius: 'lg',
    border: true,
    'aria-label': 'Sample article',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Semantic `<article>` primitive for self-contained compositions such as cards, posts, or feed entries.',
      },
    },
  },
} satisfies Meta<typeof Article>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Article {...args}>
      <Stack space={2}>
        <Heading level={3}>Self-contained composition</Heading>
        <Text variant="body-small" color="muted">
          Represents an independent piece of content that can be distributed or reused on its own.
        </Text>
      </Stack>
    </Article>
  ),
}

export const MutedCard: Story = {
  args: {
    background: 'muted',
    border: false,
  },
  render: Default.render,
}
