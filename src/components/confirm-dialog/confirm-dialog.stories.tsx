import type { Meta, StoryObj } from '@storybook/react-vite'
import { ToastProvider, useToast } from '../../providers'
import { Button } from '../button/button'
import { ConfirmDialog } from './confirm-dialog'

const meta = {
  title: 'Components/Overlay/ConfirmDialog',
  component: ConfirmDialog,
  tags: ['autodocs'],
  args: {
    title: 'Publish changes',
    description: 'Your updates will become visible to all workspace members.',
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
    trigger: <Button>Open confirmation</Button>,
    onConfirm: () => {},
  },
  parameters: {
    docs: {
      description: {
        component:
          'Confirmation modal built on Dialog with support for default and destructive tones, async confirm states, and keyboard/screen-reader accessibility.',
      },
    },
  },
} satisfies Meta<typeof ConfirmDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const DestructiveAction: Story = {
  args: {
    title: 'Delete project',
    description: 'All data, deployments, and team permissions will be permanently removed.',
    confirmLabel: 'Delete project',
    cancelLabel: 'Keep project',
    tone: 'danger',
    trigger: <Button variant="danger">Delete project</Button>,
  },
}

function ToastFeedbackDemo() {
  const { toast } = useToast()

  return (
    <ConfirmDialog
      title="Archive invoice"
      description="Archived invoices are moved out of your active billing queue."
      confirmLabel="Archive"
      cancelLabel="Cancel"
      trigger={<Button variant="secondary">Archive invoice</Button>}
      onConfirm={async () => {
        await new Promise((resolve) => setTimeout(resolve, 400))
        toast({ message: 'Invoice archived successfully.' })
      }}
      onCancel={() => {
        toast({ message: 'Archive action cancelled.', tone: 'default' })
      }}
    />
  )
}

export const WithToastFeedback: Story = {
  render: () => (
    <ToastProvider>
      <ToastFeedbackDemo />
    </ToastProvider>
  ),
}
