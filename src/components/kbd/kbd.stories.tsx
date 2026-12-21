import type { Meta, StoryObj } from '@storybook/react-vite'
import { Kbd } from './kbd'

const meta = {
  title: 'Components/Data Display/Kbd',
  component: Kbd,
  tags: ['autodocs'],
  args: {
    children: 'Esc',
    variant: 'default',
    size: 'md',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Semantic `<kbd>` keycap indicator for keyboard shortcuts, command hints, and symbolic keys with screen-reader labels.',
      },
    },
  },
} satisfies Meta<typeof Kbd>

export default meta
type Story = StoryObj<typeof meta>

export const SingleKey: Story = {}

export const Combination: Story = {
  args: {
    children: undefined,
    keys: ['⌘', 'K'],
  },
}

export const MultiStepShortcut: Story = {
  args: {
    children: undefined,
    keys: ['Ctrl', 'Shift', 'P'],
  },
}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Kbd variant="default" keys={['Ctrl', 'S']} />
      <Kbd variant="subtle" keys={['Ctrl', 'S']} />
      <Kbd variant="outline" keys={['Ctrl', 'S']} />
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Kbd size="sm">Tab</Kbd>
      <Kbd size="md">Tab</Kbd>
      <Kbd size="lg">Tab</Kbd>
    </div>
  ),
}
