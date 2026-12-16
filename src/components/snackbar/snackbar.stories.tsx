import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/button'
import { Snackbar } from './snackbar'

const meta = {
  title: 'Components/Feedback/Snackbar',
  component: Snackbar,
  tags: ['autodocs'],
  args: { message: 'Order copied to clipboard.' },
  parameters: {
    docs: {
      description: {
        component:
          'Temporary notification with `aria-live`. Danger tones use `assertive`; others use `polite`. Action and dismiss controls are real buttons.',
      },
    },
  },
} satisfies Meta<typeof Snackbar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { args: { onDismiss: () => {} } }
export const WithAction: Story = {
  args: {
    message: 'Item removed from cart.',
    action: (
      <Button variant="link" size="sm">
        Undo
      </Button>
    ),
    onDismiss: () => {},
  },
}
export const Error: Story = {
  args: {
    message: 'Could not save changes. Please try again.',
    tone: 'danger',
  },
}
