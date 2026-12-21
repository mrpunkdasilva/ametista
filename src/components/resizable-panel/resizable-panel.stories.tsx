import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { ResizablePanel } from './resizable-panel'

const meta = {
  title: 'Components/Layout/ResizablePanel',
  component: ResizablePanel,
  tags: ['autodocs'],
  args: {
    orientation: 'horizontal',
    defaultSize: 40,
    minSize: 20,
    maxSize: 80,
    primaryLabel: 'Sidebar panel',
    secondaryLabel: 'Main workspace',
    primary: (
      <div className="p-4 text-sm text-am-foreground">
        <p className="font-semibold">Prompt & Context</p>
        <p className="mt-1 text-am-muted">
          Use Arrow keys, Home, End, or Enter when the divider is focused.
        </p>
      </div>
    ),
    secondary: (
      <div className="p-4 text-sm text-am-foreground">
        <p className="font-semibold">Generated Output</p>
        <p className="mt-1 text-am-muted">
          Inspect or refine the artifact alongside the conversation.
        </p>
      </div>
    ),
  },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Keyboard-accessible split panel implementing the WAI-ARIA Window Splitter pattern with pointer drag and single-action reset.',
      },
    },
  },
} satisfies Meta<typeof ResizablePanel>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {
  args: {
    className: 'h-64',
  },
}

export const Vertical: Story = {
  args: {
    orientation: 'vertical',
    defaultSize: 45,
    className: 'h-80',
  },
}

function ControlledExample(args: React.ComponentProps<typeof ResizablePanel>) {
  const [size, setSize] = useState(35)
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium text-am-muted">Current primary width: {size}%</p>
      <ResizablePanel {...args} size={size} onResize={setSize} className="h-64" />
    </div>
  )
}

export const Controlled: Story = {
  render: (args) => <ControlledExample {...args} />,
}
