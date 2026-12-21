import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { GlobeIcon, MailIcon, MessageIcon } from '../icon'
import { ShareSheet } from './share-sheet'

const meta = {
  title: 'Components/Overlays & Sharing/ShareSheet',
  component: ShareSheet,
  tags: ['autodocs'],
  args: {
    url: 'https://ametista.opala.dev/docs/design-tokens',
    title: 'Share this guide',
    description: 'Copy the direct link or send it to a teammate.',
    shareText: 'Take a look at the Ametista design tokens guide:',
    onCopy: fn(),
    onChannelClick: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible share panel combining a read-only URL field, copy button with live-region feedback, and share channel links.',
      },
    },
  },
  render: (args) => (
    <div className="max-w-md">
      <ShareSheet {...args} />
    </div>
  ),
} satisfies Meta<typeof ShareSheet>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomChannels: Story = {
  args: {
    channels: [
      {
        id: 'email',
        label: 'Email',
        href: 'mailto:?subject=Design%20Tokens&body=https://ametista.opala.dev/docs/design-tokens',
        icon: <MailIcon aria-hidden="true" className="size-4" />,
      },
      {
        id: 'team-chat',
        label: 'Team channel',
        icon: <MessageIcon aria-hidden="true" className="size-4" />,
        onClick: fn(),
      },
      {
        id: 'public-portal',
        label: 'Open portal',
        href: 'https://ametista.opala.dev',
        external: true,
        icon: <GlobeIcon aria-hidden="true" className="size-4" />,
      },
    ],
  },
}

export const WithNativeShare: Story = {
  args: {
    showNativeShare: true,
    onNativeShare: fn(),
  },
}
