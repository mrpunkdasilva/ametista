import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/button'
import { Dialog, DialogClose } from './dialog'

const meta = {
  title: 'Components/Overlay/Dialog',
  component: Dialog,
  tags: ['autodocs'],
  args: {
    title: 'Confirm order',
    description: 'Review your details before submitting.',
    trigger: <Button>Open dialog</Button>,
    children: (
      <p className="text-sm text-am-muted">
        Your order will be sent via WhatsApp after confirmation.
      </p>
    ),
    footer: (
      <>
        <DialogClose render={<Button variant="secondary">Back</Button>} />
        <DialogClose render={<Button>Confirm</Button>} />
      </>
    ),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible Base UI modal: trapped focus, Escape to close, focus return to trigger, and ID-linked title/description.',
      },
    },
  },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Large: Story = { args: { size: 'lg' } }
export const Open: Story = {
  tags: ['!autodocs'],
  args: { defaultOpen: true, trigger: undefined },
}
