import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { PhoneInput, type PhoneInputChangeDetails } from './phone-input'

const meta = {
  title: 'Components/Forms/PhoneInput',
  component: PhoneInput,
  tags: ['autodocs'],
  args: {
    label: 'Phone number',
    defaultCountryCode: 'BR',
    hint: 'Select your country code and enter your local number.',
  },
  argTypes: {
    variant: { control: 'select', options: ['default', 'filled'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
    formatNumber: { control: 'boolean' },
    showIcon: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible telephone input pairing a native country dial-code selector with automatic regional formatting and E.164 normalization.',
      },
    },
  },
} satisfies Meta<typeof PhoneInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const UnitedStates: Story = {
  args: {
    defaultCountryCode: 'US',
    defaultValue: '4155550199',
  },
}

function ControlledPhoneStory(args: React.ComponentProps<typeof PhoneInput>) {
  const [value, setValue] = useState('11987654321')
  const [countryCode, setCountryCode] = useState('BR')
  const [details, setDetails] = useState<PhoneInputChangeDetails | null>(null)

  return (
    <div className="flex max-w-md flex-col gap-3">
      <PhoneInput
        {...args}
        countryCode={countryCode}
        value={value}
        onCountryChange={(country) => setCountryCode(country.code)}
        onValueChange={(nextValue, nextDetails) => {
          setValue(nextValue)
          setDetails(nextDetails)
        }}
      />
      <p className="text-xs text-am-muted">
        E.164: <code className="font-mono">{details?.e164 ?? '+5511987654321'}</code>
      </p>
    </div>
  )
}

export const Controlled: Story = {
  render: (args) => <ControlledPhoneStory {...args} />,
}

export const WithError: Story = {
  args: {
    required: true,
    defaultValue: '1198',
    error: 'Please enter a complete phone number.',
  },
}

export const FilledVariant: Story = {
  args: {
    variant: 'filled',
    size: 'lg',
  },
}
