import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from './Box'

const meta = {
  title: 'Fundação/Primitivos/Box',
  component: Box,
  tags: ['autodocs'],
  args: {
    padding: 4,
    background: 'muted',
    radius: 'md',
    border: true,
    children: 'Conteúdo dentro de um Box estrutural.',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Bloco estrutural básico do design system com suporte a tag semântica (`as`), preenchimento responsivo, borda, raio e fundo por tokens.',
      },
    },
  },
} satisfies Meta<typeof Box>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const SuperficieDestacada: Story = {
  args: { background: 'primary', border: false, radius: 'lg', padding: 6 },
}
