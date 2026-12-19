import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box, Stack } from '../../primitives'
import { CartProvider, ThemeProvider } from '../../providers'
import { AcaiBuilder } from './acai-builder'
import { ComboModifierCard, type ComboOptionGroup } from './combo-modifier-card'
import { PizzaBuilder } from './pizza-builder'
import { TableReservationCard } from './table-reservation-card'
import { WebMenuCatalog } from './web-menu-catalog'

const meta: Meta = {
  title: 'Solutions/Food/Web Menus',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Complete, searchable, and accessible Web Menu system for snack bars, wine cellars (adega), restaurants, pizzerias, and acai shops, synchronized with CartProvider and branded ThemeProvider presets.',
      },
    },
  },
}

export default meta

type Story = StoryObj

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

export const SnackBarWebMenu: Story = {
  render: () => (
    <ThemeProvider brand="snack-bar">
      <CartProvider>
        <Box className="min-h-screen bg-am-background p-6 md:p-10">
          <Stack space={6} className="mx-auto max-w-5xl">
            <WebMenuCatalog
              storeName="Craft Burger & Snack Bar"
              storeDescription="Smashed dry-aged burgers, hand-cut fries, and cold craft sodas."
              rating="4.9 (640+)"
              deliveryTime="20-30 min"
              minOrder="Min. order R$ 25,00"
              categories={[
                {
                  id: 'burgers',
                  label: 'Smash Burgers',
                  description: 'Seared to order on toasted potato brioche.',
                  items: [
                    {
                      id: 'double-smash',
                      name: 'Double Smash Burger',
                      description:
                        'Two seared beef patties, melted American cheese, pickles, and house sauce on brioche.',
                      unitPrice: 36.9,
                      originalPrice: 'R$ 44,00',
                      prepTime: '15-20 min',
                      tags: ['Bestseller', 'Brioche'],
                      badge: 'Chef Pick',
                    },
                    {
                      id: 'truffle-bacon',
                      name: 'Smoked Bacon & Cheddar',
                      description:
                        'Single 160g blend, crispy applewood bacon, aged cheddar melt, and caramelized onions.',
                      unitPrice: 39.5,
                      prepTime: '18 min',
                      tags: ['Smoked', 'House favorite'],
                    },
                  ],
                },
                {
                  id: 'sides-drinks',
                  label: 'Sides & Cold Drinks',
                  items: [
                    {
                      id: 'truffle-fries',
                      name: 'Parmesan Herb Fries',
                      description: 'Crispy skin-on fries tossed in rosemary salt and grated grana.',
                      unitPrice: 22,
                      prepTime: '10 min',
                      tags: ['Vegetarian'],
                    },
                    {
                      id: 'craft-cola',
                      name: 'Craft Botanical Cola',
                      description: 'Small-batch sparkling cola with natural citrus zest.',
                      unitPrice: 12,
                      volume: '350 ml',
                    },
                  ],
                },
              ]}
              extrasSlot={
                <ComboModifierCard
                  id="smash-combo"
                  name="Double Smash Combo"
                  description="Includes burger, customizable side, and cold beverage."
                  basePrice={46.9}
                  groups={snackComboGroups}
                />
              }
            />
          </Stack>
        </Box>
      </CartProvider>
    </ThemeProvider>
  ),
}

