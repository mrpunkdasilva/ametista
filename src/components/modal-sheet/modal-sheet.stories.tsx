import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/button'
import { ModalSheet, ModalSheetClose } from './modal-sheet'

const meta = {
  title: 'Components/Overlay/ModalSheet',
  component: ModalSheet,
  tags: ['autodocs'],
  args: {
    title: 'Filter orders',
    description: 'Adapts into a bottom sheet on mobile viewports and a centered modal on desktop.',
    trigger: <Button variant="secondary">Open modal sheet</Button>,
    children: (
      <p className="text-sm text-am-muted">
        Select date range, fulfillment status, and payment method to refine the table.
      </p>
    ),
    footer: (
      <>
        <ModalSheetClose render={<Button variant="tertiary">Cancel</Button>} />
        <ModalSheetClose render={<Button>Apply filters</Button>} />
      </>
    ),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Responsive dialog surface built on Base UI Dialog that presents as a bottom sheet on mobile and a centered modal on desktop screens.',
      },
    },
  },
} satisfies Meta<typeof ModalSheet>

export default meta
type Story = StoryObj<typeof meta>

export const Responsive: Story = {}

export const AlwaysSheet: Story = {
  args: {
    title: 'Share link',
    presentation: 'sheet',
    trigger: <Button variant="secondary">Open bottom sheet</Button>,
  },
}

export const LargeModal: Story = {
  args: {
    title: 'Workspace preferences',
    presentation: 'modal',
    size: 'lg',
    trigger: <Button variant="secondary">Open large modal</Button>,
  },
}
