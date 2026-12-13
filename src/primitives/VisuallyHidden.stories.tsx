import type { Meta, StoryObj } from '@storybook/react-vite'
import { VisuallyHidden } from './VisuallyHidden'

const meta = {
  title: 'Fundação/Primitivos/VisuallyHidden',
  component: VisuallyHidden,
  tags: ['autodocs'],
  args: {
    children: 'Texto acessível apenas para leitores de tela',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Primitivo de acessibilidade que oculta conteúdo visualmente mantendo-o disponível para tecnologias assistivas.',
      },
    },
  },
} satisfies Meta<typeof VisuallyHidden>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  render: (args) => (
    <p className="text-sm text-am-muted">
      Há um texto oculto visualmente logo após esta frase.
      <VisuallyHidden {...args} />
    </p>
  ),
}
