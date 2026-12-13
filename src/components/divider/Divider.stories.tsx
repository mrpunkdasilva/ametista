import type { Meta, StoryObj } from '@storybook/react-vite'
import { Divider } from './Divider'

const meta = {
  title: 'Componentes/Exibição de dados/Divider',
  component: Divider,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Separador com `role="separator"`. A versão vertical informa `aria-orientation`.',
      },
    },
  },
} satisfies Meta<typeof Divider>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {
  render: () => (
    <div className="w-80">
      <Divider />
    </div>
  ),
}
export const ComLabel: Story = {
  render: () => (
    <div className="w-80">
      <Divider label="ou continue com" />
    </div>
  ),
}
export const Vertical: Story = {
  render: () => (
    <div className="flex h-8 items-center gap-3">
      <span>Nome</span>
      <Divider orientation="vertical" />
      <span>Telefone</span>
    </div>
  ),
}
