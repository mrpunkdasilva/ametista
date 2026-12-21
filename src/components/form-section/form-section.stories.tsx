import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../badge'
import { Input } from '../input'
import { FormSection } from './form-section'

const meta = {
  title: 'Components/Forms/FormSection',
  component: FormSection,
  tags: ['autodocs'],
  args: {
    title: 'Account details',
    description: 'Manage your public profile information and primary contact email.',
    variant: 'card',
    columns: 2,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Grouped form section using native `<fieldset>` and `<legend>` semantics, supporting descriptions, group errors, disabled propagation, and responsive field columns.',
      },
    },
  },
} satisfies Meta<typeof FormSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <FormSection {...args}>
      <Input label="First name" defaultValue="Ada" required />
      <Input label="Last name" defaultValue="Lovelace" required />
      <Input label="Email address" type="email" defaultValue="ada@opala.dev" />
      <Input label="Role" defaultValue="Principal Engineer" />
    </FormSection>
  ),
}

export const WithErrorAndActions: Story = {
  args: {
    title: 'Security settings',
    description: 'Configure at least one recovery method for your account.',
    required: true,
    error: 'Provide a verified recovery email or phone number.',
    actions: <Badge tone="warning">Action required</Badge>,
    variant: 'subtle',
  },
  render: (args) => (
    <FormSection {...args}>
      <Input label="Recovery email" type="email" placeholder="backup@example.com" />
      <Input label="Recovery phone" type="tel" placeholder="+55 11 99999-9999" />
    </FormSection>
  ),
}

export const Disabled: Story = {
  args: {
    title: 'Billing contact',
    description: 'Managed by your organization administrator.',
    disabled: true,
    columns: 1,
  },
  render: (args) => (
    <FormSection {...args}>
      <Input label="Billing email" defaultValue="finance@opala.dev" />
    </FormSection>
  ),
}
