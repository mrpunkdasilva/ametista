import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { CartButton, type CartButtonItem } from './cart-button'

function CartButtonDemo() {
  const [items, setItems] = useState<CartButtonItem[]>([
    { id: '1', name: 'Acetaminophen 500mg', subtitle: '20 tablets', quantity: 2, price: '$12.90' },
    { id: '2', name: 'Vitamin D3 2000IU', subtitle: '30 capsules', quantity: 1, price: '$44.90' },
  ])

  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0)

  return (
    <CartButton
      items={items}
      total={totalCount > 0 ? `$${(totalCount * 22.5).toFixed(2)}` : undefined}
      onQuantityChange={(id, qty) =>
        setItems((prev) => prev.map((item) => (item.id === id ? { ...item, quantity: qty } : item)))
      }
      onRemoveItem={(id) => setItems((prev) => prev.filter((item) => item.id !== id))}
      onCheckout={() => {}}
    />
  )
}

const meta: Meta<typeof CartButton> = {
  title: 'Components/Overlay/CartButton',
  component: CartButton,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Standalone shopping bag button with item counter and interactive popover to adjust quantities, remove items, and proceed to checkout.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof CartButton>

export const Default: Story = {
  render: () => <CartButtonDemo />,
}

export const Empty: Story = {
  args: {
    items: [],
  },
}
