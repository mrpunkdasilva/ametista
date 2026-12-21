import type { Meta, StoryObj } from '@storybook/react-vite'
import { PriceTag } from './price-tag'

const meta = {
  title: 'Components/Data Display/PriceTag',
  component: PriceTag,
  tags: ['autodocs'],
  args: {
    price: 149.9,
    originalPrice: 199.9,
    locale: 'en-US',
    currency: 'USD',
    showDiscount: true,
    size: 'md',
    orientation: 'inline',
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    orientation: { control: 'select', options: ['inline', 'stacked'] },
    discountTone: { control: 'select', options: ['success', 'danger', 'primary'] },
    showDiscount: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible price display with localized currency formatting, calculated discount badge, and screen-reader-only prefixes for strikethrough compare-at prices.',
      },
    },
  },
} satisfies Meta<typeof PriceTag>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const StackedWithInstallments: Story = {
  args: {
    orientation: 'stacked',
    size: 'lg',
    price: 1299,
    originalPrice: 1599,
    locale: 'pt-BR',
    currency: 'BRL',
    installmentText: 'ou 12x de R$ 108,25 sem juros',
  },
}

export const SubscriptionPlan: Story = {
  args: {
    price: 29,
    originalPrice: undefined,
    prefix: 'From',
    suffix: '/month',
  },
}

export const FreeTier: Story = {
  args: {
    price: 0,
    originalPrice: undefined,
    freeLabel: 'Free',
    installmentText: 'No credit card required',
  },
}
