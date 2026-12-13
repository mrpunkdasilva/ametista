import type { Meta, StoryObj } from '@storybook/react-vite'
import { Select } from './Select'

const options = [
  { label: 'Farmácia', value: 'farmacia' },
  { label: 'Distribuidora', value: 'distribuidora' },
  { label: 'Clínica', value: 'clinica' },
  { label: 'Indisponível', value: 'indisponivel', disabled: true },
]

const meta = {
  title: 'Componentes/Formulários/Select',
  component: Select,
  tags: ['autodocs'],
  args: { label: 'Tipo de cliente', options, placeholder: 'Escolha um tipo' },
  parameters: {
    docs: {
      description: {
        component:
          'Baseado no Select headless do Base UI: popup com navegação por teclado, foco preso e rótulo associado ao gatilho.',
      },
    },
  },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const ComValor: Story = { args: { defaultValue: 'farmacia' } }
export const ComErro: Story = {
  args: { error: 'Selecione um tipo de cliente.', required: true },
}
export const Desabilitado: Story = { args: { disabled: true } }
