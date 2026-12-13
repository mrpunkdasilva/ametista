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
      { label: 'Retirada na loja', value: 'retirada', description: 'Grátis' },
      { label: 'Entrega a domicílio', value: 'entrega', description: 'A partir de R$ 8,00' },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Grupo semântico com `fieldset`/`legend`, opções navegáveis pelas setas do teclado e nome compartilhado.',
      },
    },
  },
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Vertical: Story = {}
export const Horizontal: Story = { args: { orientation: 'horizontal' } }
export const ComErro: Story = { args: { error: 'Escolha uma forma de entrega.' } }
