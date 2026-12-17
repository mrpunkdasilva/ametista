import type { Meta, StoryObj } from '@storybook/react-vite'
import { CartButton } from '../../components/cart-button/cart-button'
import { Box, Grid, Heading, Inline, Stack, Text } from '../../primitives'
import { CartProvider, ThemeProvider, useCart } from '../../providers'
import { AcaiBuilder } from './acai-builder'
import { ComboModifierCard, type ComboOptionGroup } from './combo-modifier-card'
import { MenuItemCard } from './menu-item-card'
import { PizzaBuilder } from './pizza-builder'
import { TableReservationCard } from './table-reservation-card'

const meta: Meta = {
  title: 'Solutions/Food/Storefronts',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Food and gastronomy storefront components tailored for snack bars, restaurants, pizzerias, and acai shops, synchronized with CartProvider and branded ThemeProvider presets.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

function StorefrontCartBar({ title }: { title: string }) {
  const cart = useCart()

  return (
    <Inline
      align="center"
      space={4}
      className="justify-between rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-sm"
    >
      <Stack space={0.5}>
        <Heading level={2} className="text-lg font-bold text-am-foreground">
          {title}
        </Heading>
        <Text variant="caption" className="text-am-muted">
          Live bag synchronization via CartProvider
        </Text>
      </Stack>

      <CartButton
        items={
          cart?.items.map((item) => ({
            id: item.id,
            name: item.name,
            price: brlFormatter.format(item.price),
            quantity: item.quantity,
            subtitle: item.subtitle,
          })) ?? []
        }
        total={cart ? brlFormatter.format(cart.subtotal) : undefined}
        onQuantityChange={(id, quantity) => cart?.updateQuantity(id, quantity)}
        onRemoveItem={(id) => cart?.removeItem(id)}
      />
    </Inline>
  )
}

const snackComboGroups: ComboOptionGroup[] = [
  {
    id: 'side',
    title: 'Choose your side',
    required: true,
    selectionType: 'single',
    options: [
      { id: 'fries', label: 'Crispy crinkle fries' },
      { id: 'onion', label: 'Beer-battered onion rings', priceDelta: 6 },
    ],
  },
  {
    id: 'drink',
    title: 'Choose your drink',
    required: true,
    selectionType: 'single',
    options: [
      { id: 'soda', label: 'Craft cola 350ml' },
      { id: 'juice', label: 'Fresh orange juice 400ml', priceDelta: 4 },
    ],
  },
  {
    id: 'extras',
    title: 'Extra toppings',
    required: false,
    selectionType: 'multiple',
    maxSelections: 2,
    options: [
      { id: 'bacon', label: 'Smoked bacon', priceDelta: 5.5 },
      { id: 'cheddar', label: 'Aged cheddar sauce', priceDelta: 4 },
      { id: 'jalapeno', label: 'Pickled jalapenos', priceDelta: 2.5 },
    ],
  },
]

export const SnackBarStorefront: Story = {
  render: () => (
    <ThemeProvider brand="snack-bar">
      <CartProvider>
        <Box className="min-h-screen bg-am-background p-6 md:p-10">
          <Stack space={6} className="mx-auto max-w-5xl">
            <StorefrontCartBar title="Craft Burger & Snack Bar" />
            <Grid columns={{ mobile: 1, tablet: 2 }} space={6}>
              <MenuItemCard
                id="double-smash"
                name="Double Smash Burger"
                description="Two seared beef patties, melted American cheese, pickles, and house sauce on brioche."
                unitPrice={36.9}
                originalPrice="R$ 44,00"
                prepTime="15-20 min"
                tags={['Bestseller', 'Brioche']}
                badge="Chef Pick"
              />
              <ComboModifierCard
                id="smash-combo"
                name="Double Smash Combo"
                description="Includes burger, customizable side, and cold beverage."
                basePrice={46.9}
                groups={snackComboGroups}
              />
            </Grid>
          </Stack>
        </Box>
      </CartProvider>
    </ThemeProvider>
  ),
}

export const RestaurantStorefront: Story = {
  render: () => (
    <ThemeProvider brand="restaurant">
      <CartProvider>
        <Box className="min-h-screen bg-am-background p-6 md:p-10">
          <Stack space={6} className="mx-auto max-w-5xl">
            <StorefrontCartBar title="Osteria & Contemporary Bistro" />
            <Grid columns={{ mobile: 1, desktop: 2 }} space={6}>
              <Stack space={4}>
                <MenuItemCard
                  id="risotto-funghi"
                  name="Wild Mushroom Risotto"
                  description="Carnaroli rice slow-cooked with porcini, truffle butter, and aged Parmigiano."
                  unitPrice={74}
                  prepTime="25 min"
                  tags={['Vegetarian', 'Gluten-free']}
                  badge="Signature"
                />
                <MenuItemCard
                  id="salmon-glaze"
                  name="Citrus Glazed Salmon"
                  description="Crispy-skin Atlantic salmon with roasted asparagus and herb puree."
                  unitPrice={88}
                  prepTime="22 min"
                  tags={['Seafood', 'High protein']}
                />
              </Stack>
              <TableReservationCard restaurantName="Osteria Ametista" />
            </Grid>
          </Stack>
        </Box>
      </CartProvider>
    </ThemeProvider>
  ),
}

export const PizzeriaStorefront: Story = {
  render: () => (
    <ThemeProvider brand="pizzeria">
      <CartProvider>
        <Box className="min-h-screen bg-am-background p-6 md:p-10">
          <Stack space={6} className="mx-auto max-w-4xl">
            <StorefrontCartBar title="Wood-Fired Neapolitan Pizzeria" />
            <PizzaBuilder
              title="Build Your Wood-Fired Pizza"
              sizes={[
                { id: 'medium', label: 'Medium', slices: 6, basePrice: 52 },
                { id: 'large', label: 'Large', slices: 8, basePrice: 68 },
                { id: 'family', label: 'Family', slices: 12, basePrice: 86 },
              ]}
              crusts={[
                { id: 'neapolitan', label: 'Neapolitan sourdough', priceDelta: 0 },
                { id: 'catupiry', label: 'Cream cheese stuffed crust', priceDelta: 12 },
                { id: 'whole-wheat', label: 'Artisan whole grain', priceDelta: 6 },
              ]}
              flavors={[
                {
                  id: 'margherita',
                  name: 'Margherita DOC',
                  description: 'San Marzano tomato, fior di latte, fresh basil',
                  priceDelta: 0,
                },
                {
                  id: 'pepperoni',
                  name: 'Artisan Pepperoni',
                  description: 'Crispy pepperoni, mozzarella, oregano',
                  priceDelta: 6,
                },
                {
                  id: 'quattro-formaggi',
                  name: 'Four Cheese',
                  description: 'Mozzarella, gorgonzola, provolone, grana padano',
                  priceDelta: 8,
                },
                {
                  id: 'parma',
                  name: 'Parma & Arugula',
                  description: 'Prosciutto di Parma, wild arugula, shaved parmesan',
                  priceDelta: 14,
                },
              ]}
            />
          </Stack>
        </Box>
      </CartProvider>
    </ThemeProvider>
  ),
}

export const AcaiStorefront: Story = {
  render: () => (
    <ThemeProvider brand="acai">
      <CartProvider>
        <Box className="min-h-screen bg-am-background p-6 md:p-10">
          <Stack space={6} className="mx-auto max-w-4xl">
            <StorefrontCartBar title="Amazonian Acai & Smoothie Bar" />
            <AcaiBuilder
              title="Build Your Custom Acai Bowl"
              maxToppings={5}
              sizes={[
                { id: '300ml', label: 'Small Cup', volume: '300ml', basePrice: 19, includedToppingsCount: 3 },
                { id: '500ml', label: 'Medium Bowl', volume: '500ml', basePrice: 26, includedToppingsCount: 3 },
                { id: '700ml', label: 'Large Bowl', volume: '700ml', basePrice: 34, includedToppingsCount: 4 },
              ]}
              toppings={[
                { id: 'granola', label: 'Honey toasted granola', price: 0, included: true },
                { id: 'banana', label: 'Sliced banana', price: 0, included: true },
                { id: 'milk-powder', label: 'Milk powder', price: 0, included: true },
                { id: 'peanut-butter', label: 'Natural peanut butter', price: 4.5 },
                { id: 'strawberry', label: 'Fresh strawberries', price: 5.5 },
                { id: 'hazelnut', label: 'Hazelnut cocoa spread', price: 6.5 },
              ]}
            />
          </Stack>
        </Box>
      </CartProvider>
    </ThemeProvider>
  ),
}
