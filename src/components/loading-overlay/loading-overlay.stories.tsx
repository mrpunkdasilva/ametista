import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { KeyValueList, KeyValuePair } from '../key-value-pair/key-value-pair'
import { LoadingOverlay } from './loading-overlay'

const meta = {
  title: 'Components/Feedback/LoadingOverlay',
  component: LoadingOverlay,
  tags: ['autodocs'],
  args: {
    loading: true,
    label: 'Refreshing report...',
    variant: 'translucent',
    spinnerSize: 'md',
    blockInteraction: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['translucent', 'frosted', 'minimal'],
    },
    spinnerSize: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Scoped, non-blocking loading overlay that sets `aria-busy` on its wrapped region without shifting layout (zero-CLS) or trapping page-level focus. Supports optional cancellation for long-running background operations.',
      },
    },
  },
} satisfies Meta<typeof LoadingOverlay>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <div className="max-w-md">
      <LoadingOverlay {...args}>
        <div className="rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-sm">
          <KeyValueList divided aria-label="Account summary">
            <KeyValuePair label="Plan" value="Enterprise" />
            <KeyValuePair label="Monthly seats" value="128" monospace />
            <KeyValuePair label="Region" value="sa-east-1" />
          </KeyValueList>
        </div>
      </LoadingOverlay>
    </div>
  ),
}

export const FrostedWithCancel: Story = {
  args: {
    variant: 'frosted',
    label: 'Synthesizing analytics...',
    detail: 'You can keep navigating or cancel anytime.',
    onCancel: fn(),
  },
  render: Default.render,
}

export const Idle: Story = {
  args: {
    loading: false,
  },
  render: Default.render,
}
