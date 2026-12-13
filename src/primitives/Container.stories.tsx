import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from './Box'
import { Container } from './Container'

const meta = {
  title: 'Fundação/Primitivos/Container',
  component: Container,
  tags: ['autodocs'],
  args: {
    maxWidth: 'md',
    children: (
      <Box padding={4} background="muted" radius="md" border>
        Conteúdo centralizado com largura máxima controlada.
      </Box>
    ),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Contêiner estrutural centralizado com presets de largura máxima e preenchimento horizontal responsivo.',
      },
    },
  },
} satisfies Meta<typeof Container>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Pequeno: Story = { args: { maxWidth: 'sm' } }
