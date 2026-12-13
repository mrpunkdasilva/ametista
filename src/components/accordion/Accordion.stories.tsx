import type { Meta, StoryObj } from '@storybook/react-vite'
import { Accordion } from './Accordion'

const meta = {
  title: 'Componentes/Exibição de dados/Accordion',
  component: Accordion,
  tags: ['autodocs'],
  args: {
    items: [
      {
        value: 'prazo',
        title: 'Qual o prazo de entrega?',
        content: 'A entrega a domicílio leva de 1 a 3 dias úteis.',
      },
      {
        value: 'troca',
        title: 'Posso trocar um produto?',
        content: 'Sim, desde que dentro da validade e com nota fiscal.',
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Base UI Accordion com cabeçalhos e painéis ARIA. Use `multiple` quando mais de um item puder abrir ao mesmo tempo.',
      },
    },
  },
} satisfies Meta<typeof Accordion>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Multiplo: Story = {
  args: { multiple: true, defaultValue: ['prazo', 'troca'] },
}
