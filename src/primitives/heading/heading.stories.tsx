import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '../stack'
import { Heading } from './heading.primitives'

const meta = {
  title: 'Foundation/Primitives/Heading',
  component: Heading,
  tags: ['autodocs'],
  args: {
    level: 2,
    color: 'foreground',
    children: 'Semantic heading primitive',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Semantic heading primitive rendering `<h1>` through `<h6>` with automatic typographic scale defaults.',
      },
    },
  },
} satisfies Meta<typeof Heading>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Scale: Story = {
  render: () => (
    <Stack space={3}>
      <Heading level={1}>Heading level 1</Heading>
      <Heading level={2}>Heading level 2</Heading>
      <Heading level={3}>Heading level 3</Heading>
      <Heading level={4}>Heading level 4</Heading>
      <Heading level={5}>Heading level 5</Heading>
      <Heading level={6}>Heading level 6</Heading>
    </Stack>
  ),
}
