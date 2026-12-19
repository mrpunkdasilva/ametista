import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '../../components/button/button'
import { CartProvider, useCart } from '../../providers'
import { expectNoA11yViolations } from '../../tests/a11y'
import { FacetedFilterSidebar, type FacetFilterGroup } from './faceted-filter-sidebar'
import { ProductComparator, type ComparedProduct } from './product-comparator'
import { ProductQuickViewModal, type QuickViewProduct } from './product-quick-view-modal'

const sampleFilterGroups: FacetFilterGroup[] = [
  {
    id: 'category',
    label: 'Categoria',
    options: [
      { value: 'headphones', label: 'Fones de ouvido', count: 14 },
      { value: 'keyboards', label: 'Teclados', count: 8 },
    ],
  },
  {
    id: 'brand',
    label: 'Marca',
    options: [
      { value: 'opala', label: 'Opala Audio', count: 10 },
      { value: 'ametista', label: 'Ametista Tech', count: 12 },
    ],
  },
]

const sampleProducts: ComparedProduct[] = [
  {
    id: 'p1',
    title: 'Fone Studio Pro',
    price: 'R$ 899,00',
    rating: 4.8,
    reviewCount: 124,
    badge: 'Mais vendido',
    features: {
      Conectividade: 'Bluetooth 5.3',
      'Cancelamento de ruído': true,
      Bateria: '40 horas',
    },
  },
  {
    id: 'p2',
    title: 'Fone Essential',
    price: 'R$ 499,00',
    rating: 4.2,
    reviewCount: 58,
    features: {
      Conectividade: 'Bluetooth 5.3',
      'Cancelamento de ruído': false,
      Bateria: '24 horas',
    },
  },
]

const sampleQuickViewProduct: QuickViewProduct = {
  id: 'qv-1',
  title: 'Teclado Mecânico Compacto',
  price: 'R$ 549,90',
  unitPrice: 549.9,
  originalPrice: 'R$ 649,90',
  badge: 'Lançamento',
  description: 'Teclado mecânico sem fio com switches táteis silenciosos e estrutura em alumínio.',
  images: [
    { src: 'https://placehold.co/600x600?text=Teclado+1', alt: 'Teclado Mecânico vista frontal' },
    { src: 'https://placehold.co/600x600?text=Teclado+2', alt: 'Teclado Mecânico vista lateral' },
  ],
  variants: [
    { id: 'pt-br', label: 'ABNT2' },
    { id: 'ansi', label: 'ANSI' },
  ],
}

function CartSummaryProbe() {
  const cart = useCart()
  return (
    <div data-testid="cart-summary">
      {cart ? `${cart.totalCount}:${cart.subtotal.toFixed(2)}` : 'no-cart'}
    </div>
  )
}

describe('Seção de E-commerce', () => {
  it('alterna filtros, remove chips ativos e limpa todos os filtros no FacetedFilterSidebar', async () => {
    const user = userEvent.setup()
    const onFiltersChange = vi.fn()

    const { container } = render(
      <FacetedFilterSidebar
        groups={sampleFilterGroups}
        defaultSelectedFilters={{ category: ['headphones'] }}
        onFiltersChange={onFiltersChange}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Remover filtro Categoria: Fones de ouvido' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: /Opala Audio/i }))
    expect(onFiltersChange).toHaveBeenLastCalledWith({
      category: ['headphones'],
      brand: ['opala'],
    })

    await user.click(
      screen.getByRole('button', { name: 'Remover filtro Categoria: Fones de ouvido' }),
    )
    expect(onFiltersChange).toHaveBeenLastCalledWith({
      brand: ['opala'],
    })

    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(onFiltersChange).toHaveBeenLastCalledWith({})

    await expectNoA11yViolations(container)
  })

  it('destaca diferenças e remove produto no ProductComparator', async () => {
    const user = userEvent.setup()
    const onAddToCart = vi.fn()

    function ComparatorWrapper() {
      const [products, setProducts] = useState(sampleProducts)
      return (
        <ProductComparator
          products={products}
          onRemoveProduct={(id) => setProducts((prev) => prev.filter((item) => item.id !== id))}
          onAddToCart={onAddToCart}
        />
      )
    }

    const { container } = render(<ComparatorWrapper />)

    const toggle = screen.getByRole('switch', { name: 'Destacar diferenças' })
    expect(toggle).not.toBeChecked()

    await user.click(toggle)
    expect(toggle).toBeChecked()

    const batteryRow = screen.getByRole('row', { name: /Bateria/i })
    expect(batteryRow).toHaveAttribute('data-different', 'true')

    const connectivityRow = screen.getByRole('row', { name: /Conectividade/i })
    expect(connectivityRow).not.toHaveAttribute('data-different')

    const onlyDiffToggle = screen.getByRole('switch', { name: 'Somente diferenças' })
    await user.click(onlyDiffToggle)
    expect(onlyDiffToggle).toBeChecked()
    expect(screen.queryByRole('row', { name: /Conectividade/i })).not.toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Bateria/i })).toBeInTheDocument()

    await user.click(onlyDiffToggle)
    expect(screen.getByRole('row', { name: /Conectividade/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remover Fone Essential' }))
    expect(screen.queryByRole('heading', { name: 'Fone Essential' })).not.toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('abre o ProductQuickViewModal, seleciona variante e quantidade e sincroniza com CartProvider', async () => {
    const user = userEvent.setup()
    const onAddToCart = vi.fn()

    const { container } = render(
      <CartProvider>
        <CartSummaryProbe />
        <ProductQuickViewModal
          product={sampleQuickViewProduct}
          trigger={<Button>Visualização rápida</Button>}
          onAddToCart={onAddToCart}
        />
      </CartProvider>,
    )

    expect(screen.getByTestId('cart-summary')).toHaveTextContent('0:0.00')

    await user.click(screen.getByRole('button', { name: 'Visualização rápida' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'ANSI' }))
    await user.click(screen.getByRole('button', { name: 'Aumentar quantidade' }))
    await user.click(screen.getByRole('button', { name: 'Adicionar à sacola' }))

    expect(onAddToCart).toHaveBeenCalledWith({
      product: sampleQuickViewProduct,
      variantId: 'ansi',
      quantity: 2,
    })
    expect(screen.getByTestId('cart-summary')).toHaveTextContent('2:1099.80')

    await expectNoA11yViolations(container)
  })
})
