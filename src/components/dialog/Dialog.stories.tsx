import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/Button'
import { Dialog } from './Dialog'

const meta = {
  title: 'Componentes/Dialog',
  component: Dialog,
  tags: ['autodocs'],
  args: {
    title: 'Confirmar pedido',
    description: 'Confira os dados antes de enviar.',
    trigger: <Button>Abrir janela</Button>,
    children: (
      <p className="text-sm text-am-muted">
        O pedido será enviado pelo WhatsApp após a confirmação.
      </p>
    ),
    footer: (
      <>
        <Button variant="secondary">Voltar</Button>
        <Button>Confirmar</Button>
      </>
    ),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Modal acessível do Base UI: foco preso, Escape fecha, retorno de foco ao gatilho e título/descrição ligados por ID.',
      },
    },
  },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Grande: Story = { args: { size: 'lg' } }
export const Aberto: Story = { args: { open: true, trigger: undefined } }
