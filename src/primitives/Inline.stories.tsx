import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from './Box'
import { Inline } from './Inline'

const meta = {
  title: 'Fundação/Primitivos/Inline',
  component: Inline,
  tags: ['autodocs'],
  args: {
    space: 2,
    verticalSpace: 2,
    className: 'max-w-sm',
    children: (
      <>
        {['Analgésico', 'Antitérmico', 'Vitamina C', 'Genérico'].map((item) => (
          <Box key={item} padding={2} background="muted" radius="full">
            {item}
          </Box>
        ))}
      </>
    ),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Organiza itens em linha com quebra automática e controle independente de espaçamento horizontal e vertical.',
      },
    },
  },
} satisfies Meta<typeof Inline>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
