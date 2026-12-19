import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Box, Stack } from '../../primitives'
import { CartProvider } from '../../providers'
import {
  B2BCorporatePortal,
  MarketplaceAndSubscriptions,
  NicheConfiguratorsPanel,
} from './b2b-and-marketplace'
import { CheckoutFlow, OrderHistoryPanel, ProductReviewsAndQA } from './checkout-and-orders'
import { ProductDetailPanel } from './product-detail-panel'
import { StorefrontHeader, StorefrontShowcase, type StorefrontProduct } from './storefront-showcase'

const meta: Meta = {
  title: 'Solutions/Ecommerce/ProSuite',
  tags: ['autodocs'],
}

export default meta

type Story = StoryObj

const sampleProducts: StorefrontProduct[] = [
  {
    id: 'studio-anc',
    title: 'Amethyst Studio ANC Headphones',
    category: 'Audio & Headphones',
    imageUrl: 'https://placehold.co/480x360/ede9fe/4c1d95?text=Studio+ANC',
    hoverImageUrl: 'https://placehold.co/480x360/ddd6fe/4c1d95?text=Studio+Side',
    imageAlt: 'Amethyst Studio ANC wireless headphones',
    pixPrice: 899,
    installmentPrice: 999,
    originalPrice: 1199,
    badges: ['Best Seller', '25% OFF'],
    freeShipping: true,
    rating: 4.9,
    reviewCount: 218,
    swatches: [
      { id: 'amethyst', label: 'Amethyst', colorHex: '#6d28d9' },
      { id: 'obsidian', label: 'Obsidian', colorHex: '#111827' },
    ],
  },
  {
    id: 'tactile-pro',
    title: 'Opala Tactile 75% Mechanical Keyboard',
    category: 'Keyboards',
    imageUrl: 'https://placehold.co/480x360/f3f4f6/1f2937?text=Tactile+75',
    hoverImageUrl: 'https://placehold.co/480x360/e5e7eb/1f2937?text=Keycaps+Zoom',
    imageAlt: 'Opala Tactile 75% wireless mechanical keyboard',
    pixPrice: 549,
    installmentPrice: 599,
    badges: ['New Arrival'],
    freeShipping: true,
    rating: 4.7,
    reviewCount: 94,
    swatches: [
      { id: 'slate', label: 'Slate', colorHex: '#475569' },
      { id: 'chalk', label: 'Chalk', colorHex: '#e2e8f0' },
    ],
  },
  {
    id: 'usb-dac',
    title: 'Reference USB-C DAC & Amp',
    category: 'Audio & Headphones',
    imageUrl: 'https://placehold.co/480x360/ede9fe/4c1d95?text=USB+DAC',
    imageAlt: 'Reference USB-C DAC amplifier',
    pixPrice: 329,
    installmentPrice: 359,
    rating: 4.8,
    reviewCount: 62,
  },
]

export const StorefrontHeaderAndCatalog: Story = {
  render: function StorefrontStory() {
    const [chips, setChips] = useState([
      { id: 'audio', label: 'Audio & Headphones' },
      { id: 'free-shipping', label: 'Free Shipping' },
    ])

    return (
      <CartProvider>
        <Stack space={6}>
          <StorefrontHeader
            brandName="Ametista Store"
            announcement="Free shipping over R$ 199 • 10% OFF with Pix"
            departments={[
              {
                id: 'audio',
                label: 'Audio',
                subcategories: ['Headphones', 'Studio Monitors', 'DACs'],
              },
              {
                id: 'peripherals',
                label: 'Peripherals',
                subcategories: ['Keyboards', 'Mice', 'Desk Mats'],
              },
              { id: 'b2b', label: 'Corporate B2B' },
            ]}
            searchSuggestions={[
              {
                id: 'studio-anc',
                label: 'Amethyst Studio ANC',
                kind: 'product',
                price: 'R$ 899,00',
              },
              { id: 'audio', label: 'Audio & Headphones', kind: 'category' },
              { id: 'mech-kb', label: 'mechanical keyboard', kind: 'recent' },
            ]}
          />

          <StorefrontShowcase
            title="Featured Catalog"
            products={sampleProducts}
            activeFilters={chips}
            onRemoveFilter={(id) => setChips((prev) => prev.filter((c) => c.id !== id))}
            onClearFilters={() => setChips([])}
          />
        </Stack>
      </CartProvider>
    )
  },
}

