import type { Meta, StoryObj } from '@storybook/react-vite'
import { ScrollArea } from './scroll-area'

const sampleTags = Array.from({ length: 18 }, (_, index) => `Release note item #${index + 1}`)

const meta = {
  title: 'Components/Layout/ScrollArea',
  component: ScrollArea,
  tags: ['autodocs'],
  args: {
    label: 'Activity feed',
    maxHeight: 220,
    orientation: 'vertical',
    bordered: true,
    children: (
      <ul className="m-0 list-none divide-y divide-am-border p-0">
        {sampleTags.map((item) => (
          <li key={item} className="px-4 py-2.5 text-sm text-am-foreground">
            {item}
          </li>
        ))}
      </ul>
    ),
  },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal', 'both'],
    },
    scrollbarVisibility: {
      control: 'inline-radio',
      options: ['auto', 'always'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Styled scrollable container with a keyboard-focusable region (`tabIndex={0}`) and unobscured focus indicator.',
      },
    },
  },
} satisfies Meta<typeof ScrollArea>

export default meta
type Story = StoryObj<typeof meta>

export const Vertical: Story = {}

export const Horizontal: Story = {
  args: {
    label: 'Horizontal categories',
    orientation: 'horizontal',
    maxHeight: undefined,
    children: (
      <div className="flex w-max gap-3 p-4">
        {sampleTags.map((item) => (
          <span
            key={item}
            className="shrink-0 rounded-am-full border border-am-border bg-am-surface-muted px-3 py-1.5 text-xs font-medium text-am-foreground"
          >
            {item}
          </span>
        ))}
      </div>
    ),
  },
}
