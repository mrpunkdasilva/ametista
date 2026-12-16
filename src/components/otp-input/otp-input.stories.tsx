import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { OtpInput } from './otp-input'

const meta = {
  title: 'Components/Forms/OtpInput',
  component: OtpInput,
  tags: ['autodocs'],
  args: {
    label: 'Verification code',
    length: 6,
    hint: 'Enter or paste the 6-digit code sent to your email.',
  },
  argTypes: {
    length: { control: { type: 'number', min: 4, max: 8 } },
    disabled: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'One-time passcode (OTP) input compliant with WCAG 2.2 Accessible Authentication. Supports pasting the full code, navigating with arrow keys, and deleting with Backspace.',
      },
    },
  },
} satisfies Meta<typeof OtpInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

function ControlledOtp(args: React.ComponentProps<typeof OtpInput>) {
  const [code, setCode] = useState('12')
  return (
    <div className="flex flex-col gap-3">
      <OtpInput {...args} value={code} onChange={setCode} />
      <p className="text-xs text-am-muted">Current value: {code || '(empty)'}</p>
    </div>
  )
}

export const Controlled: Story = {
  render: (args) => <ControlledOtp {...args} />,
}

export const WithError: Story = {
  args: {
    defaultValue: '123456',
    error: 'Invalid or expired code. Request a new code.',
  },
}

export const FourDigits: Story = {
  args: {
    length: 4,
    label: 'Security PIN',
    hint: 'Enter your 4-digit PIN.',
  },
}
