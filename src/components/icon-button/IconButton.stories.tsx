import type { Meta, StoryObj } from '@storybook/react-vite'
import { Search, Trash2 } from 'lucide-react'
import { IconButton } from './IconButton'

const meta = {
  title: 'Componentes/Ações/IconButton',
  component: IconButton,
  tags: ['autodocs'],
  args: { label: 'Buscar', icon: <Search aria-hidden="true" className="size-5" /> },
  parameters: {
    docs: {
      description: {
        component:
          'Botão apenas com ícone. `label` é obrigatório e vira `aria-label` e `title`; nunca dependa apenas do ícone para comunicar a ação.',
      },
    },
  },
} satisfies Meta<typeof IconButton>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Perigo: Story = {
  args: {
    label: 'Excluir item',
    variant: 'danger',
    icon: <Trash2 aria-hidden="true" className="size-5" />,
  },
}
export const Desabilitado: Story = { args: { disabled: true } }
