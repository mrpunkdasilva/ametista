import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Dropzone } from './dropzone'

const meta = {
  title: 'Components/Forms/Dropzone',
  component: Dropzone,
  tags: ['autodocs'],
  args: {
    label: 'Upload files',
    title: 'Drop files here or press Enter to browse',
    description: 'Supports PNG, JPG, or PDF up to 10 MB',
    accept: 'image/*,.pdf',
    multiple: true,
    maxSizeBytes: 10 * 1024 * 1024,
    onFilesDrop: fn(),
    onReject: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Keyboard-accessible and drag-and-drop file dropzone. Provides native button activation (click, Enter, Space) alongside drag-and-drop validation.',
      },
    },
  },
} satisfies Meta<typeof Dropzone>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Compact: Story = {
  args: {
    size: 'sm',
    title: 'Attach supporting document',
    description: 'PDF up to 5 MB',
  },
}

export const ErrorState: Story = {
  args: {
    error: 'Please choose a file smaller than 10 MB.',
  },
}

export const Loading: Story = {
  args: {
    loading: true,
    title: 'Processing dropped files...',
  },
}
