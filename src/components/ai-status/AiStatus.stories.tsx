import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AiStatus } from './AiStatus'

const meta: Meta<typeof AiStatus> = {
  title: 'IA/AiStatus',
  component: AiStatus,
  tags: ['autodocs'],
  args: {
    state: 'thinking',
    detail: 'Consultando base de conhecimento',
    onCancel: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Indicador de estado não-modal (RVMF) para fluxos de IA. Usa `role="status"` em progresso e `role="alert"` em erro, com opção de cancelamento para tarefas longas.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof AiStatus>

export const Thinking: Story = {}

export const Searching: Story = {
  args: { state: 'searching', detail: '3 fontes encontradas' },
}

export const Streaming: Story = {
  args: { state: 'streaming', detail: 'Redigindo resumo' },
}

export const Done: Story = {
  args: { state: 'done', detail: '2 fontes citadas', onCancel: undefined },
}

export const ErrorState: Story = {
  args: { state: 'error', detail: 'Limite de requisições atingido', onCancel: undefined },
}
