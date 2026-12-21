import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { CopyButton } from '../copy-button'
import { StreamingMessage } from './streaming-message'

const meta: Meta<typeof StreamingMessage> = {
  title: 'Solutions/AI/StreamingMessage',
  component: StreamingMessage,
  tags: ['autodocs'],
  args: {
    author: 'Assistente Ametista',
    onCancel: fn(),
    onRetry: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Modeless AI response and streaming container with 3-tier latency feedback (<1s, 1-10s, >10s), grounded source citations, zero-CLS space reservation, `content-visibility: auto`, and non-interruptive `aria-live="polite"` announcements.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof StreamingMessage>

export const InstantLoading: Story = {
  args: {
    status: 'loading',
    elapsedMs: 400,
  },
}

export const ModerateLatencySkeleton: Story = {
  args: {
    status: 'loading',
    elapsedMs: 3200,
  },
}

export const BackgroundProcessing: Story = {
  args: {
    status: 'loading',
    elapsedMs: 14000,
  },
}

export const StreamingTokens: Story = {
  args: {
    status: 'streaming',
    elapsedMs: 2100,
    content:
      'Analisando os dados de vendas do último trimestre, observamos um crescimento de 18% na retenção...',
  },
}

export const CompleteWithSources: Story = {
  args: {
    status: 'complete',
    content:
      'A taxa de conversão subiu 18% no último trimestre após a simplificação do fluxo de checkout.',
    sources: [
      { id: 's1', title: 'Relatório Analytics Q3', url: 'https://example.com/analytics-q3' },
      { id: 's2', title: 'Pesquisa de Satisfação 2026' },
    ],
    actions: <CopyButton value="A taxa de conversão subiu 18% no último trimestre." />,
  },
}

export const ErrorWithRetry: Story = {
  args: {
    status: 'error',
    errorMessage: 'Não foi possível conectar ao serviço de busca. Tente novamente.',
  },
}
