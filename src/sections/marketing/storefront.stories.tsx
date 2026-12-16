import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Carousel } from '../../components/carousel/carousel'
import { CartButton, type CartButtonItem } from '../../components/cart-button/cart-button'
import { DataToolbar } from '../data/data-toolbar'
import { Hero } from '../heroes/hero'
import { BentoGrid } from '../layouts/bento-grid'
import { Section } from '../layouts/section'
import { MedicationCard } from '../pharmacy/medication-card'

const meta: Meta = {
  title: 'Sections/Marketing/Storefronts',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          '5 complete e-commerce storefront options: grid with filters and cart, storefront with promotional hero, flash deals carousel, collections bento grid, and detailed list.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const products = [
  {
    id: 'p1',
    name: 'Dipyrone Monohydrate',
    activeIngredient: 'Dipyrone sodium',
    dosage: '500mg • 20 tablets',
    category: 'Genérico' as const,
    prescription: 'none' as const,
    price: '$4.90',
    originalPrice: '$6.90',
    discountLabel: '-30%',
  },
  {
    id: 'p2',
    name: 'Vitamin D3 Addera',
    activeIngredient: 'Cholecalciferol',
    dosage: '2000IU • 30 capsules',
    category: 'Referência' as const,
    prescription: 'none' as const,
    price: '$14.90',
  },
  {
    id: 'p3',
    name: 'Losartan Potassium',
    activeIngredient: 'Losartan',
    dosage: '50mg • 30 tablets',
    category: 'Genérico' as const,
    prescription: 'continuous' as const,
    price: '$7.90',
    originalPrice: '$10.20',
    discountLabel: '-23%',
  },
  {
    id: 'p4',
    name: 'Amoxicillin',
    activeIngredient: 'Amoxicillin trihydrate',
    dosage: '500mg • 21 capsules',
    category: 'Genérico' as const,
    prescription: 'simple' as const,
    price: '$11.50',
  },
]

function Storefront1GridDemo() {
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState<CartButtonItem[]>([])

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  const addItem = (item: (typeof products)[number]) => {
    setCart((prev) => {
      const found = prev.find((c) => c.id === item.id)
      if (found) return prev.map((c) => (c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c))
      return [...prev, { id: item.id, name: item.name, quantity: 1, price: item.price }]
    })
  }

  return (
    <Section eyebrow="Storefront 01" title="Grid with Search & Cart" surface="muted" container="xl">
      <div className="flex flex-col gap-6">
        <DataToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search storefront..."
          actions={
            <CartButton
              items={cart}
              onQuantityChange={(id, qty) =>
                setCart((prev) => prev.map((c) => (c.id === id ? { ...c, quantity: qty } : c)))
              }
              onRemoveItem={(id) => setCart((prev) => prev.filter((c) => c.id !== id))}
              onCheckout={() => {}}
            />
          }
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {filtered.map((item) => (
            <MedicationCard key={item.id} {...item} onAddToCart={() => addItem(item)} />
          ))}
        </div>
      </div>
    </Section>
  )
}

export const GridWithFiltersAndCart: Story = {
  render: () => <Storefront1GridDemo />,
}

export const HeroAndHighlights: Story = {
  render: () => (
    <div>
      <Hero layout="centered" surface="gradient" spacing="compact">
        <Hero.Content>
          <Hero.Eyebrow>Health Week</Hero.Eyebrow>
          <Hero.Title>Up to 30% OFF Vitamins and Daily Care</Hero.Title>
          <Hero.Description>
            Same-day express delivery or 1-hour pickup at your nearest location.
          </Hero.Description>
          <Hero.Actions>
            <Button variant="primary" size="lg">
              View deals
            </Button>
          </Hero.Actions>
        </Hero.Content>
      </Hero>
      <Section title="Weekly bestsellers" container="xl">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {products.map((item) => (
            <MedicationCard key={item.id} {...item} />
          ))}
        </div>
      </Section>
    </div>
  ),
}

export const CarouselDeals: Story = {
  render: () => (
    <Section
      eyebrow="Flash Deals"
      title="Special limited-time selection"
      surface="muted"
    >
      <Carousel
        ariaLabel="Deals carousel"
        items={[
          <div key="s1" className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <MedicationCard {...products[0]} />
            <MedicationCard {...products[2]} />
          </div>,
          <div key="s2" className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <MedicationCard {...products[1]} />
            <MedicationCard {...products[3]} />
          </div>,
        ]}
      />
    </Section>
  ),
}

export const BentoCollections: Story = {
  render: () => (
    <Section eyebrow="Departments" title="Browse by category" align="center">
      <BentoGrid columns={3}>
        <BentoGrid.Item colSpan={2} className="bg-am-secondary/40">
          <Badge tone="primary">Featured</Badge>
          <h3 className="mt-4 text-xl font-bold">Skincare & Sun Protection</h3>
          <p className="mt-1 text-sm text-am-muted">Dermatological lines with up to 25% off.</p>
          <div className="mt-4">
            <Button variant="primary" size="sm">
              Explore line
            </Button>
          </div>
        </BentoGrid.Item>
        <BentoGrid.Item>
          <h3 className="text-lg font-bold">Vitamins & Immunity</h3>
          <p className="mt-1 text-sm text-am-muted">Daily supplements for the whole family.</p>
        </BentoGrid.Item>
        <BentoGrid.Item>
          <h3 className="text-lg font-bold">Generics</h3>
          <p className="mt-1 text-sm text-am-muted">Guaranteed savings with bioequivalence.</p>
        </BentoGrid.Item>
        <BentoGrid.Item colSpan={2}>
          <h3 className="text-lg font-bold">Scheduled Continuous Use</h3>
          <p className="mt-1 text-sm text-am-muted">
            Subscribe to your monthly medications and receive automatic refill reminders.
          </p>
        </BentoGrid.Item>
      </BentoGrid>
    </Section>
  ),
}

export const DetailedListView: Story = {
  render: () => (
    <Section eyebrow="Technical Catalog" title="List View" surface="muted">
      <div className="flex flex-col gap-4">
        {products.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-4 rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-am-foreground">{item.name}</h3>
                <Badge tone="neutral">{item.category}</Badge>
                {item.discountLabel ? (
                  <Badge tone="success" appearance="solid">
                    {item.discountLabel}
                  </Badge>
                ) : null}
              </div>
              <p className="text-xs text-am-muted">
                {item.activeIngredient} • {item.dosage}
              </p>
            </div>
            <div className="flex items-center justify-between gap-6 sm:justify-end">
              <div className="text-right">
                {item.originalPrice ? (
                  <p className="text-xs text-am-muted line-through">{item.originalPrice}</p>
                ) : null}
                <p className="text-lg font-bold text-am-foreground">{item.price}</p>
              </div>
              <Button variant="primary" size="md">
                Buy
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Section>
  ),
}
