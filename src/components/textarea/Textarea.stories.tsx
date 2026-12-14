import type { Meta, StoryObj } from '@storybook/react-vite'
import { Textarea } from './Textarea'

const meta = {
  title: 'Componentes/Formulários/Textarea',
  component: Textarea,
  tags: ['autodocs'],
  args: {
    label: 'Descrição',
    placeholder: 'Descreva o problema...',
    hint: 'Mínimo de 20 caracteres.',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Área de texto estilizada com espaçamento interno confortável, contador de caracteres opcional e estados de erro/leitura/desabilitado.',
      },
    },
  },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const ComContador: Story = {
  args: {
    label: 'Observações do pedido',
    placeholder: 'Informe instruções para entrega ou embalagem...',
    maxLength: 200,
    showCount: true,
    hint: 'Máximo de 200 caracteres.',
  },
}
export const Obrigatorio: Story = {
  args: { required: true, rows: 5 },
}
export const SomenteLeitura: Story = {
  args: {
    readOnly: true,
    defaultValue: 'Registro auditado e bloqueado para edição após aprovação.',
  },
}
export const ComErro: Story = {
  args: { defaultValue: 'Muito curto', error: 'Descreva com mais detalhes.' },
}
export const Desabilitado: Story = {
  args: { disabled: true, defaultValue: 'Campo desabilitado.' },
}
