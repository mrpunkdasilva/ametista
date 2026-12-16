import type { Meta, StoryObj } from '@storybook/react-vite'
import { FileText, ListChecks, Sparkles } from 'lucide-react'
import { fn } from 'storybook/test'
import { PromptSuggestions } from './prompt-suggestions'

const meta: Meta<typeof PromptSuggestions> = {
  title: 'Solutions/AI/PromptSuggestions',
  component: PromptSuggestions,
  tags: ['autodocs'],
  args: {
    onSelect: fn(),
    items: [
      {
        id: 'summarize',
        label: 'Summarize report',
        prompt: 'Generate an executive summary highlighting the key takeaways from the report.',
        icon: <FileText aria-hidden="true" className="size-4" />,
      },
      {
        id: 'actions',
        label: 'List next steps',
        prompt: 'Extract an action items list with owners and due dates.',
        icon: <ListChecks aria-hidden="true" className="size-4" />,
      },
      {
        id: 'tone',
        label: 'Adjust tone to executive',
        icon: <Sparkles aria-hidden="true" className="size-4" />,
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Clickable prompt suggestion pills to eliminate blank-screen syndrome in AI interfaces.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof PromptSuggestions>

export const Default: Story = {}
