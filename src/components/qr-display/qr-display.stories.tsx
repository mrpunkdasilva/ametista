import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { QrDisplay } from './qr-display'

const meta: Meta<typeof QrDisplay> = {
  title: 'Components/Data Display/QrDisplay',
  component: QrDisplay,
  tags: ['autodocs'],
  args: {
    value: '00020126360014br.gov.bcb.pix0114+55119999900005204000053039865802BR5913OPALA',
    title: 'Scan QR code',
    description: 'Open your app camera to scan, or copy the fallback code below.',
    expiresInLabel: 'Expires in 04:45',
    onCopy: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible QR code display card featuring a fixed-dimension high-contrast quiet zone (zero CLS), expiration/loading states, and a one-click fallback text copy control.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof QrDisplay>

export const Default: Story = {}

export const ExpiredWithRefresh: Story = {
  args: {
    status: 'expired',
    onRefresh: fn(),
  },
}

export const Loading: Story = {
  args: {
    status: 'loading',
  },
}
