import type { Meta, StoryObj } from '@storybook/react-vite'
import { Skeleton } from './Skeleton'

const meta = {
  title: 'Componentes/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Placeholder de carregamento escondido de leitores de tela. O container deve ter `aria-busy` e um texto equivalente quando pronto.',
      },
    },
  },
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Linha: Story = {}
export const Cartao: Story = {
  render: () => (
    <div className="flex w-72 flex-col gap-3" aria-busy="true">
      <Skeleton height={140} />
      <Skeleton width="70%" />
      <Skeleton width="45%" />
    </div>
  ),
}
export const Avatar: Story = { args: { circle: true, width: 48, height: 48 } }
