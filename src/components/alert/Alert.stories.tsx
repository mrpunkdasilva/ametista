import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert } from './Alert'

const meta = {
  title: 'Componentes/Feedback/Alert',
  component: Alert,
  tags: ['autodocs'],
  args: {
    title: 'Pedido enviado',
    children: 'A loja responderá pelo WhatsApp em breve.',
    tone: 'success',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Mensagem de contexto. Tons de erro usam `role="alert"`; os demais usam `role="status"` para não interromper a leitura.',
      },
    },
  },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const Sucesso: Story = {}
export const Informacao: Story = { args: { tone: 'info', title: 'Novidade' } }
export const Atencao: Story = { args: { tone: 'warning', title: 'Estoque baixo' } }
export const Erro: Story = { args: { tone: 'danger', title: 'Falha no envio' } }
