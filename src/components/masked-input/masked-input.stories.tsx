import type { Meta, StoryObj } from '@storybook/react-vite'
import { CreditCard, DollarSign, FileText, Hash, MapPin, Phone as PhoneIcon } from 'lucide-react'
import { CurrencyInput, MaskedInput } from './masked-input'

const meta = {
  title: 'Components/Forms/MaskedInput',
  component: MaskedInput,
  tags: ['autodocs'],
  args: {
    label: 'CPF',
    mask: 'cpf',
    placeholder: '000.000.000-00',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Text input with automatic formatting for Brazilian documents, phone numbers, postal codes, payment cards, dates, and custom mask patterns.',
      },
    },
  },
} satisfies Meta<typeof MaskedInput>

export default meta
type Story = StoryObj<typeof meta>

export const CPF: Story = {
  args: {
    label: 'CPF',
    mask: 'cpf',
    placeholder: '000.000.000-00',
    hint: 'Enter your 11-digit individual taxpayer number.',
    prefix: <FileText aria-hidden="true" className="size-4" />,
  },
}

export const CNPJ: Story = {
  args: {
    label: 'CNPJ',
    mask: 'cnpj',
    placeholder: '00.000.000/0000-00',
    hint: 'Enter your 14-digit company registration number.',
    prefix: <FileText aria-hidden="true" className="size-4" />,
  },
}

export const Phone: Story = {
  args: {
    label: 'Phone number',
    mask: 'phone',
    placeholder: '(11) 99999-9999',
    hint: 'Automatically adapts between 10-digit landline and 11-digit mobile numbers.',
    prefix: <PhoneIcon aria-hidden="true" className="size-4" />,
  },
}

export const CEP: Story = {
  args: {
    label: 'Postal code (CEP)',
    mask: 'cep',
    placeholder: '00000-000',
    prefix: <MapPin aria-hidden="true" className="size-4" />,
  },
}

export const CardNumber: Story = {
  args: {
    label: 'Card number',
    mask: 'card',
    placeholder: '0000 0000 0000 0000',
    prefix: <CreditCard aria-hidden="true" className="size-4" />,
  },
}

export const ValidationError: Story = {
  args: {
    label: 'CPF',
    mask: 'cpf',
    defaultValue: '123456',
    error: 'Please enter a valid 11-digit CPF.',
  },
}

export const CustomPattern: Story = {
  args: {
    label: 'Vehicle plate (Mercosul)',
    mask: 'AAA-#*##',
    placeholder: 'ABC-1D23',
    hint: 'Custom mask using A (letter), # or 9 (digit), and * (alphanumeric).',
    prefix: <Hash aria-hidden="true" className="size-4" />,
  },
}

export const Currency: Story = {
  render: () => (
    <CurrencyInput
      label="Transfer amount"
      defaultValue="123456"
      hint="Formats digits into BRL currency (R$) and emits numeric values via onNumericChange."
      prefix={<DollarSign aria-hidden="true" className="size-4" />}
    />
  ),
}