export const ProductDetailAndBundle: Story = {
  render: () => (
    <CartProvider>
      <ProductDetailPanel
        product={{
          id: 'studio-anc',
          title: 'Amethyst Studio ANC Wireless Headphones',
          sku: 'AM-ANC-2026',
          brand: 'Ametista Audio',
          description:
            'Studio-grade active noise cancelling headphones with 45-hour battery life, multipoint Bluetooth 5.3, and lossless USB-C audio.',
          pixPrice: 899,
          installmentPrice: 999,
          stockCount: 3,
          rating: 4.9,
          reviewCount: 218,
          images: [
            {
              id: 'front',
              src: 'https://placehold.co/600x450/ede9fe/4c1d95?text=Front+View',
              alt: 'Front view of Amethyst Studio ANC',
            },
            {
              id: 'detail',
              src: 'https://placehold.co/600x450/ddd6fe/4c1d95?text=Ear+Cup+Detail',
              alt: 'Ear cup detail',
            },
          ],
          colors: [
            { id: 'amethyst', label: 'Amethyst' },
            { id: 'obsidian', label: 'Obsidian' },
            { id: 'silver', label: 'Silver', outOfStock: true },
          ],
          sizes: [
            { id: 'standard', label: 'Standard Fit' },
            { id: 'xl', label: 'XL Cushions' },
          ],
          voltages: [
            { id: 'bivolt', label: 'Bivolt USB-C' },
            { id: '110v', label: '110V Adapter' },
          ],
          kits: [
            { id: 'single', label: 'Single Unit' },
            { id: 'pro-kit', label: 'Pro Case Kit' },
          ],
          sizeGuideRows: [
            { size: 'Standard', chest: '18 cm', waist: '16 cm', length: '21 cm' },
            { size: 'XL', chest: '20 cm', waist: '18 cm', length: '23 cm' },
          ],
          specs: [
            { label: 'Driver Size', value: '40 mm Dynamic Neodymium' },
            { label: 'Connectivity', value: 'Bluetooth 5.3 + USB-C + 3.5mm' },
            { label: 'Battery Life', value: '45 hours (ANC On)' },
            { label: 'Weight', value: '245 g' },
          ],
          bundleAddons: [
            { id: 'hard-case', title: 'Hardshell Travel Case', price: 119 },
            { id: 'usb-dac', title: 'Reference USB-C DAC', price: 329 },
          ],
        }}
      />
    </CartProvider>
  ),
}

export const CheckoutOrdersAndReviews: Story = {
  render: () => (
    <Stack space={8}>
      <CheckoutFlow
        items={[
          { id: '1', title: 'Amethyst Studio ANC', quantity: 1, unitPrice: 899 },
          { id: '2', title: 'Hardshell Travel Case', quantity: 1, unitPrice: 119 },
        ]}
      />

      <OrderHistoryPanel
        orders={[
          {
            id: '#AM-88120',
            date: '12/12/2026',
            total: 899,
            trackingCode: 'BR992817263AM',
            itemsSummary: '1x Amethyst Studio ANC',
            timeline: [
              { id: '1', title: 'Payment approved', timestamp: '12/12 09:10', status: 'completed' },
              { id: '2', title: 'Invoice issued', timestamp: '12/12 10:05', status: 'completed' },
              { id: '3', title: 'In transit', timestamp: '13/12 14:20', status: 'current' },
              { id: '4', title: 'Delivered', status: 'upcoming' },
            ],
          },
        ]}
      />

      <ProductReviewsAndQA
        averageRating={4.9}
        totalReviews={218}
        distribution={[
          { stars: 5, percentage: 86 },
          { stars: 4, percentage: 10 },
          { stars: 3, percentage: 3 },
          { stars: 2, percentage: 1 },
          { stars: 1, percentage: 0 },
        ]}
        reviews={[
          {
            id: 'r1',
            author: 'Lucas M.',
            rating: 5,
            date: '10/12/2026',
            comment: 'Outstanding noise cancellation and super comfortable for long work sessions.',
            verifiedPurchase: true,
            hasPhoto: true,
            helpfulCount: 18,
          },
        ]}
        questions={[
          {
            id: 'q1',
            question: 'Does it support multipoint pairing with laptop and phone simultaneously?',
            answer: 'Yes, it connects to up to 2 Bluetooth devices at the same time.',
            askedAt: '2 days ago',
          },
        ]}
      />
    </Stack>
  ),
}

export const B2BMarketplaceAndNiches: Story = {
  render: () => (
    <Box className="w-full">
      <Stack space={8}>
        <B2BCorporatePortal
          companyName="Opala Enterprise Ltda."
          buyerName="Ana Costa"
          buyerRole="IT Procurement"
          spendingLimit={5000}
          currentCartTotal={6240}
        />

        <MarketplaceAndSubscriptions
          offers={[
            {
              sellerId: 'ametista-official',
              sellerName: 'Ametista Official',
              rating: 5,
              priceBrl: 899,
              shippingBrl: 0,
              eta: 'Arrives tomorrow',
            },
            {
              sellerId: 'tech-hub',
              sellerName: 'TechHub Distribuidora',
              rating: 4.6,
              priceBrl: 879,
              shippingBrl: 29,
              eta: '3 business days',
            },
          ]}
          splitCartGroups={[
            {
              sellerId: 'ametista-official',
              sellerName: 'Ametista Official',
              shippingLabel: 'Full Express • Free',
              items: [{ id: '1', title: 'Amethyst Studio ANC', quantity: 1, priceBrl: 899 }],
            },
            {
              sellerId: 'tech-hub',
              sellerName: 'TechHub Distribuidora',
              shippingLabel: 'Standard • R$ 29,00',
              items: [{ id: '2', title: 'USB-C Braided Cable', quantity: 2, priceBrl: 45 }],
            },
          ]}
        />

        <NicheConfiguratorsPanel />
      </Stack>
    </Box>
  ),
}
