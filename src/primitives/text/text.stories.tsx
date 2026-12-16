import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from './text.primitives'

const meta = {
  title: 'Foundation/Primitives/Text',
  component: Text,
  tags: ['autodocs'],
  args: {
    variant: 'body',
    color: 'foreground',
    children: 'Semantic inline typography of the Ametista design system.',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Semantic `<p>` typography primitive for body copy, captions, and eyebrow labels with scale variants (`body`, `body-small`, `caption`, `eyebrow`) and token colors. Use `Heading` for `<h1>`–`<h6>` and `as="span"` for inline text.',
      },
    },
  },
} satisfies Meta<typeof Text>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Eyebrow: Story = {
  args: { variant: 'eyebrow', color: 'muted', children: 'Section eyebrow' },
}
export const Muted: Story = {
  args: { variant: 'body-small', color: 'muted' },
}
