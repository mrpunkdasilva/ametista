import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../components/button/button'
import { Box, Grid, Stack } from '../../primitives'
import { CartProvider, ThemeProvider } from '../../providers'
import { MenuItemModal } from './menu-item-modal'
import { OrderBagPanel } from './order-bag-panel'
import { StoreHeader, type StoreOrderMode } from './store-header'
import {
  KdsOrderCard,
  type KdsOrderStatus,
  TableOrderPanel,
} from './table-order-panel'

const meta: Meta = {
  title: 'Solutions/Food/Web Menu Experience',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Complete web menu building blocks: StoreHeader with store info and scheduling, MenuItemModal with complement counters and half-and-half pizza rules, OrderBagPanel with freight/coupons/loyalty/Pix/tracking, and TableOrderPanel + KdsOrderCard.',
      },
    },
  },
}

export default meta

type Story = StoryObj

export const StoreHeaderAndOrderBag: Story = {
  render: function RenderStoreHeaderAndBag() {
    const [orderMode, setOrderMode] = useState<StoreOrderMode>('delivery')

    return (
      <ThemeProvider brand="snack-bar">
        <CartProvider
          defaultItems={[
            {
              id: 'double-smash',
              name: 'Double Smash Burger',
              price: 36.9,
              quantity: 1,
              subtitle: '+2 Smoked Bacon • No onions',
            },
          ]}
        >
          <Box className="min-h-screen bg-am-background p-6 md:p-10">
            <Stack space={6} className="mx-auto max-w-6xl">
              <StoreHeader
                storeName="Craft Burger & Grill"
                storeDescription="Dry-aged smash burgers, hand-cut fries, and craft sodas."
                rating="4.9"
                ratingCount="(640+ reviews)"
                distance="1.8 km"
                deliveryTime="25-35 min"
                minOrder="Min. order R$ 30,00"
                isOpen
                address="Av. Paulista, 1420 - Bela Vista, São Paulo - SP"
                orderMode={orderMode}
                onOrderModeChange={setOrderMode}
              />

              <Grid columns={1} space={6} className="lg:grid-cols-3">
                <Box className="lg:col-span-2">
                  <MenuItemModal
                    id="custom-smash"
                    name="Custom Double Smash"
                    description="Two 90g seared beef patties on toasted potato brioche."
                    basePrice={34.9}
                    originalPrice="R$ 42,00"
                    servingSize="Serves 1 person"
                    allergens={['Gluten', 'Lactose']}
                    trigger={<Button variant="primary">Customize Double Smash</Button>}
                    complementGroups={[
                      {
                        id: 'doneness',
                        title: 'Meat temperature',
                        min: 1,
                        max: 1,
                        options: [
                          { id: 'medium', label: 'Juicy medium', priceDelta: 0 },
                          { id: 'well', label: 'Well done', priceDelta: 0 },
                        ],
                      },
                      {
                        id: 'extras',
                        title: 'Extra toppings',
                        min: 0,
                        max: 3,
                        allowItemQuantity: true,
                        options: [
                          { id: 'bacon', label: 'Smoked Bacon', priceDelta: 5.5, maxQuantity: 3 },
                          { id: 'cheddar', label: 'Aged Cheddar', priceDelta: 4, maxQuantity: 2 },
                        ],
                      },
                    ]}
                  />
                </Box>

                <OrderBagPanel
                  storeName="Craft Burger & Grill"
                  orderMode={orderMode}
                  minOrderValue={45}
                  upsellItems={[
                    { id: 'cola-350', name: 'Craft Cola 350ml', price: 9.5 },
                    { id: 'brownie', name: 'Warm Fudge Brownie', price: 14 },
                  ]}
                  neighborhoods={[
                    { id: 'bela-vista', name: 'Bela Vista', fee: 6, eta: '20-30 min' },
                    { id: 'pinheiros', name: 'Pinheiros', fee: 9.5, eta: '30-40 min' },
                  ]}
                  availableCoupons={[
                    { code: 'WELCOME10', value: 10, type: 'percent' },
                    { code: 'SAVE15', value: 15, type: 'fixed' },
                  ]}
                  loyalty={{
                    currentOrders: 7,
                    targetOrders: 10,
                    rewardLabel: 'Get R$ 25,00 off on your 10th order',
                  }}
                  cashbackBalance={12.5}
                />
              </Grid>
            </Stack>
          </Box>
        </CartProvider>
      </ThemeProvider>
    )
  },
}

