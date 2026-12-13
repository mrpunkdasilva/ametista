import type { Meta, StoryObj } from '@storybook/react-vite'
import { Skeleton } from './Skeleton'

const meta = {
  title: 'Componentes/Feedback/Skeleton',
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

export const Linha: Story = {
  args: { width: 280, height: 16, variant: 'text' },
}
export const LinhasDeTexto: Story = {
  args: { width: 280, height: 14, variant: 'text', lines: 3 },
}
export const Cartao: Story = {
  render: () => (
    <div className="flex w-72 flex-col gap-3" aria-busy="true">
      <Skeleton height={140} />
      <Skeleton width="70%" variant="text" />
      <Skeleton width="45%" variant="text" />
    </div>
  ),
}
export const Avatar: Story = { args: { circle: true, width: 48, height: 48 } }
