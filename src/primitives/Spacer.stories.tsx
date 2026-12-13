import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from './Box'
import { Spacer } from './Spacer'

const meta = {
  title: 'Fundação/Primitivos/Spacer',
  component: Spacer,
  tags: ['autodocs'],
  args: {
    size: 6,
    axis: 'vertical',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Primitivo de espaçamento para separar blocos sem margens ad-hoc. Suporta valores responsivos e modo `flex` para preencher espaço livre.',
      },
    },
  },
} satisfies Meta<typeof Spacer>

export default meta
type Story = StoryObj<typeof meta>

export const Vertical: Story = {
  render: (args) => (
    <div>
      <Box padding={3} background="muted" radius="md">
        Bloco superior
      </Box>
      <Spacer {...args} />
      <Box padding={3} background="muted" radius="md">
        Bloco inferior
      </Box>
    </div>
  ),
}

export const HorizontalFlex: Story = {
  render: () => (
    <div className="flex w-96 items-center rounded-am-md border border-am-border p-3">
      <span>Esquerda</span>
      <Spacer flex />
      <span>Direita</span>
    </div>
  ),
}