export const HalfAndHalfPizzaModal: Story = {
  render: () => (
    <ThemeProvider brand="pizzeria">
      <CartProvider>
        <Box className="min-h-screen bg-am-background p-6 md:p-10">
          <MenuItemModal
            id="artisan-pizza"
            name="Build Your Artisan Pizza"
            description="Choose size, half-and-half flavors, dough, and stuffed border."
            basePrice={58}
            servingSize="Serves 3-4 people"
            allergens={['Gluten', 'Lactose']}
            defaultOpen
            pizzaConfig={{
              pricingRule: 'highest',
              allowHalfAndHalf: true,
              maxFlavors: 2,
              sizes: [
                { id: 'medium', label: 'Medium', slices: 6, basePrice: 48 },
                { id: 'large', label: 'Large', slices: 8, basePrice: 64 },
              ],
              crusts: [
                { id: 'traditional', label: 'Traditional Neapolitan', priceDelta: 0 },
                { id: 'thin', label: 'Crispy Thin Crust', priceDelta: 0 },
              ],
              stuffedBorders: [
                { id: 'none', label: 'No stuffed border', priceDelta: 0 },
                { id: 'catupiry', label: 'Catupiry Border', priceDelta: 12 },
              ],
              flavors: [
                {
                  id: 'margherita',
                  name: 'Margherita',
                  description: 'San Marzano tomato, fior di latte, basil',
                  priceDelta: 0,
                },
                {
                  id: 'pepperoni',
                  name: 'Crispy Pepperoni',
                  description: 'Artisan pepperoni & oregano',
                  priceDelta: 8,
                },
                {
                  id: 'truffle-shroom',
                  name: 'Truffled Mushrooms',
                  description: 'Portobello, thyme & truffle oil',
                  priceDelta: 14,
                },
              ],
            }}
          />
        </Box>
      </CartProvider>
    </ThemeProvider>
  ),
}

export const TableTabAndKitchenKds: Story = {
  render: function RenderTableAndKds() {
    const [kdsStatus, setKdsStatus] = useState<KdsOrderStatus>('preparing')

    return (
      <ThemeProvider brand="pizzeria">
        <Box className="min-h-screen bg-am-background p-6 md:p-10">
          <Grid columns={1} space={6} className="mx-auto max-w-5xl lg:grid-cols-2">
            <TableOrderPanel
              tableNumber="12"
              openedAt="19:20"
              guestsCount={4}
              defaultSplitCount={4}
              items={[
                {
                  id: 'item-1',
                  name: 'Large Half Margherita / Pepperoni',
                  quantity: 1,
                  unitPrice: 72,
                  status: 'delivered',
                },
                {
                  id: 'item-2',
                  name: 'Craft Lemonade Pitcher',
                  quantity: 1,
                  unitPrice: 34,
                  status: 'delivered',
                },
                {
                  id: 'item-3',
                  name: 'Tiramisu',
                  quantity: 2,
                  unitPrice: 24,
                  status: 'preparing',
                  notes: 'Serve with extra cocoa powder',
                },
              ]}
            />

            <KdsOrderCard
              orderNumber="#1042"
              channelLabel="Mesa 12"
              customerName="Table 12 • Waiter Marcos"
              elapsedTime="14 min"
              urgency="warning"
              status={kdsStatus}
              onStatusChange={setKdsStatus}
              items={[
                {
                  id: 'k1',
                  quantity: 1,
                  name: 'Large Artisan Pizza',
                  modifiers: ['1/2 Margherita', '1/2 Pepperoni', 'Catupiry Border'],
                  notes: 'Extra crispy crust',
                },
                {
                  id: 'k2',
                  quantity: 2,
                  name: 'Tiramisu',
                  notes: 'No alcohol',
                },
              ]}
            />
          </Grid>
        </Box>
      </ThemeProvider>
    )
  },
}
