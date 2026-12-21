import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { PinField } from './pin-field'

const meta = {
  title: 'Components/Forms/PinField',
  component: PinField,
  tags: ['autodocs'],
  args: {
    label: 'Verification PIN',
    length: 4,
    hint: 'Enter or paste your 4-digit PIN.',
  },
  argTypes: {
    length: { control: { type: 'number', min: 3, max: 8 } },
    type: { control: 'select', options: ['numeric', 'alphanumeric'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    mask: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Segmented PIN and verification code field built for WCAG 2.2 Accessible Authentication, supporting full-code paste, optional masking, custom separators, and arrow-key navigation.',
      },
    },
  },
} satisfies Meta<typeof PinField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SixDigitsWithSeparator: Story = {
  args: {
    label: 'Two-factor code',
    length: 6,
    separatorAt: 3,
    hint: 'Enter the 6-digit code from your authenticator app.',
  },
}

export const MaskedPin: Story = {
  args: {
    label: 'Card PIN',
    length: 4,
    mask: true,
    defaultValue: '1234',
    autoComplete: 'off',
  },
}

function ControlledPinStory(args: React.ComponentProps<typeof PinField>) {
  const [pin, setPin] = useState('42')
  return (
    <div className="flex flex-col gap-3">
      <PinField {...args} value={pin} onChange={setPin} />
      <p className="text-xs text-am-muted">Current PIN: {pin || '(empty)'}</p>
    </div>
  )
}

export const Controlled: Story = {
  render: (args) => <ControlledPinStory {...args} />,
}

export const WithError: Story = {
  args: {
    defaultValue: '9999',
    error: 'The entered PIN is invalid.',
  },
}
