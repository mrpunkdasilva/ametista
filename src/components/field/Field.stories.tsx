import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field } from './Field'
import { Input } from '../input/Input'

const meta = {
  title: 'Componentes/Formulários/Field',
  component: Field,
  tags: ['autodocs'],
  args: { label: 'Telefone', children: () => null },
  parameters: {
    docs: {
      description: {
        component:
          'Wrapper de formulário com rótulo, dica e erro associados por ID. Use `render prop` para ligar qualquer controle.',
      },
    },
  },
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  render: () => (
    <Field label="Telefone" hint="Inclua o DDD." className="max-w-sm">
      {({ id, describedBy }) => (
        <input
          id={id}
          aria-describedby={describedBy}
          placeholder="(11) 99999-9999"
          className="h-10 w-full rounded-am-md border border-am-border px-3 text-sm"
        />
      )}
    </Field>
  ),
}
export const ComInput: Story = {
  render: () => <Input label="Nome completo" required className="max-w-sm" />,
}
