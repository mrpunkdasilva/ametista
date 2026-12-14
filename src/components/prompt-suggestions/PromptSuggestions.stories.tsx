import type { Meta, StoryObj } from '@storybook/react-vite'
import { FileText, ListChecks, Sparkles } from 'lucide-react'
import { fn } from 'storybook/test'
import { PromptSuggestions } from './PromptSuggestions'

const meta: Meta<typeof PromptSuggestions> = {
  title: 'IA/PromptSuggestions',
  component: PromptSuggestions,
  tags: ['autodocs'],
  args: {
    onSelect: fn(),
    items: [
      {
        id: 'summarize',
        label: 'Resumir relatório',
        prompt: 'Gere um resumo executivo com os principais pontos do relatório.',
        icon: <FileText aria-hidden="true" className="size-4" />,
      },
      {
        id: 'actions',
        label: 'Listar próximos passos',
        prompt: 'Extraia uma lista de ações com responsáveis e prazos.',
        icon: <ListChecks aria-hidden="true" className="size-4" />,
      },
      {
        id: 'tone',
        label: 'Ajustar tom para executivo',
        icon: <Sparkles aria-hidden="true" className="size-4" />,
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Pílulas clicáveis de sugestão de prompt para eliminar a síndrome da tela em branco em interfaces de IA.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof PromptSuggestions>

export const Default: Story = {}
