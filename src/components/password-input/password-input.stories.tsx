import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { PasswordInput } from './password-input'

const meta: Meta<typeof PasswordInput> = {
  title: 'Components/Forms/PasswordInput',
  component: PasswordInput,
  tags: ['autodocs'],
  args: {
    label: 'Password',
    placeholder: 'Enter a strong password',
    showStrength: true,
    showRequirements: true,
    showLeadingIcon: true,
    onChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible password input compliant with WCAG 2.2 AA (3.3.8 Accessible Authentication): supports password managers, unrestricted paste, show/hide toggle, and a zero-CLS strength meter.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof PasswordInput>

export const Default: Story = {}

export const StrongPassword: Story = {
  args: {
    defaultValue: 'Ametista#2026',
  },
}

export const LoginField: Story = {
  args: {
    label: 'Current password',
    showStrength: false,
    showRequirements: false,
    autoComplete: 'current-password',
  },
}

export const WithError: Story = {
  args: {
    defaultValue: '1234',
    error: 'Password must be at least 8 characters long.',
  },
}
