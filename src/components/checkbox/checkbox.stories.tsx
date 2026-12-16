import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox } from './checkbox'

const meta = {
  title: 'Components/Forms/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  args: { label: 'I accept the terms of use' },
  parameters: {
    docs: {
      description: {
        component:
          'Uses a native `<input type="checkbox">` inside the label: works with keyboard, screen readers, and forms without JavaScript.',
      },
    },
  },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Checked: Story = { args: { defaultChecked: true } }
export const WithHint: Story = { args: { hint: 'You can change this later.' } }
export const WithError: Story = {
  args: { error: 'You must accept the terms.', required: true },
}
export const Disabled: Story = { args: { disabled: true } }
