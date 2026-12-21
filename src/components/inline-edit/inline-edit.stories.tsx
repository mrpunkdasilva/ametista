import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { InlineEdit } from './inline-edit'

const meta = {
  title: 'Components/Forms/InlineEdit',
  component: InlineEdit,
  tags: ['autodocs'],
  args: {
    label: 'Workspace name',
    showLabel: true,
    defaultValue: 'Opala Core Design System',
    required: true,
    onSave: fn(),
    onCancel: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible inline edit control with synchronous validation messages, Escape-to-cancel focus restoration, and single-line or multiline modes.',
      },
    },
  },
} satisfies Meta<typeof InlineEdit>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithValidation: Story = {
  args: {
    label: 'API slug',
    defaultValue: 'ametista-ui',
    hint: 'Use lowercase letters, numbers, and hyphens only.',
    validate: (value) =>
      /^[a-z0-9-]+$/.test(value)
        ? null
        : 'Only lowercase letters, numbers, and hyphens are allowed.',
  },
}

export const Multiline: Story = {
  args: {
    label: 'Release summary',
    multiline: true,
    defaultValue: 'Added WCAG 2.2 AA compliance tests and multi-skin tokens across 5 components.',
    hint: 'Press Ctrl+Enter (or Cmd+Enter) to save, Escape to cancel.',
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: 'Locked organization identifier',
  },
}
