import type { Meta, StoryObj } from '@storybook/react-vite'
import { Copy, Sparkles, Trash2 } from 'lucide-react'
import { fn } from 'storybook/test'
import { Button } from '../button/Button'
import { Menu } from './Menu'

const meta: Meta<typeof Menu> = {
  title: 'Componentes/Sobreposição/Menu',
  component: Menu,
  tags: ['autodocs'],
  args: {
    trigger: <Button variant="secondary">Ações</Button>,
    items: [
      {
        id: 'summarize',
        label: 'Resumir com IA',
        icon: <Sparkles aria-hidden="true" className="size-4" />,
        onSelect: fn(),
      },
      {
        id: 'copy',
        label: 'Copiar texto',
        icon: <Copy aria-hidden="true" className="size-4" />,
        onSelect: fn(),
      },
      {
        id: 'delete',
        label: 'Excluir item',
        icon: <Trash2 aria-hidden="true" className="size-4" />,
        danger: true,
        separatorBefore: true,
        onSelect: fn(),
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Menu suspenso de ações sobre o Base UI (`role="menu"` e `role="menuitem"`), com navegação por setas, Escape e restauração automática de foco.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof Menu>

export const Default: Story = {}
