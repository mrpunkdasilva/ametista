import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/Button'
import { Tooltip } from './Tooltip'

const meta = {
  title: 'Componentes/Sobreposição/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  args: {
    content: 'Copia o link do produto',
    children: <Button variant="secondary">Copiar link</Button>,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Dica surgida do Base UI. O conteúdo deve ser complementar: o controle continua com nome acessível próprio.',
      },
    },
  },
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

export const EmCima: Story = {}
export const EmBaixo: Story = { args: { side: 'bottom' } }
