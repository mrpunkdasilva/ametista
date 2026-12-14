import type { Meta, StoryObj } from '@storybook/react-vite'
import { Select } from './Select'

const options = [
  { label: 'Farmácia', value: 'farmacia' },
  { label: 'Distribuidora', value: 'distribuidora' },
  { label: 'Clínica', value: 'clinica' },
  { label: 'Hospital', value: 'hospital' },
  { label: 'Laboratório', value: 'laboratorio' },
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
          'Baseado no Select headless do Base UI: popup com navegação por teclado, foco gerenciado, dica, erro e rótulo associado ao gatilho.',
      },
    },
  },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const ComValor: Story = { args: { defaultValue: 'farmacia' } }
export const ObrigatorioComDica: Story = {
  args: {
    required: true,
    hint: 'Define as regras fiscais e tabela de preços aplicada.',
  },
}
export const ListaExtensa: Story = {
  args: {
    label: 'Estado (UF)',
    placeholder: 'Selecione o estado',
    options: [
      { label: 'São Paulo (SP)', value: 'SP' },
      { label: 'Rio de Janeiro (RJ)', value: 'RJ' },
      { label: 'Minas Gerais (MG)', value: 'MG' },
      { label: 'Bahia (BA)', value: 'BA' },
      { label: 'Paraná (PR)', value: 'PR' },
      { label: 'Rio Grande do Sul (RS)', value: 'RS' },
      { label: 'Santa Catarina (SC)', value: 'SC' },
      { label: 'Pernambuco (PE)', value: 'PE' },
      { label: 'Ceará (CE)', value: 'CE' },
    ],
  },
}
export const ComErro: Story = {
  args: { error: 'Selecione um tipo de cliente.', required: true },
}
export const Desabilitado: Story = { args: { disabled: true, defaultValue: 'clinica' } }
