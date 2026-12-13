import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowRight } from 'lucide-react'
import { Link } from './Link'

const meta = {
  title: 'Componentes/Ações/Link',
  component: Link,
  tags: ['autodocs'],
  args: {
    href: '#catalogo',
    children: 'Ver catálogo completo',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Link de navegação inline com variantes semânticas, controle de sublinhado e suporte acessível a links externos.',
      },
    },
  },
} satisfies Meta<typeof Link>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Sutil: Story = { args: { variant: 'subtle', underline: 'hover' } }
export const Perigo: Story = { args: { variant: 'danger', children: 'Cancelar pedido' } }
export const Externo: Story = {
  args: {
    href: 'https://example.com',
    external: true,
    children: 'Abrir documentação externa',
  },
}
export const ComIcone: Story = {
  args: {
    underline: 'hover',
    endIcon: <ArrowRight aria-hidden="true" className="size-4" />,
  },
}
export const Desabilitado: Story = {
  args: { disabled: true },
}
