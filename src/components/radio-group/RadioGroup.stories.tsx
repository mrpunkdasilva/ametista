import type { Meta, StoryObj } from '@storybook/react-vite'
import { RadioGroup } from './RadioGroup'

const meta = {
  title: 'Componentes/Formulários/RadioGroup',
  component: RadioGroup,
  tags: ['autodocs'],
  args: {
    label: 'Forma de entrega',
    defaultValue: 'retirada',
    options: [
      { label: 'Retirada na loja', value: 'retirada', description: 'Grátis · Disponível em 2h' },
      { label: 'Entrega padrão', value: 'padrao', description: 'R$ 8,00 · 2 a 3 dias úteis' },
      { label: 'Entrega expressa', value: 'expressa', description: 'R$ 16,00 · Mesmo dia' },
      {
        label: 'Agendada',
        value: 'agendada',
        description: 'Indisponível para esta região',
        disabled: true,
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Grupo semântico com `fieldset`/`legend`, opções navegáveis pelas setas do teclado, suporte a descrições, opções desabilitadas e variante em cards.',
      },
    },
  },
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Vertical: Story = {}
export const Horizontal: Story = { args: { orientation: 'horizontal' } }
export const EmCards: Story = {
  args: {
    variant: 'card',
    label: 'Modo de resposta da IA',
    defaultValue: 'preciso',
    options: [
      {
        label: 'Modo Preciso',
        value: 'preciso',
        description: 'Prioriza fatos rastreáveis e respostas objetivas.',
      },
      {
        label: 'Modo Equilibrado',
        value: 'equilibrado',
        description: 'Combina clareza com sugestões contextuais.',
      },
      {
        label: 'Modo Criativo',
        value: 'criativo',
        description: 'Explora variações de texto e ideias abertas.',
      },
    ],
  },
}
export const ComDica: Story = {
  args: { hint: 'Você poderá alterar a forma de entrega antes de finalizar.' },
}
export const ComErro: Story = { args: { error: 'Escolha uma forma de entrega.' } }