export const WineCellarAndDrinksMenu: Story = {
  render: () => (
    <ThemeProvider brand="wine-cellar">
      <CartProvider
        defaultItems={[
          {
            id: 'malbec-reserve',
            name: 'Mendoza Malbec Reserve',
            price: 128,
            quantity: 1,
            subtitle: '750 ml',
          },
        ]}
      >
        <Box className="min-h-screen bg-am-background p-6 md:p-10">
          <Stack space={6} className="mx-auto max-w-5xl">
            <WebMenuCatalog
              storeName="Adega & Wine Cellar Ametista"
              storeDescription="Curated South American & Old World wines, craft IPAs, and chilled spirits."
              rating="4.9 (310+)"
              deliveryTime="30-45 min"
              minOrder="Min. order R$ 50,00"
              searchPlaceholder="Search wines, grapes, beers, or volumes..."
              categories={[
                {
                  id: 'red-wines',
                  label: 'Red & White Wines',
                  description: 'Temperature-controlled bottles ready for immediate pouring.',
                  items: [
                    {
                      id: 'malbec-reserve',
                      name: 'Mendoza Malbec Reserve',
                      description:
                        'Full-bodied Argentine red with notes of blackberry, cocoa, and toasted oak.',
                      unitPrice: 128,
                      originalPrice: 'R$ 154,00',
                      volume: '750 ml',
                      ageRestricted: true,
                      badge: 'Sommelier Pick',
                      tags: ['Argentina', 'Oak aged'],
                    },
                    {
                      id: 'sauvignon-blanc',
                      name: 'Casablanca Sauvignon Blanc',
                      description:
                        'Crisp Chilean white with bright passionfruit, lime zest, and mineral finish.',
                      unitPrice: 94,
                      volume: '750 ml',
                      ageRestricted: true,
                      tags: ['Chile', 'Chilled'],
                    },
                  ],
                },
                {
                  id: 'craft-beers',
                  label: 'Craft Beers & Gin',
                  items: [
                    {
                      id: 'hazy-ipa',
                      name: 'Hop Garden Hazy IPA',
                      description:
                        'Unfiltered double dry-hopped IPA bursting with Citra and Mosaic tropical aromas.',
                      unitPrice: 28.5,
                      volume: '473 ml',
                      ageRestricted: true,
                      tags: ['IPA', '6.8% ABV'],
                    },
                    {
                      id: 'london-dry-gin',
                      name: 'Botanical London Dry Gin',
                      description:
                        'Small-batch distilled gin infused with juniper, cardamom, and Sicilian lemon.',
                      unitPrice: 165,
                      volume: '700 ml',
                      ageRestricted: true,
                      available: false,
                      tags: ['Limited batch'],
                    },
                  ],
                },
                {
                  id: 'zero-proof',
                  label: 'Zero-Proof & Mixers',
                  items: [
                    {
                      id: 'tonic-water',
                      name: 'Artisan Indian Tonic',
                      description: 'Crisp quinine tonic water crafted for botanical pairings.',
                      unitPrice: 9.5,
                      volume: '200 ml',
                      tags: ['Zero alcohol'],
                    },
                  ],
                },
              ]}
            />
          </Stack>
        </Box>
      </CartProvider>
    </ThemeProvider>
  ),
}

export const RestaurantWebMenu: Story = {
  render: () => (
    <ThemeProvider brand="restaurant">
      <CartProvider>
        <Box className="min-h-screen bg-am-background p-6 md:p-10">
          <Stack space={6} className="mx-auto max-w-5xl">
            <WebMenuCatalog
              storeName="Osteria & Contemporary Bistro"
              storeDescription="Seasonal Italian-inspired plates, fresh handmade pasta, and table bookings."
              rating="4.8 (520+)"
              deliveryTime="35-45 min"
              minOrder="Min. order R$ 60,00"
              categories={[
                {
                  id: 'mains',
                  label: 'Chef Signatures',
                  description: 'Prepared fresh to order using seasonal local ingredients.',
                  items: [
                    {
                      id: 'risotto-funghi',
                      name: 'Wild Mushroom Risotto',
                      description:
                        'Carnaroli rice slow-cooked with porcini, truffle butter, and aged Parmigiano.',
                      unitPrice: 74,
                      prepTime: '25 min',
                      tags: ['Vegetarian', 'Gluten-free'],
                      badge: 'Signature',
                    },
                    {
                      id: 'salmon-glaze',
                      name: 'Citrus Glazed Salmon',
                      description:
                        'Crispy-skin Atlantic salmon with roasted asparagus and herb puree.',
                      unitPrice: 88,
                      prepTime: '22 min',
                      tags: ['Seafood', 'High protein'],
                    },
                  ],
                },
                {
                  id: 'desserts',
                  label: 'Dolci',
                  items: [
                    {
                      id: 'tiramisu',
                      name: 'Classic Espresso Tiramisu',
                      description:
                        'Mascarpone cream layered over espresso-soaked savoiardi and dark cocoa.',
                      unitPrice: 34,
                      prepTime: '10 min',
                      tags: ['House made'],
                    },
                  ],
                },
              ]}
              extrasSlot={<TableReservationCard restaurantName="Osteria Ametista" />}
            />
          </Stack>
        </Box>
      </CartProvider>
    </ThemeProvider>
  ),
}

