import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/Button'
import { Drawer } from './Drawer'

const meta = {
  title: 'Componentes/Sobreposição/Drawer',
  component: Drawer,
  tags: ['autodocs'],
  args: {
    title: 'Filtros',
    description: 'Ajuste os filtros do catálogo.',
    trigger: <Button variant="secondary">Abrir filtros</Button>,
    children: (
      <p className="text-sm text-am-muted">
        Conteúdo do painel. No mobile abre a partir da base; no desktop, pela direita.
      </p>
    ),
    footer: <Button>Aplicar filtros</Button>,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Painel lateral/base com o mesmo contrato de acessibilidade do Dialog: backdrop, foco preso, Escape e foco restaurado.',
      },
    },
  },
} satisfies Meta<typeof Drawer>

export default meta
type Story = StoryObj<typeof meta>

export const BaseMobile: Story = { args: { side: 'bottom' } }
export const DireitaDesktop: Story = { args: { side: 'right' } }
