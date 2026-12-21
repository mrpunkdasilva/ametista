import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '../button/button'
import { Banner } from './banner'

const meta = {
  title: 'Components/Feedback/Banner',
  component: Banner,
  tags: ['autodocs'],
  args: {
    tone: 'info',
    appearance: 'soft',
    title: 'New release available',
    children: 'Ametista v0.2 introduces updated accessibility tokens and performance utilities.',
    onDismiss: fn(),
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Full-width contextual status banner with semantic live roles, tone icons, optional actions, and dismissal.',
      },
    },
  },
} satisfies Meta<typeof Banner>

export default meta
type Story = StoryObj<typeof meta>

export const Info: Story = {}

export const Success: Story = {
  args: {
    tone: 'success',
    title: 'Deployment completed',
    children: 'All edge regions are serving the latest production build.',
  },
}

export const Warning: Story = {
  args: {
    tone: 'warning',
    title: 'API quota approaching limit',
    children: 'Your workspace has used 90% of this month’s requests.',
    action: (
      <Button size="sm" variant="secondary">
        Manage plan
      </Button>
    ),
  },
}

export const Danger: Story = {
  args: {
    tone: 'danger',
    title: 'Connection lost',
    children: 'Changes are queued locally until network connectivity returns.',
  },
}

export const SolidAnnouncement: Story = {
  args: {
    tone: 'info',
    appearance: 'solid',
    title: 'System upgrade',
    children: 'Read-only mode starts in 15 minutes.',
  },
}
