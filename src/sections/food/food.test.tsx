import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CartProvider, useCart } from '../../providers'
import { expectNoA11yViolations } from '../../tests/a11y'
import { AcaiBuilder } from './acai-builder'
import { ComboModifierCard, type ComboOptionGroup } from './combo-modifier-card'
import { MenuItemCard } from './menu-item-card'
import { PizzaBuilder } from './pizza-builder'
import { TableReservationCard } from './table-reservation-card'

function CartSummaryProbe() {
  const cart = useCart()
  return (
    <output data-testid="cart-probe">
      {cart ? `${cart.totalCount}:${cart.subtotal.toFixed(2)}` : 'no-cart'}
    </output>
  )
}

const comboGroups: ComboOptionGroup[] = [
  {
    id: 'side',
    title: 'Acompanhamento',
    required: true,
    selectionType: 'single',
    options: [
      { id: 'fries', label: 'Batata rústica' },
      { id: 'onion', label: 'Anéis de cebola', priceDelta: 5 },
    ],
  },
  {
    id: 'extras',
    title: 'Adicionais',
    required: false,
    selectionType: 'multiple',
    maxSelections: 2,
    options: [
      { id: 'bacon', label: 'Bacon crocante', priceDelta: 6 },
      { id: 'cheddar', label: 'Cheddar cremoso', priceDelta: 4 },
      { id: 'egg', label: 'Ovo caipira', priceDelta: 3 },
    ],
  },
]

const pizzaSizes = [
  { id: 'medium', label: 'Média', slices: 6, basePrice: 48 },
  { id: 'large', label: 'Grande', slices: 8, basePrice: 62 },
]

const pizzaCrusts = [
  { id: 'traditional', label: 'Massa tradicional', priceDelta: 0 },
  { id: 'catupiry', label: 'Borda de Catupiry', priceDelta: 10 },
]

const pizzaFlavors = [
  { id: 'margherita', name: 'Margherita', description: 'Molho, mussarela e manjericão', priceDelta: 0 },
  { id: 'calabresa', name: 'Calabresa', description: 'Calabresa fatiada e cebola', priceDelta: 4 },
  { id: 'parma', name: 'Parma com Rúcula', description: 'Presunto de Parma e rúcula', priceDelta: 12 },
]

const acaiSizes = [
  { id: '300ml', label: 'Copo P', volume: '300ml', basePrice: 18, includedToppingsCount: 3 },
  { id: '500ml', label: 'Copo M', volume: '500ml', basePrice: 24, includedToppingsCount: 3 },
]

const acaiToppings = [
  { id: 'granola', label: 'Granola', price: 0, included: true },
  { id: 'banana', label: 'Banana', price: 0, included: true },
  { id: 'leite-po', label: 'Leite em pó', price: 0, included: true },
  { id: 'nutella', label: 'Creme de avelã', price: 6 },
  { id: 'morango', label: 'Morango fresco', price: 5 },
]

