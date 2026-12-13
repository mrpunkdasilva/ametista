import type { Meta, StoryObj } from '@storybook/react-vite'
import { Switch } from './Switch'

const meta = {
  title: 'Componentes/Formulários/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: { label: 'Receber notificações', hint: 'Você pode desativar quando quiser.' },
  parameters: {
    docs: {
      description: {
        component:
          'Checkbox nativo com `role="switch"`, portanto o estado ligado/desligado é anunciado corretamente. O rótulo envolve o controle.',
      },
    },
  },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Desligado: Story = {}
export const Ligado: Story = { args: { defaultChecked: true } }
export const Desabilitado: Story = { args: { disabled: true } }
