import type { Meta, StoryObj } from '@storybook/react-vite'
import { ButtonLink } from './ButtonLink'

const meta = {
  title: 'Componentes/Ações/ButtonLink',
  component: ButtonLink,
  tags: ['autodocs'],
  args: { href: '#catalogo', children: 'Ver catálogo' },
  parameters: {
    docs: {
      description: {
        component:
          'Botão que navega via `<a>`. Links externos com `target="_blank"` recebem `rel="noreferrer noopener"` automaticamente.',
      },
    },
  },
} satisfies Meta<typeof ButtonLink>

export default meta
type Story = StoryObj<typeof meta>

export const Interno: Story = {}
export const Externo: Story = {
  args: {
    href: 'https://base-ui.com',
    target: '_blank',
    children: 'Abrir documentação',
    variant: 'secondary',
  },
}
