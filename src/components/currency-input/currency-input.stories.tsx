import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Box } from '../../primitives'
import { DollarSignIcon } from '../icon'
import { CurrencyInput } from './currency-input'

const meta = {
  title: 'Components/Forms/CurrencyInput',
  component: CurrencyInput,
  tags: ['autodocs'],
  args: {
    label: 'Amount',
    locale: 'en-US',
    currency: 'USD',
    defaultValue: 1250.5,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Locale-aware currency input that formats values using `Intl.NumberFormat` at rest, exposes clean numeric editing on focus, and supports keyboard stepping, min/max clamping, and accessible validation.',
      },
    },
  },
} satisfies Meta<typeof CurrencyInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Box className="max-w-xs">
      <CurrencyInput {...args} />
    </Box>
  ),
}

export const BrazilianReal: Story = {
  render: () => (
    <Box className="max-w-xs">
      <CurrencyInput
        label="Monthly revenue"
        locale="pt-BR"
        currency="BRL"
        defaultValue={14890.25}
        hint="Formatted in Brazilian Real (BRL)."
        clearable
      />
    </Box>
  ),
}

export const EuroGermany: Story = {
  render: () => (
    <Box className="max-w-xs">
      <CurrencyInput
        label="Invoice total"
        locale="de-DE"
        currency="EUR"
        defaultValue={3420.9}
        prefix={<DollarSignIcon aria-hidden="true" className="size-4" />}
      />
    </Box>
  ),
}

function ControlledDemo() {
  const [amount, setAmount] = useState<number | null>(250)
  return (
    <Box className="max-w-xs">
      <CurrencyInput
        label="Transfer limit"
        value={amount}
        min={10}
        max={5000}
        step={25}
        clearable
        hint={`Current numeric value: ${amount ?? 'none'}`}
        onValueChange={(next) => setAmount(next)}
      />
    </Box>
  )
}

export const ControlledWithBounds: Story = {
  render: () => <ControlledDemo />,
}

export const WithError: Story = {
  render: () => (
    <Box className="max-w-xs">
      <CurrencyInput
        label="Minimum deposit"
        defaultValue={5}
        error="Minimum deposit is $25.00."
        required
      />
    </Box>
  ),
}
