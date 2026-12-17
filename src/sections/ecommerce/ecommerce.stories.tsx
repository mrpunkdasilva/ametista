import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../components/button/button'
import { CartProvider } from '../../providers'
import { FacetedFilterSidebar, type FacetFilterGroup } from './faceted-filter-sidebar'
import { ProductComparator, type ComparedProduct } from './product-comparator'
import { ProductQuickViewModal, type QuickViewProduct } from './product-quick-view-modal'

const meta: Meta = {
  title: 'Solutions/Ecommerce/StorefrontKit',
  tags: ['autodocs'],
}

export default meta

type Story = StoryObj

const filterGroups: FacetFilterGroup[] = [
  {
    id: 'category',
    label: 'Category',
    options: [
      { value: 'audio', label: 'Audio & Headphones', count: 24 },
      { value: 'keyboards', label: 'Mechanical Keyboards', count: 15 },
      { value: 'monitors', label: 'Studio Monitors', count: 9 },
    ],
  },
  {
    id: 'brand',
    label: 'Brand',
    options: [
      { value: 'opala', label: 'Opala Audio', count: 18 },
      { value: 'ametista', label: 'Ametista Tech', count: 16 },
      { value: 'nordic', label: 'Nordic Sound', count: 14 },
    ],
  },
  {
    id: 'availability',
    label: 'Availability',
    options: [
      { value: 'in-stock', label: 'In stock', count: 42 },
      { value: 'express', label: 'Express delivery', count: 19 },
    ],
  },
]

const comparedProducts: ComparedProduct[] = [
  {
    id: 'studio-pro',
    title: 'Amethyst Studio Pro',
    price: '$299.00',
    rating: 4.9,
    reviewCount: 214,
    badge: 'Best seller',
    imageUrl: 'https://placehold.co/400x260/ede9fe/4c1d95?text=Studio+Pro',
    imageAlt: 'Amethyst Studio Pro wireless headphones',
    features: {
      Connectivity: 'Bluetooth 5.3 + USB-C',
      'Active Noise Cancellation': true,
      'Battery Life': '45 hours',
      'Multipoint Pairing': true,
      Weight: '245 g',
    },
  },
  {
    id: 'air-lite',
    title: 'Amethyst Air Lite',
    price: '$179.00',
    rating: 4.5,
    reviewCount: 98,
    imageUrl: 'https://placehold.co/400x260/f3f4f6/1f2937?text=Air+Lite',
    imageAlt: 'Amethyst Air Lite headphones',
    features: {
      Connectivity: 'Bluetooth 5.3',
      'Active Noise Cancellation': false,
      'Battery Life': '30 hours',
      'Multipoint Pairing': true,
      Weight: '210 g',
    },
  },
  {
    id: 'reference-x',
    title: 'Opala Reference X',
    price: '$399.00',
    originalPrice: '$449.00',
    rating: 4.8,
    reviewCount: 76,
    badge: 'Pro Choice',
    recommended: true,
    imageUrl: 'https://placehold.co/400x260/ede9fe/4c1d95?text=Reference+X',
    imageAlt: 'Opala Reference X studio headphones',
    features: {
      Connectivity: 'Bluetooth 5.3 + Balanced 4.4mm',
      'Active Noise Cancellation': true,
      'Battery Life': '60 hours',
      'Multipoint Pairing': true,
      Weight: '280 g',
    },
  },
]

const quickViewProduct: QuickViewProduct = {
  id: 'tactile-65',
  title: 'Ametista Tactile 65% Keyboard',
  price: '$189.00',
  unitPrice: 189,
  originalPrice: '$229.00',
  badge: 'New Arrival',
  description:
    'CNC-machined aluminum wireless mechanical keyboard with hot-swappable tactile switches, PBT keycaps, and multi-device Bluetooth pairing.',
  images: [
    {
      src: 'https://placehold.co/600x600/ede9fe/4c1d95?text=Keyboard+Front',
      alt: 'Ametista Tactile 65% Keyboard front view',
    },
    {
      src: 'https://placehold.co/600x600/f3f4f6/1f2937?text=Keyboard+Side',
      alt: 'Ametista Tactile 65% Keyboard side profile',
    },
  ],
  variants: [
    { id: 'slate', label: 'Slate Gray' },
    { id: 'amethyst', label: 'Amethyst Purple' },
    { id: 'chalk', label: 'Chalk White', disabled: true },
  ],
}

export const FacetedFilters: Story = {
  render: () => (
    <div className="max-w-xs">
      <FacetedFilterSidebar
        title="Filters"
        clearLabel="Clear filters"
        groups={filterGroups}
        defaultSelectedFilters={{ category: ['audio'], availability: ['in-stock'] }}
      />
    </div>
  ),
}

export const ProductComparison: Story = {
  render: function ProductComparisonStory() {
    const [products, setProducts] = useState(comparedProducts)
    return (
      <ProductComparator
        title="Compare products"
        addToCartLabel="Add to bag"
        products={products}
        onRemoveProduct={(id) => setProducts((prev) => prev.filter((item) => item.id !== id))}
        onAddToCart={() => {}}
      />
    )
  },
}

export const QuickViewModal: Story = {
  render: () => (
    <CartProvider>
      <ProductQuickViewModal
        product={quickViewProduct}
        addToCartLabel="Add to bag"
        trigger={<Button>Open Quick View</Button>}
      />
    </CartProvider>
  ),
}
