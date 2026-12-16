import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { CartButton, type CartButtonItem } from '../../components/cart-button/cart-button'
import { EmptyState } from '../../components/empty-state/empty-state'
import { DataToolbar } from '../data/data-toolbar'
import { Section } from '../layouts/section'
import { DosageSchedule } from './dosage-schedule'
import { MedicationCard, type MedicationCategory } from './medication-card'
import { OrderSummaryCard } from './order-summary-card'
import { PharmacyAlert } from './pharmacy-alert'
import { PickupVsDeliverySelector, type FulfillmentMethod } from './pickup-delivery-selector'
import { PrescriptionBadge } from './prescription-badge'

const meta: Meta = {
  title: 'Solutions/Pharmacy/Digital Pharmacy',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Pharmacy and healthcare components for medication catalogs, prescription badges, daily dosage schedules, pickup or delivery selection, order summaries, and clinical alerts.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const catalogItems = [
  {
    id: 'dipirona',
    name: 'Dipyrone Monohydrate',
    activeIngredient: 'Dipyrone sodium',
    dosage: '500mg • 20 tablets',
    category: 'Genérico' as MedicationCategory,
    prescription: 'none' as const,
    price: '$6.90',
    originalPrice: '$9.80',
    discountLabel: '-30%',
  },
  {
    id: 'amoxicilina',
    name: 'Amoxicillin',
    activeIngredient: 'Amoxicillin trihydrate',
    dosage: '500mg • 21 capsules',
    category: 'Genérico' as MedicationCategory,
    prescription: 'simple' as const,
    price: '$14.50',
  },
  {
    id: 'clonazepam',
    name: 'Clonazepam',
    activeIngredient: 'Clonazepam',
    dosage: '2mg • 30 tablets',
    category: 'Referência' as MedicationCategory,
    prescription: 'controlled' as const,
    price: '$19.90',
  },
  {
    id: 'losartana',
    name: 'Losartan Potassium',
    activeIngredient: 'Losartan potassium',
    dosage: '50mg • 30 tablets',
    category: 'Genérico' as MedicationCategory,
    prescription: 'continuous' as const,
    price: '$8.90',
    originalPrice: '$11.50',
    discountLabel: '-23%',
  },
  {
    id: 'vitamina-d',
    name: 'Vitamin D3 Addera',
    activeIngredient: 'Cholecalciferol',
    dosage: '2000IU • 30 capsules',
    category: 'Referência' as MedicationCategory,
    prescription: 'none' as const,
    price: '$12.90',
  },
  {
    id: 'minoxidil',
    name: 'Hair Solution 5%',
    activeIngredient: 'Compounded Minoxidil',
    dosage: '50mg/mL • 100mL bottle',
    category: 'Manipulado' as MedicationCategory,
    prescription: 'simple' as const,
    price: '$24.00',
  },
]

const categoryLabels: Record<'All' | MedicationCategory, string> = {
  All: 'All',
  Genérico: 'Generic',
  Similar: 'Similar',
  Referência: 'Brand-name',
  Manipulado: 'Compounded',
}

function CatalogDemo() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<'All' | MedicationCategory>('All')
  const [cartItems, setCartItems] = useState<CartButtonItem[]>([])
  const [lastAdded, setLastAdded] = useState<string | null>(null)

  const categories: readonly ('All' | MedicationCategory)[] = [
    'All',
    'Genérico',
    'Referência',
    'Manipulado',
  ]

  const filtered = catalogItems.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory
    const q = search.trim().toLowerCase()
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.activeIngredient.toLowerCase().includes(q)
    return matchesCategory && matchesQuery
  })

  const handleAddToCart = (item: (typeof catalogItems)[number]) => {
    setCartItems((prev) => {
      const existing = prev.find((c) => c.id === item.id)
      if (existing) {
        return prev.map((c) => (c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c))
      }
      return [
        ...prev,
        { id: item.id, name: item.name, subtitle: item.dosage, quantity: 1, price: item.price },
      ]
    })
    setLastAdded(item.name)
  }

  return (
    <Section
      eyebrow="Digital Pharmacy"
      title="Medication Catalog"
      description="Search by active ingredient, filter by regulatory category, and add items to your bag."
      surface="muted"
      container="xl"
    >
      <div className="flex flex-col gap-6">
        <DataToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search medication or active ingredient..."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={selectedCategory === cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={
                    selectedCategory === cat
                      ? 'min-h-9 cursor-pointer rounded-am-full bg-am-primary px-3.5 text-xs font-semibold text-am-primary-fg'
                      : 'min-h-9 cursor-pointer rounded-am-full border border-am-border bg-am-surface px-3.5 text-xs font-medium text-am-foreground transition-colors hover:bg-am-surface-muted'
                  }
                >
                  {categoryLabels[cat]}
                </button>
              ))}
              <CartButton
                items={cartItems}
                onQuantityChange={(id, qty) =>
                  setCartItems((prev) =>
                    prev.map((c) => (c.id === id ? { ...c, quantity: qty } : c)),
                  )
                }
                onRemoveItem={(id) =>
                  setCartItems((prev) => prev.filter((c) => c.id !== id))
                }
                onCheckout={() => {}}
              />
            </div>
          }
        />

        {lastAdded ? (
          <p role="status" className="text-xs font-medium text-am-success">
            {lastAdded} added to bag.
          </p>
        ) : null}

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <MedicationCard
                key={item.id}
                name={item.name}
                activeIngredient={item.activeIngredient}
                dosage={item.dosage}
                category={item.category}
                prescription={item.prescription}
                price={item.price}
                originalPrice={item.originalPrice}
                discountLabel={item.discountLabel}
                onAddToCart={() => handleAddToCart(item)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No medications found"
            description="Try adjusting your search term or clearing the category filter."
          />
        )}
      </div>
    </Section>
  )
}