describe('Componentes de Food & Gastronomy', () => {
  it('renderiza MenuItemCard, sincroniza com CartProvider e passa na auditoria de acessibilidade', async () => {
    const user = userEvent.setup()
    const onAddToCart = vi.fn()

    const { container } = render(
      <CartProvider>
        <MenuItemCard
          id="smash-duplo"
          name="Smash Burger Duplo"
          description="Dois blends artesanais, queijo prato e molho da casa."
          unitPrice={34.9}
          originalPrice="R$ 42,00"
          prepTime="18 min"
          tags={['Artesanal', 'Mais pedido']}
          badge="Destaque"
          onAddToCart={onAddToCart}
        />
        <CartSummaryProbe />
      </CartProvider>,
    )

    expect(screen.getByText('Smash Burger Duplo')).toBeInTheDocument()
    expect(screen.getByText('Destaque')).toBeInTheDocument()
    expect(screen.getByText('18 min')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /adicionar/i }))

    expect(onAddToCart).toHaveBeenCalledWith({
      id: 'smash-duplo',
      name: 'Smash Burger Duplo',
      unitPrice: 34.9,
    })
    expect(screen.getByTestId('cart-probe')).toHaveTextContent('1:34.90')

    await expectNoA11yViolations(container)
  })

  it('calcula total dinâmico no ComboModifierCard e sincroniza quantidade com CartProvider', async () => {
    const user = userEvent.setup()
    const onAddToCart = vi.fn()

    const { container } = render(
      <CartProvider>
        <ComboModifierCard
          id="combo-classic"
          name="Combo Clássico"
          description="Hambúrguer artesanal com acompanhamento e bebida."
          basePrice={38}
          groups={comboGroups}
          onAddToCart={onAddToCart}
        />
        <CartSummaryProbe />
      </CartProvider>,
    )

    await user.click(screen.getByLabelText(/anéis de cebola/i))
    await user.click(screen.getByLabelText(/bacon crocante/i))
    await user.click(screen.getByRole('button', { name: 'Aumentar quantidade' }))
    await user.type(screen.getByLabelText(/observações do pedido/i), 'Sem picles')

    expect(screen.getByRole('button', { name: /adicionar/i })).toHaveTextContent('R$ 98,00')

    await user.click(screen.getByRole('button', { name: /adicionar/i }))

    expect(onAddToCart).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('cart-probe')).toHaveTextContent('2:98.00')

    await expectNoA11yViolations(container)
  })

  it('permite preencher e confirmar reserva no TableReservationCard', async () => {
    const user = userEvent.setup()
    const onReserve = vi.fn()

    const { container } = render(
      <TableReservationCard
        restaurantName="Osteria Ametista"
        defaultDate="2026-12-22"
        onReserve={onReserve}
      />,
    )

    await user.click(screen.getByRole('button', { name: '20:00' }))
    await user.click(screen.getByLabelText('Varanda'))
    await user.click(screen.getByRole('button', { name: 'Confirmar reserva' }))

    expect(onReserve).toHaveBeenCalledWith(
      expect.objectContaining({
        date: '2026-12-22',
        time: '20:00',
        guests: 2,
        seatingArea: 'Varanda',
      }),
    )
    expect(screen.getByText('Reserva confirmada')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('suporta meio a meio até 2 sabores no PizzaBuilder e sincroniza com CartProvider', async () => {
    const user = userEvent.setup()

    const { container } = render(
      <CartProvider>
        <PizzaBuilder sizes={pizzaSizes} crusts={pizzaCrusts} flavors={pizzaFlavors} />
        <CartSummaryProbe />
      </CartProvider>,
    )

    await user.click(screen.getByLabelText(/grande \(8 fatias\)/i))
    await user.click(screen.getByLabelText(/parma com rúcula/i))
    await user.click(screen.getByLabelText(/borda de catupiry/i))

    expect(screen.getByLabelText(/calabresa/i)).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /adicionar pizza/i }))

    expect(screen.getByTestId('cart-probe')).toHaveTextContent('1:84.00')

    await expectNoA11yViolations(container)
  })

  it('permite montar açaí com base e adicionais no limite máximo no AcaiBuilder', async () => {
    const user = userEvent.setup()

    const { container } = render(
      <CartProvider>
        <AcaiBuilder sizes={acaiSizes} toppings={acaiToppings} maxToppings={3} />
        <CartSummaryProbe />
      </CartProvider>,
    )

    await user.click(screen.getByLabelText(/copo m \(500ml\)/i))
    await user.click(screen.getByLabelText('Cupuaçu'))
    await user.click(screen.getByLabelText('Granola'))
    await user.click(screen.getByLabelText('Creme de avelã'))
    await user.click(screen.getByLabelText('Morango fresco'))

    expect(screen.getByLabelText('Banana')).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /adicionar açaí/i }))

    expect(screen.getByTestId('cart-probe')).toHaveTextContent('1:35.00')

    await expectNoA11yViolations(container)
  })
})
