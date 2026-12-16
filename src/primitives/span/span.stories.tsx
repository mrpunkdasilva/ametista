import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from '../text'
import { Span } from './span.primitives'

const meta = {
  title: 'Foundation/Primitives/Span',
  component: Span,
  tags: ['autodocs'],
  args: {
    paddingX: 2,
    paddingY: 1,
    background: 'muted',
    radius: 'sm',
    border: true,
    children: 'Inline token',
    className: 'text-xs font-medium text-am-foreground',
  },
  parameters: {
    docs: {
      description: {
        component: 'Semantic `<span>` primitive for inline phrasing content and inline badges.',
      },
    },
  },
} satisfies Meta<typeof Span>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Text>
      Status indicator: <Span {...args} /> inside a paragraph.
    </Text>
  ),
}
