import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/Button'
import { Popover } from './Popover'

const meta = {
  title: 'Componentes/Sobreposição/Popover',
  component: Popover,
  tags: ['autodocs'],
  args: {
    trigger: <Button variant="secondary">Mais informações</Button>,
    title: 'Sobre a entrega',
    description: 'Saiba como calculamos o prazo.',
    children: 'O prazo começa após a confirmação do pedido pela loja.',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Popover do Base UI com foco preso, Escape para fechar e título/descrição associados ao painel.',
      },
    },
  },
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
