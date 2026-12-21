import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { MentionInput, type MentionOption } from './mention-input'

const samplePeople: MentionOption[] = [
  { id: '1', label: 'Ana Silva', handle: 'ana', subtitle: 'Design Systems' },
  { id: '2', label: 'Bruno Costa', handle: 'bruno', subtitle: 'Frontend Engineering' },
  { id: '3', label: 'Carla Dias', handle: 'carla', subtitle: 'Product Management' },
  { id: '4', label: 'Diego Lima', handle: 'diego', subtitle: 'Unavailable', disabled: true },
]

const meta = {
  title: 'Components/Forms/MentionInput',
  component: MentionInput,
  tags: ['autodocs'],
  args: {
    label: 'Comment',
    hint: 'Type @ to mention a teammate.',
    options: samplePeople,
    onValueChange: fn(),
    onMentionSelect: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Text input or textarea with an accessible `@mention` trigger, keyboard-navigable suggestion listbox, and live-region selection announcement.',
      },
    },
  },
} satisfies Meta<typeof MentionInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Multiline: Story = {
  args: {
    label: 'Release notes',
    multiline: true,
    rows: 4,
    defaultValue: 'Reviewed with @ana ',
  },
}

export const WithError: Story = {
  args: {
    label: 'Reviewer note',
    required: true,
    error: 'Please add a comment before submitting.',
  },
}
