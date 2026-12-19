import type { Meta, StoryObj } from '@storybook/react-vite'
import { RadioGroup } from './radio-group'

const meta = {
  title: 'Components/Forms/RadioGroup',
  component: RadioGroup,
  tags: ['autodocs'],
  args: {
    label: 'Delivery method',
    defaultValue: 'pickup',
    options: [
      { label: 'Store pickup', value: 'pickup', description: 'Free · Ready in 2h' },
      {
        label: 'Standard delivery',
        value: 'standard',
        description: '$8.00 · 2 to 3 business days',
      },
      { label: 'Express delivery', value: 'express', description: '$16.00 · Same day' },
      {
        label: 'Scheduled',
        value: 'scheduled',
        description: 'Unavailable for this region',
        disabled: true,
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Semantic group with `fieldset`/`legend`, arrow-key navigation, option descriptions, disabled options, and card variant.',
      },
    },
  },
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Vertical: Story = {}
export const Horizontal: Story = { args: { orientation: 'horizontal' } }
export const CardVariant: Story = {
  args: {
    variant: 'card',
    label: 'AI response mode',
    defaultValue: 'precise',
    options: [
      {
        label: 'Precise Mode',
        value: 'precise',
        description: 'Prioritizes traceable facts and objective answers.',
      },
      {
        label: 'Balanced Mode',
        value: 'balanced',
        description: 'Combines clarity with contextual suggestions.',
      },
      {
        label: 'Creative Mode',
        value: 'creative',
        description: 'Explores copy variations and open-ended ideas.',
      },
    ],
  },
}
export const WithHint: Story = {
  args: { hint: 'You can change the delivery method before checkout.' },
}
export const WithError: Story = { args: { error: 'Choose a delivery method.' } }
