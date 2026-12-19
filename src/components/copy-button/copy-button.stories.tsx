import type { Meta, StoryObj } from '@storybook/react-vite'
import { CopyButton } from './copy-button'

const meta = {
  title: 'Components/Actions/CopyButton',
  component: CopyButton,
  tags: ['autodocs'],
  args: {
    value: 'npm install @opalacorp/ametista',
    label: 'Copy command',
    copiedLabel: 'Copied',
    variant: 'secondary',
    size: 'sm',
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'tertiary'],
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Clipboard copy button with icon swap, confirmation label, and live region announcement (`role="status"`).',
      },
    },
  },
} satisfies Meta<typeof CopyButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <CopyButton {...args} variant="primary" />
      <CopyButton {...args} variant="secondary" />
      <CopyButton {...args} variant="tertiary" />
    </div>
  ),
}
