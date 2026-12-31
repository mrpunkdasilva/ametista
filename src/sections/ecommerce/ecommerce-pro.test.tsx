import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CartProvider } from '../../providers'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  B2BCorporatePortal,
  MarketplaceAndSubscriptions,
  NicheConfiguratorsPanel,
} from './b2b-and-marketplace'
import { CheckoutFlow, OrderHistoryPanel, ProductReviewsAndQA } from './checkout-and-orders'
import { ProductDetailPanel } from './product-detail-panel'
import {
  ProductCard,
  StorefrontHeader,
  StorefrontShowcase,
  type StorefrontProduct,
} from './storefront-showcase'

const productsFixture: StorefrontProduct[] = [
  {
    id: 'p-anc',
    title: 'Fone Studio ANC',
    category: 'Áudio',
    imageUrl: 'https://placehold.co/400x300?text=ANC',
    hoverImageUrl: 'https://placehold.co/400x300?text=ANC+Side',
    imageAlt: 'Fone Studio ANC',
    pixPrice: 800,
    installmentPrice: 900,
    badges: ['Mais vendido'],
    freeShipping: true,
    rating: 5,
    reviewCount: 120,
    swatches: [
      { id: 'black', label: 'Preto', colorHex: '#111827' },
      { id: 'purple', label: 'Roxo', colorHex: '#6d28d9' },
    ],
  },
]