export const MedicationCatalog: Story = {
  render: () => <CatalogDemo />,
}

export const PrescriptionBadges: Story = {
  render: () => (
    <Section title="Prescription Badges" surface="default">
      <div className="flex flex-wrap gap-3">
        <PrescriptionBadge type="none" />
        <PrescriptionBadge type="simple" />
        <PrescriptionBadge type="controlled" />
        <PrescriptionBadge type="continuous" />
      </div>
    </Section>
  ),
}

function PosologyDemo() {
  const [items, setItems] = useState([
    { period: 'Manhã' as const, time: '08:00', dose: '1 tablet after breakfast', taken: true },
    { period: 'Tarde' as const, time: '14:00', dose: '1 tablet', taken: false },
    { period: 'Noite' as const, time: '20:00', dose: '1 tablet after dinner', taken: false },
    { period: 'Ao deitar' as const, time: '22:30', dose: '1 tablet with water', taken: false },
  ])

  function handleToggle(index: number) {
    setItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, taken: !item.taken } : item)),
    )
  }

  return (
    <Section title="Dosage Schedule & Clinical Alerts" surface="muted">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DosageSchedule
          medicationName="Amoxicillin 500mg"
          items={items}
          onToggleTaken={handleToggle}
        />
        <div className="flex flex-col gap-4">
          <PharmacyAlert
            type="allergy"
            title="Allergy warning"
            description="Contains penicillin derivatives. Inform your doctor if you have a history of allergies."
          />
          <PharmacyAlert
            type="refrigerated"
            title="Refrigerated storage"
            description="Store between 2°C and 8°C. Do not freeze after reconstitution."
          />
          <PharmacyAlert
            type="prescription"
            title="Prescription required"
            description="Present the original medical prescription upon delivery or pickup."
          />
          <PharmacyAlert
            type="pharmacist"
            title="Pharmacist guidance"
            description="Talk to our pharmacist if you experience gastric discomfort."
          />
        </div>
      </div>
    </Section>
  )
}

export const DosageAndAlerts: Story = {
  render: () => <PosologyDemo />,
}

function CheckoutDemo() {
  const [method, setMethod] = useState<FulfillmentMethod>('delivery')
  const [cart, setCart] = useState([
    { id: '1', name: 'Dipyrone 500mg', quantity: 2, price: '$6.90' },
    { id: '2', name: 'Vitamin D3 2000IU', quantity: 1, price: '$12.90' },
  ])

  return (
    <Section title="Order Checkout" surface="muted">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <PickupVsDeliverySelector
            value={method}
            onChange={setMethod}
            pickupInfo={{
              storeName: 'Downtown Branch',
              address: '1420 Main Ave - Suite 200',
              readyIn: 'Ready in 1h',
            }}
            deliveryInfo={{
              eta: 'Today by 7:00 PM',
              fee: 'Free',
            }}
          />
        </div>
        <div className="lg:col-span-5">
          <OrderSummaryCard
            items={cart}
            onQuantityChange={(id, qty) =>
              setCart((prev) =>
                prev.map((item) => (item.id === id ? { ...item, quantity: qty } : item)),
              )
            }
            subtotal="$26.70"
            discount="- $5.00"
            shipping={method === 'pickup' ? 'Free' : '$3.90'}
            total={method === 'pickup' ? '$21.70' : '$25.60'}
            onApplyCoupon={() => {}}
            onCheckout={() => {}}
          />
        </div>
      </div>
    </Section>
  )
}

export const PharmacyCheckout: Story = {
  render: () => <CheckoutDemo />,
}
