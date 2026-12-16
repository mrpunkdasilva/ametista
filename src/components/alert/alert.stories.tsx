import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert } from './alert'

const meta = {
  title: 'Components/Feedback/Alert',
  component: Alert,
  tags: ['autodocs'],
  args: {
    title: 'Order sent',
    children: 'The store will reply via WhatsApp shortly.',
    tone: 'success',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Contextual feedback message. Danger tones use `role="alert"`; other tones use `role="status"` so they do not interrupt screen reader flow.',
      },
    },
  },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = {}
export const Info: Story = { args: { tone: 'info', title: 'Update' } }
export const Warning: Story = { args: { tone: 'warning', title: 'Low stock' } }
export const Error: Story = { args: { tone: 'danger', title: 'Submission failed' } }
