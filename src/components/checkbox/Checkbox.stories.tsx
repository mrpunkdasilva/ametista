import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox } from './Checkbox'

const meta = {
  title: 'Componentes/Formulários/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  args: { label: 'Aceito os termos de uso' },
  parameters: {
    docs: {
      description: {
        component:
          'Usa um `<input type="checkbox">` nativo dentro do rótulo: funciona com teclado, leitores de tela e formulários sem JavaScript.',
      },
    },
  },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Marcado: Story = { args: { defaultChecked: true } }
export const ComDica: Story = { args: { hint: 'Você pode alterar isso depois.' } }
export const ComErro: Story = {
  args: { error: 'É necessário aceitar os termos.', required: true },
}
export const Desabilitado: Story = { args: { disabled: true } }