export const PizzeriaWebMenu: Story = {
  render: () => (
    <ThemeProvider brand="pizzeria">
      <CartProvider>
        <Box className="min-h-screen bg-am-background p-6 md:p-10">
          <Stack space={6} className="mx-auto max-w-5xl">
            <WebMenuCatalog
              storeName="Wood-Fired Neapolitan Pizzeria"
              storeDescription="48-hour fermented sourdough crusts baked at 450°C in our brick oven."
              rating="4.9 (890+)"
              deliveryTime="30-40 min"
              minOrder="Min. order R$ 40,00"
              categories={[
                {
                  id: 'pizzas',
                  label: 'Traditional Pies',
                  items: [
                    {
                      id: 'margherita-doc',
                      name: 'Margherita DOC',
                      description:
                        'San Marzano tomato sauce, fior di latte mozzarella, fresh basil, and olive oil.',
                      unitPrice: 58,
                      prepTime: '20 min',
                      badge: 'Classic',
                      tags: ['Vegetarian', 'Sourdough'],
                    },
                    {
                      id: 'diavola',
                      name: 'Spicy Diavola',
                      description:
                        'Artisan Calabrian salami, mozzarella, pickled chili, and wildflower honey.',
                      unitPrice: 66,
                      prepTime: '20 min',
                      tags: ['Spicy'],
                    },
                  ],
                },
              ]}
              extrasSlot={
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
              }
            />
          </Stack>
        </Box>
      </CartProvider>
    </ThemeProvider>
  ),
}

export const AcaiWebMenu: Story = {
  render: () => (
    <ThemeProvider brand="acai">
      <CartProvider>
        <Box className="min-h-screen bg-am-background p-6 md:p-10">
          <Stack space={6} className="mx-auto max-w-5xl">
            <WebMenuCatalog
              storeName="Amazonian Acai & Smoothie Bar"
              storeDescription="Organic Pará acai bowls, cold-pressed juices, and custom toppings."
              rating="4.9 (410+)"
              deliveryTime="15-25 min"
              minOrder="Min. order R$ 18,00"
              categories={[
                {
                  id: 'ready-bowls',
                  label: 'Signature Bowls',
                  items: [
                    {
                      id: 'amazon-classic',
                      name: 'Amazon Classic Bowl',
                      description:
                        'Pure organic acai blended with banana, topped with honey granola and strawberries.',
                      unitPrice: 28,
                      volume: '500 ml',
                      prepTime: '10 min',
                      badge: 'Bestseller',
                      tags: ['Organic', 'Vegan option'],
                    },
                    {
                      id: 'protein-cup',
                      name: 'Power Peanut Acai',
                      description:
                        'Zero-sugar acai with natural peanut butter, cacao nibs, and sliced banana.',
                      unitPrice: 32,
                      volume: '500 ml',
                      prepTime: '10 min',
                      tags: ['Zero sugar', 'High protein'],
                    },
                  ],
                },
              ]}
              extrasSlot={
                <AcaiBuilder
                  title="Build Your Custom Acai Bowl"
                  maxToppings={5}
                  sizes={[
                    {
                      id: '300ml',
                      label: 'Small Cup',
                      volume: '300ml',
                      basePrice: 19,
                      includedToppingsCount: 3,
                    },
                    {
                      id: '500ml',
                      label: 'Medium Bowl',
                      volume: '500ml',
                      basePrice: 26,
                      includedToppingsCount: 3,
                    },
                    {
                      id: '700ml',
                      label: 'Large Bowl',
                      volume: '700ml',
                      basePrice: 34,
                      includedToppingsCount: 4,
                    },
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
              }
            />
          </Stack>
        </Box>
      </CartProvider>
    </ThemeProvider>
  ),
}
