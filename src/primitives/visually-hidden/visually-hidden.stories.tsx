import type { Meta, StoryObj } from '@storybook/react-vite'
import { VisuallyHidden } from './visually-hidden.primitives'

const meta = {
  title: 'Foundation/Primitives/VisuallyHidden',
  component: VisuallyHidden,
  tags: ['autodocs'],
  args: {
    children: 'Accessible text only for screen readers',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessibility primitive that visually hides content while keeping it available to assistive technologies.',
      },
    },
  },
} satisfies Meta<typeof VisuallyHidden>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <p className="text-sm text-am-muted">
      There is visually hidden text immediately following this sentence.
      <VisuallyHidden {...args} />
    </p>
  ),
}
