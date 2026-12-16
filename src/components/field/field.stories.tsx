import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field } from './field'
import { Input } from '../input/input'

const meta = {
  title: 'Components/Forms/Field',
  component: Field,
  tags: ['autodocs'],
  args: { label: 'Phone', children: () => null },
  parameters: {
    docs: {
      description: {
        component:
          'Form wrapper with ID-associated label, hint, and error. Use the `render prop` to bind any control.',
      },
    },
  },
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Field label="Phone" hint="Include area code." className="max-w-sm">
      {({ id, describedBy }) => (
        <input
          id={id}
          aria-describedby={describedBy}
          placeholder="(555) 123-4567"
          className="h-10 w-full rounded-am-md border border-am-border px-3 text-sm"
        />
      )}
    </Field>
  ),
}
export const WithInput: Story = {
  render: () => <Input label="Full name" required className="max-w-sm" />,
}
