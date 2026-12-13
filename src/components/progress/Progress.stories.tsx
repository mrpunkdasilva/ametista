import type { Meta, StoryObj } from '@storybook/react-vite'
import { Progress } from './Progress'

const meta = {
  title: 'Componentes/Feedback/Progress',
  component: Progress,
  tags: ['autodocs'],
  args: { label: 'Progresso do pedido', value: 60, showValue: true },
  parameters: {
    docs: {
      description: {
        component:
          'Barra com `role="progressbar"`, `aria-valuenow`, mínimo e máximo. O rótulo textual complementa a leitura por teclado.',
      },
    },
  },
} satisfies Meta<typeof Progress>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Concluido: Story = { args: { value: 100 } }
export const SemPercentual: Story = { args: { showValue: false } }
