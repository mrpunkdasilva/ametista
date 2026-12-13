import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/Button'
import { Snackbar } from './Snackbar'

const meta = {
  title: 'Componentes/Feedback/Snackbar',
  component: Snackbar,
  tags: ['autodocs'],
  args: { message: 'Pedido copiado para a área de transferência.' },
  parameters: {
    docs: {
      description: {
        component:
          'Aviso temporário com `aria-live`. Tons de erro usam `assertive`; os demais, `polite`. Ação e fechamento são botões reais.',
      },
    },
  },
} satisfies Meta<typeof Snackbar>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = { args: { onDismiss: () => {} } }
export const ComAcao: Story = {
  args: {
    message: 'Item removido do carrinho.',
    action: (
      <Button variant="link" size="sm">
        Desfazer
      </Button>
    ),
    onDismiss: () => {},
  },
}
export const Erro: Story = {
  args: {
    message: 'Não foi possível salvar. Tente novamente.',
    tone: 'danger',
  },
}
