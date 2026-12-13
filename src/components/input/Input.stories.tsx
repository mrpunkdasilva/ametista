import type { Meta, StoryObj } from '@storybook/react-vite'
import { Mail } from 'lucide-react'
import { Input } from './Input'

const meta = {
  title: 'Componentes/Formulários/Input',
  component: Input,
  tags: ['autodocs'],
  args: { label: 'E-mail', placeholder: 'voce@empresa.com', type: 'email' },
  parameters: {
    docs: {
      description: {
        component:
          'Campo com rótulo associado por `htmlFor`, dica e erro ligados via `aria-describedby`. Mensagens de erro usam `aria-invalid`.',
      },
    },
  },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Obrigatorio: Story = {
  args: { required: true, hint: 'Usamos este e-mail para confirmação.' },
}
export const ComErro: Story = {
  args: { defaultValue: 'email-invalido', error: 'Informe um e-mail válido.' },
}
export const ComPrefixo: Story = {
  args: { prefix: <Mail aria-hidden="true" className="size-4" /> },
}
export const Desabilitado: Story = { args: { disabled: true } }
