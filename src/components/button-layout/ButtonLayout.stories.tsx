import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/Button'
import { ButtonLink } from '../button/ButtonLink'
import { ButtonLayout } from './ButtonLayout'

const meta = {
  title: 'Componentes/Ações/ButtonLayout',
  component: ButtonLayout,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Agrupa ações mantendo a primária em destaque. No mobile os botões empilham com largura total; a partir de `sm` ficam em linha.',
      },
    },
  },
} satisfies Meta<typeof ButtonLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  args: {
    primary: <Button>Salvar alterações</Button>,
    secondary: <Button variant="secondary">Cancelar</Button>,
    link: (
      <ButtonLink href="#ajuda" variant="link">
        Precisa de ajuda?
      </ButtonLink>
    ),
  },
}
export const SomentePrimario: Story = {
  args: { primary: <Button>Confirmar</Button> },
}
