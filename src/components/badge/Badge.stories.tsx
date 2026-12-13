import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './Badge'

const meta = {
  title: 'Componentes/Exibição de dados/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: { children: 'Em estoque', tone: 'success' },
  parameters: {
    docs: {
      description: {
        component:
          'Etiqueta curta para status. Cor nunca é o único sinal: acompanhe com texto legível e contraste verificado nos três skins.',
      },
    },
  },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Sucesso: Story = {}
export const Alerta: Story = { args: { children: 'Últimas unidades', tone: 'warning' } }
export const Erro: Story = { args: { children: 'Indisponível', tone: 'danger' } }
export const Neutro: Story = { args: { tone: 'neutral', appearance: 'outline' } }
export const Solido: Story = { args: { tone: 'primary', appearance: 'solid' } }
