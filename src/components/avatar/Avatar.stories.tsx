import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar } from './Avatar'

const meta = {
  title: 'Componentes/Exibição de dados/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  args: { alt: 'Nome do cliente', initials: 'AN' },
  parameters: {
    docs: {
      description: {
        component:
          'Imagem com fallback para iniciais. `alt` descreve a pessoa; quando decorativo, use `alt=""`.',
      },
    },
  },
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>

export const Iniciais: Story = {}
export const Pequeno: Story = { args: { size: 'sm' } }
export const Grande: Story = { args: { size: 'lg' } }
export const ComFoto: Story = {
  args: {
    src: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160',
    alt: 'Foto de perfil',
  },
}
