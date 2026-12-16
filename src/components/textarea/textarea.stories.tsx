import type { Meta, StoryObj } from '@storybook/react-vite'
import { Textarea } from './textarea'

const meta = {
  title: 'Components/Forms/Textarea',
  component: Textarea,
  tags: ['autodocs'],
  args: {
    label: 'Description',
    placeholder: 'Describe the issue...',
    hint: 'Minimum of 20 characters.',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Styled textarea with comfortable inner padding, optional character counter, and error/read-only/disabled states.',
      },
    },
  },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WithCounter: Story = {
  args: {
    label: 'Order notes',
    placeholder: 'Enter delivery or packaging instructions...',
    maxLength: 200,
    showCount: true,
    hint: 'Maximum of 200 characters.',
  },
}
export const Required: Story = {
  args: { required: true, rows: 5 },
}
export const ReadOnly: Story = {
  args: {
    readOnly: true,
    defaultValue: 'Audited record locked for editing after approval.',
  },
}
export const WithError: Story = {
  args: { defaultValue: 'Too short', error: 'Provide more details.' },
}
export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Disabled field.' },
}
