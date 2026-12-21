import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { EditableText } from './editable-text'

const meta = {
  title: 'Components/Forms/EditableText',
  component: EditableText,
  tags: ['autodocs'],
  args: {
    label: 'Project title',
    defaultValue: 'Q4 Design System Audit',
    placeholder: 'Click to add a title',
    onSave: fn(),
    onCancel: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Inline click/Enter-to-edit text field with explicit Save and Cancel buttons, keyboard shortcuts (Enter to save, Escape to cancel), and focus restoration.',
      },
    },
  },
} satisfies Meta<typeof EditableText>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const EmptyPlaceholder: Story = {
  args: {
    defaultValue: '',
    placeholder: 'Click or press Enter to add a description',
    required: true,
  },
}

export const Multiline: Story = {
  args: {
    label: 'Release notes',
    multiline: true,
    rows: 4,
    defaultValue:
      'Accessible inline editing supports multi-line textareas with Ctrl/Cmd + Enter to save and Escape to cancel.',
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: 'Locked configuration name',
  },
}