describe('E-commerce Pro Sections', () => {
  it('renders StorefrontHeader and StorefrontShowcase, toggles wishlist and syncs CartProvider', async () => {
    const user = userEvent.setup()
    const onRemoveFilter = vi.fn()

    const { container } = render(
      <CartProvider>
        <StorefrontHeader
          brandName="Ametista Store"
          departments={[{ id: 'audio', label: 'Áudio', subcategories: ['Fones', 'Caixas'] }]}
          searchSuggestions={[
            { id: 'p-anc', label: 'Fone Studio ANC', kind: 'product', price: 'R$ 800,00' },
          ]}
        />
        <StorefrontShowcase
          products={productsFixture}
          activeFilters={[{ id: 'audio', label: 'Áudio' }]}
          onRemoveFilter={onRemoveFilter}
        />
      </CartProvider>,
    )

    const wishlistBtn = screen.getByRole('button', { name: 'Favoritar Fone Studio ANC' })
    expect(wishlistBtn).toHaveAttribute('aria-pressed', 'false')
    await user.click(wishlistBtn)
    expect(
      screen.getByRole('button', { name: 'Remover Fone Studio ANC dos favoritos' }),
    ).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Adicionar à sacola' }))
    await user.click(screen.getByRole('button', { name: /Abrir sacola/i }))
    expect(screen.getByText('1 item')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remover filtro Áudio' }))
    expect(onRemoveFilter).toHaveBeenCalledWith('audio')

    await expectNoA11yViolations(container)
  })

  it('renders ProductCard layout="list" with 3 distinct areas and no badges overlaid on the image', () => {
    render(
      <CartProvider>
        <ProductCard
          layout="list"
          product={productsFixture[0]}
          onQuickView={vi.fn()}
          onCompare={vi.fn()}
        />
      </CartProvider>,
    )

    const media = screen.getByTestId('product-card-media')
    const meta = screen.getByTestId('product-card-meta')
    const actions = screen.getByTestId('product-card-actions')

    expect(media).not.toHaveTextContent('Mais vendido')
    expect(media.querySelector('button')).toBeNull()
    expect(meta).toHaveTextContent('Mais vendido')
    expect(actions).toHaveTextContent('Adicionar à sacola')
    expect(actions.querySelector('button[aria-label*="Favoritar"]')).not.toBeNull()
  })

  it('handles ProductDetailPanel variants, out-of-stock notify-me, CEP shipping, and bundle discount', async () => {
    const user = userEvent.setup()
    const onNotifyRequest = vi.fn()

    const { container } = render(
      <CartProvider>
        <ProductDetailPanel
          product={{
            id: 'p-1',
            title: 'Cafeteira Espresso Pro',
            sku: 'CAF-2026',
            description: 'Cafeteira com controle térmico PID.',
            pixPrice: 1000,
            installmentPrice: 1100,
            stockCount: 3,
            images: [
              {
                id: 'caf-1',
                src: 'https://placehold.co/600x450?text=Cafeteira',
                alt: 'Cafeteira Pro',
              },
            ],
            colors: [
              { id: 'inox', label: 'Inox' },
              { id: 'matte', label: 'Preto Fosco', outOfStock: true },
            ],
            voltages: [
              { id: '110v', label: '110V' },
              { id: '220v', label: '220V' },
            ],
            specs: [{ label: 'Pressão', value: '15 Bar' }],
            bundleAddons: [
              { id: 'moedor', title: 'Moedor Elétrico', price: 200 },
              { id: 'jarra', title: 'Jarra Inox', price: 100 },
            ],
          }}
          onNotifyRequest={onNotifyRequest}
        />
      </CartProvider>,
    )

    // Bundle starts with 1 addon (2 items = 10% off of 1200 => 1080)
    expect(screen.getByText(/Economia de/i)).toBeInTheDocument()

    // Select out-of-stock color
    await user.click(screen.getByRole('button', { name: /Preto Fosco/i }))
    const notifyInput = screen.getByLabelText('E-mail ou WhatsApp')
    await user.type(notifyInput, 'cliente@teste.com')
    await user.click(screen.getByRole('button', { name: 'Avise-me' }))
    expect(onNotifyRequest).toHaveBeenCalledWith(
      'cliente@teste.com',
      expect.stringContaining('matte'),
    )

    // Calculate CEP shipping
    const cepInput = screen.getByLabelText('CEP de entrega')
    await user.type(cepInput, '01310200')
    await user.click(screen.getByRole('button', { name: 'Calcular' }))
    expect(screen.getByText(/Retirar na loja em 2h/i)).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('navigates 4-step CheckoutFlow, OrderHistoryPanel, and ProductReviewsAndQA', async () => {
    const user = userEvent.setup()
    const onConfirmOrder = vi.fn()

    const { container } = render(
      <>
        <CheckoutFlow
          items={[{ id: '1', title: 'Fone Studio ANC', quantity: 1, unitPrice: 800 }]}
          onConfirmOrder={onConfirmOrder}
        />
        <OrderHistoryPanel
          orders={[
            {
              id: '#1001',
              date: '10/12/2026',
              total: 800,
              trackingCode: 'BR123456',
              itemsSummary: '1x Fone Studio ANC',
              timeline: [
                { id: 't1', title: 'Pagamento aprovado', status: 'completed' },
                { id: 't2', title: 'Entregue', status: 'current' },
              ],
            },
          ]}
        />
        <ProductReviewsAndQA
          averageRating={4.8}
          totalReviews={42}
          distribution={[{ stars: 5, percentage: 90 }]}
          reviews={[
            {
              id: 'r1',
              author: 'Carla',
              rating: 5,
              date: '11/12/2026',
              comment: 'Excelente qualidade!',
              verifiedPurchase: true,
              hasPhoto: true,
              helpfulCount: 5,
            },
          ]}
          questions={[
            { id: 'q1', question: 'Tem garantia?', answer: 'Sim, 12 meses.', askedAt: 'Ontem' },
          ]}
        />
      </>,
    )

    await user.click(screen.getByRole('button', { name: 'Continuar para entrega' }))
    await user.click(screen.getByRole('button', { name: 'Ir para pagamento' }))
    await user.click(screen.getByRole('button', { name: 'Finalizar pedido' }))
    expect(onConfirmOrder).toHaveBeenCalledTimes(1)
    expect(screen.getByText(/Pedido #AM-90421 confirmado!/i)).toBeInTheDocument()

    // Helpful vote toggle
    const helpfulBtn = screen.getByRole('button', { name: /Útil \(5\)/i })
    await user.click(helpfulBtn)
    expect(screen.getByRole('button', { name: /Útil \(6\)/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await expectNoA11yViolations(container)
  })

  it('renders B2BCorporatePortal, MarketplaceAndSubscriptions, and NicheConfiguratorsPanel accessibly', async () => {
    const user = userEvent.setup()

    const { container } = render(
      <>
        <B2BCorporatePortal
          companyName="Opala Corp"
          buyerName="João"
          buyerRole="Comprador"
          spendingLimit={3000}
          currentCartTotal={4200}
        />
        <MarketplaceAndSubscriptions
          offers={[
            {
              sellerId: 's1',
              sellerName: 'Loja Oficial',
              rating: 5,
              priceBrl: 500,
              shippingBrl: 0,
              eta: 'Amanhã',
            },
          ]}
          splitCartGroups={[
            {
              sellerId: 's1',
              sellerName: 'Loja Oficial',
              shippingLabel: 'Frete Grátis',
              items: [{ id: '1', title: 'Mouse Pro', quantity: 1, priceBrl: 500 }],
            },
          ]}
        />
        <NicheConfiguratorsPanel />
      </>,
    )

    await user.click(screen.getByRole('button', { name: 'Solicitar aprovação' }))
    expect(screen.getByRole('button', { name: 'Aprovação solicitada' })).toBeDisabled()

    await user.click(screen.getByRole('tab', { name: /Casa & Construção/i }))
    expect(screen.getByText(/margem de perda/i)).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
