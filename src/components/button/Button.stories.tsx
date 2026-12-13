import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'

const meta = {
  title: 'Componentes/Ações/Button',
  component: Button,
  tags: ['autodocs'],
  args: { children: 'Continuar' },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'tertiary', 'danger', 'link'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          ' Botão de ação. Use `type="submit"` dentro de formulários. O estado de carregamento define `aria-busy` e desativa o botão; o rótulo deve permanecer legível. ',
      },
    },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primario: Story = {}
export const Secundario: Story = { args: { variant: 'secondary' } }
export const Terciario: Story = { args: { variant: 'tertiary' } }
export const Perigo: Story = { args: { variant: 'danger' } }
export const Link: Story = { args: { variant: 'link' } }
export const Carregando: Story = { args: { loading: true } }
export const LarguraTotal: Story = { args: { fullWidth: true } }
export const Tamanhos: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args} size="sm">
        Pequeno
      </Button>
      <Button {...args} size="md">
        Médio
      </Button>
      <Button {...args} size="lg">
        Grande
      </Button>
    </div>
  ),
}
