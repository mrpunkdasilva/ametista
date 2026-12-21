import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AiPromptComposer } from './ai-prompt-composer'

const meta: Meta<typeof AiPromptComposer> = {
  title: 'Solutions/AI/AiPromptComposer',
  component: AiPromptComposer,
  tags: ['autodocs'],
  args: {
    label: 'Ask the assistant',
    placeholder: 'Describe what you want to draft, summarize, or verify...',
    maxLength: 1000,
    showCount: true,
    onSubmit: fn(),
    onStop: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible multi-line AI prompt composer with file attachments, keyboard submit (`Enter` / `Shift+Enter`), character counter, and modeless generation cancellation.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof AiPromptComposer>

export const Default: Story = {}

export const WithAttachments: Story = {
  args: {
    defaultValue: 'Summarize the key findings from these documents.',
    defaultAttachments: [
      { id: '1', name: 'quarterly-report.pdf', size: 245760, type: 'application/pdf' },
      { id: '2', name: 'notes.txt', size: 4096, type: 'text/plain' },
    ],
  },
}

export const Generating: Story = {
  args: {
    defaultValue: 'Compare vendor proposals for Q4.',
    isGenerating: true,
  },
}

export const WithError: Story = {
  args: {
    defaultValue: 'Analyze attached spreadsheet.',
    error: 'Please remove unsupported files before sending.',
  },
}
