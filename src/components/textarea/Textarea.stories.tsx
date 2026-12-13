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
          'Área de texto com rótulo, dica e erro associados. Redimensionável apenas na vertical para não quebrar layouts responsivos.',
      },
    },
  },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const ComErro: Story = {
  args: { defaultValue: 'Muito curto', error: 'Descreva com mais detalhes.' },
}
