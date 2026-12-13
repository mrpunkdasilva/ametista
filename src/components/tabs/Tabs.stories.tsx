import type { Meta, StoryObj } from '@storybook/react-vite'
import { Tabs } from './Tabs'

const meta = {
  title: 'Componentes/Navegação/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  args: {
    label: 'Detalhes do produto',
    items: [
      { value: 'descricao', label: 'Descrição', content: 'Composição e indicações de uso.' },
      { value: 'entrega', label: 'Entrega', content: 'Prazo e formas de entrega.' },
      { value: 'avaliacoes', label: 'Avaliações', content: 'Opiniões de outros clientes.' },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Abas com `aria-label`, padrão ARIA de teclado (setas, Home/End) e lista rolável no mobile sem perder o foco.',
      },
    },
  },
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const ComItemDesabilitado: Story = {
  args: {
    items: [
      { value: 'descricao', label: 'Descrição', content: 'Conteúdo da descrição.' },
      { value: 'avaliacoes', label: 'Avaliações', content: 'Em breve.', disabled: true },
    ],
  },
}
