import type { Meta, StoryObj } from '@storybook/react-vite'
import { Select } from './select'

const options = [
  { label: 'Pharmacy', value: 'pharmacy' },
  { label: 'Distributor', value: 'distributor' },
  { label: 'Clinic', value: 'clinic' },
  { label: 'Hospital', value: 'hospital' },
  { label: 'Laboratory', value: 'laboratory' },
  { label: 'Unavailable', value: 'unavailable', disabled: true },
]

const meta = {
  title: 'Components/Forms/Select',
  component: Select,
  tags: ['autodocs'],
  args: { label: 'Customer type', options, placeholder: 'Choose a type' },
  parameters: {
    docs: {
      description: {
        component:
          'Built on Base UI headless Select: keyboard-navigable popup, managed focus, hint, error, and label associated with the trigger.',
      },
    },
  },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WithValue: Story = { args: { defaultValue: 'pharmacy' } }
export const RequiredWithHint: Story = {
  args: {
    required: true,
    hint: 'Defines tax rules and the applied price tier.',
  },
}
export const LongList: Story = {
  args: {
    label: 'State',
    placeholder: 'Select a state',
    options: [
      { label: 'California (CA)', value: 'CA' },
      { label: 'New York (NY)', value: 'NY' },
      { label: 'Texas (TX)', value: 'TX' },
      { label: 'Florida (FL)', value: 'FL' },
      { label: 'Illinois (IL)', value: 'IL' },
      { label: 'Washington (WA)', value: 'WA' },
      { label: 'Massachusetts (MA)', value: 'MA' },
      { label: 'Colorado (CO)', value: 'CO' },
      { label: 'Oregon (OR)', value: 'OR' },
    ],
  },
}
export const WithError: Story = {
  args: { error: 'Select a customer type.', required: true },
}
export const Disabled: Story = { args: { disabled: true, defaultValue: 'clinic' } }
