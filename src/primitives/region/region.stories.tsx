import type { Meta, StoryObj } from '@storybook/react-vite'
import { Heading } from '../heading'
import { Text } from '../text'
import { Stack } from '../stack'
import { Region } from './region.primitives'

const meta = {
  title: 'Foundation/Primitives/Region',
  component: Region,
  tags: ['autodocs'],
  args: {
    'aria-label': 'Featured section',
    padding: 5,
    background: 'muted',
    radius: 'lg',
    border: true,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Semantic `<section>` landmark primitive for grouping thematic content.',
      },
    },
  },
} satisfies Meta<typeof Region>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Region {...args}>
      <Stack space={2}>
        <Heading level={3}>Thematic content region</Heading>
        <Text variant="body-small" color="muted">
          Groups related headings, copy, and controls under a semantic section landmark.
        </Text>
      </Stack>
    </Region>
  ),
}
