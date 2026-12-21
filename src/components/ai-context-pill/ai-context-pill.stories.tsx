import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AiContextPill } from './ai-context-pill'

const meta: Meta<typeof AiContextPill> = {
  title: 'Solutions/AI/AiContextPill',
  component: AiContextPill,
  tags: ['autodocs'],
  args: {
    label: 'Q4-Financials.pdf',
    detail: '12 pages',
    kind: 'file',
    onClick: fn(),
    onRemove: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Interactive context attachment chip for AI prompts supporting file, folder, web, code selection, and knowledge-base scopes with non-nested accessible actions.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof AiContextPill>

export const AttachedFile: Story = {}

export const SelectedToggleScope: Story = {
  args: {
    label: 'Design System Docs',
    detail: 'Active scope',
    kind: 'knowledge',
    defaultSelected: true,
    onClick: undefined,
    onToggle: fn(),
  },
}

export const CodeSelection: Story = {
  args: {
    label: 'tokens.css',
    detail: 'Lines 18-42',
    kind: 'selection',
    size: 'sm',
  },
}

export const Indexing: Story = {
  args: {
    label: 'Annual-Report.docx',
    detail: 'Indexing...',
    status: 'loading',
    onClick: undefined,
  },
}

export const AttachmentError: Story = {
  args: {
    label: 'Private-Doc.pdf',
    detail: 'Access denied',
    status: 'error',
    onClick: undefined,
  },
}
