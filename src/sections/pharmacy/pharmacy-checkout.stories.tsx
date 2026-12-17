import type { Meta, StoryObj } from '@storybook/react-vite'
import { ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/button/button'
import { Box, Inline, Stack, Text } from '../../primitives'
import { CartProvider, useCart } from '../../providers'
import { CartDrawer } from './cart-drawer'
import { PharmacyCheckoutFlow } from './pharmacy-checkout-flow'

const meta: Meta = {
  title: 'Solutions/Pharmacy/Checkout & CartDrawer',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Interactive pharmacy shopping bag drawer (`CartDrawer`) and guided checkout flow (`PharmacyCheckoutFlow`) synced with `CartProvider`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const formatUsd = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)

function CartDrawerDemo() {
  const [open, setOpen] = useState(false)
  const cart = useCart()

  return (
    <Stack space={4}>
      <Inline space={3} align="center">
        <Button onClick={() => setOpen(true)}>
          <ShoppingBag aria-hidden="true" className="size-4" />
          Open Bag ({cart?.totalCount ?? 0})
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            cart?.addItem({
              id: 'vitamin-d3',
              name: 'Vitamin D3 2000IU',
              subtitle: '30 softgel capsules',
              price: 12.9,
            })
          }
        >
          Add Vitamin D3
        </Button>
      </Inline>

      <Text variant="body-small" color="muted">
        Adjust item quantities or remove items inside the drawer to see `CartProvider` state update
        automatically.
      </Text>

      <CartDrawer
        open={open}
        onOpenChange={setOpen}
        title="Pharmacy Bag"
        emptyTitle="Your bag is empty"
        emptyDescription="Add medications or wellness products to continue."
        checkoutLabel="Proceed to checkout"
        subtotalLabel="Subtotal"
        formatCurrency={formatUsd}
        onCheckout={() => setOpen(false)}
      />
    </Stack>
  )
}

export const CartDrawerInteractive: Story = {
  name: 'CartDrawerInteractive',
  render: () => (
    <CartProvider
      defaultItems={[
        {
          id: 'amoxicillin',
          name: 'Amoxicillin 500mg',
          subtitle: '21 capsules • Prescription required',
          price: 14.5,
          quantity: 1,
        },
        {
          id: 'dipyrone',
          name: 'Dipyrone 500mg',
          subtitle: '20 tablets • OTC',
          price: 6.9,
          quantity: 2,
        },
      ]}
    >
      <CartDrawerDemo />
    </CartProvider>
  ),
}

export const CheckoutFlow: Story = {
  name: 'CheckoutFlow',
  render: () => (
    <CartProvider
      defaultItems={[
        {
          id: 'amoxicillin',
          name: 'Amoxicillin 500mg',
          subtitle: '21 capsules',
          price: 14.5,
          quantity: 1,
        },
        {
          id: 'losartan',
          name: 'Losartan Potassium 50mg',
          subtitle: '30 tablets',
          price: 8.9,
          quantity: 2,
        },
      ]}
    >
      <Box className="mx-auto max-w-5xl">
        <PharmacyCheckoutFlow
          allowPrescriptionToggle
          defaultRequiresPrescription
          formatCurrency={formatUsd}
          orderNumber="#RX-4092"
          title="Pharmacy Checkout"
          subtitle="Upload your prescription, choose pickup or delivery, and review your order."
          prescriptionStepTitle="Medical Prescription"
          prescriptionLabel="Upload prescription"
          prescriptionHint="Accepted formats: PDF, JPG, or PNG (max 10 MB)."
          prescriptionDropzoneTitle="Drag and drop your prescription here"
          prescriptionDropzoneDescription="Clear photo or digitally signed PDF"
          prescriptionBrowseLabel="Choose file"
          prescriptionRequiredError="Please upload a valid prescription to complete your order."
          prescriptionToggleLabel="This order requires a prescription"
          deliveryStepTitle="Fulfillment Method"
          pickupShippingLabel="Free"
          confirmationTitle="Order confirmed!"
          confirmationDescription="We received your order and started preparing your medications."
          newOrderLabel="Start new order"
          emptyTitle="Your bag is empty"
          emptyDescription="Add medications before proceeding to checkout."
          pickupInfo={{
            storeName: 'Ametista Downtown Pharmacy',
            address: '742 Main St, Suite 100',
            readyIn: 'Ready in 1h',
          }}
          deliveryInfo={{
            eta: 'Within 45 min',
            fee: '$4.90',
          }}
          onApplyCoupon={() => {}}
        />
      </Box>
    </CartProvider>
  ),
}
