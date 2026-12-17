import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CartProvider } from '../../providers'
import { expectNoA11yViolations } from '../../tests/a11y'
import { MenuItemModal } from './menu-item-modal'
import { OrderBagPanel } from './order-bag-panel'
import { StoreHeader } from './store-header'
import { KdsOrderCard, TableOrderPanel } from './table-order-panel'

describe('Food Web Menu Experience (Section 5)', () => {
  it('renderiza StoreHeader, alterna modalidades, abre diálogo de informações e passa no axe-core', async () => {
    const user = userEvent.setup()
    const onOrderModeChange = vi.fn()

    const { container } = render(
      <StoreHeader
        storeName="Pizzaria Vila Trieste"
        storeDescription="Forno a lenha e massa de fermentação natural."
        rating="4.9"
        ratingCount="(420+)"
        distance="1,4 km"
        deliveryTime="30-40 min"
        minOrder="Pedido mín. R$ 35,00"
        isOpen={false}
        nextOpenTime="às 18:00"
        address="Rua das Flores, 240 - Centro"
        onOrderModeChange={onOrderModeChange}
      />,
    )

    expect(screen.getByText('Pizzaria Vila Trieste')).toBeInTheDocument()
    expect(screen.getByText('Fechado • Abre às 18:00')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Agora' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Retirada' }))
    expect(onOrderModeChange).toHaveBeenCalledWith('pickup')

    await user.click(screen.getByRole('button', { name: 'Salão / Mesa' }))
    expect(onOrderModeChange).toHaveBeenCalledWith('table')
    expect(screen.getByLabelText('Número da mesa')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Informações da loja' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Horários de funcionamento')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('valida obrigatoriedades no MenuItemModal, suporta +2 Bacon e Pizza meio a meio', async () => {
    const user = userEvent.setup()
    const onAddToCart = vi.fn()

    const { container } = render(
      <CartProvider>
        <MenuItemModal
          id="burger-vip"
          name="Burger Artesanal"
          basePrice={32}
          defaultOpen
          allergens={['Glúten', 'Lactose']}
          onAddToCart={onAddToCart}
          complementGroups={[
            {
              id: 'ponto',
              title: 'Ponto da carne',
              min: 1,
              max: 1,
              options: [
                { id: 'ao-ponto', label: 'Ao ponto', priceDelta: 0 },
                { id: 'bem-passado', label: 'Bem passado', priceDelta: 0 },
              ],
            },
            {
              id: 'adicionais',
              title: 'Adicionais',
              min: 0,
              max: 3,
              allowItemQuantity: true,
              options: [{ id: 'bacon', label: 'Bacon', priceDelta: 5, maxQuantity: 3 }],
            },
          ]}
        />
      </CartProvider>,
    )

    const submitButton = screen.getByRole('button', { name: /Adicionar •/i })
    expect(submitButton).toBeDisabled()

    await user.click(screen.getAllByRole('button', { name: 'Selecionar' })[0])
    expect(submitButton).toBeEnabled()

    const addBacon = screen.getByRole('button', { name: 'Adicionar Bacon' })
    await user.click(addBacon)
    await user.click(addBacon)
    expect(screen.getByText('+2 Bacon')).toBeInTheDocument()
    expect(submitButton).toHaveTextContent(/42,00/)

    await user.click(submitButton)
    expect(onAddToCart).toHaveBeenCalledWith(
      expect.objectContaining({
        itemId: 'burger-vip',
        unitPrice: 42,
      }),
    )

    await expectNoA11yViolations(container)
  })

  it('suporta regras de Pizza Meio a Meio no MenuItemModal', async () => {
    const user = userEvent.setup()
    const onAddToCart = vi.fn()

    render(
      <CartProvider>
        <MenuItemModal
          id="pizza-especial"
          name="Pizza Especial"
          basePrice={50}
          defaultOpen
          onAddToCart={onAddToCart}
          pizzaConfig={{
            pricingRule: 'highest',
            allowHalfAndHalf: true,
            maxFlavors: 2,
            sizes: [{ id: 'grande', label: 'Grande', slices: 8, basePrice: 60 }],
            crusts: [{ id: 'tradicional', label: 'Tradicional', priceDelta: 0 }],
            flavors: [
              { id: 'mussarela', name: 'Mussarela', priceDelta: 0 },
              { id: 'parma', name: 'Parma', priceDelta: 12 },
            ],
          }}
        />
      </CartProvider>,
    )

    await user.click(screen.getByRole('switch', { name: 'Pizza meio a meio (2 sabores)' }))
    const submitButton = screen.getByRole('button', { name: /Adicionar •/i })
    // Needs 2 flavors in half-and-half mode
    expect(submitButton).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /Parma/i }))
    expect(submitButton).toBeEnabled()
    expect(submitButton).toHaveTextContent(/72,00/)

    await user.click(submitButton)
    expect(onAddToCart).toHaveBeenCalledWith(
      expect.objectContaining({
        unitPrice: 72,
        pizza: expect.objectContaining({
          isHalfAndHalf: true,
          flavorIds: ['mussarela', 'parma'],
        }),
      }),
    )
  })

  it('calcula pedido mínimo, cupom, frete, cashback e tracking no OrderBagPanel', async () => {
    const user = userEvent.setup()
    const onSubmitOrder = vi.fn()

    const { container } = render(
      <CartProvider
        defaultItems={[
          { id: 'smash', name: 'Smash Duplo', price: 35, quantity: 1 },
        ]}
      >
        <OrderBagPanel
          storeName="Burger House"
          orderMode="delivery"
          minOrderValue={40}
          upsellItems={[{ id: 'refri', name: 'Refrigerante Lata', price: 8 }]}
          neighborhoods={[{ id: 'centro', name: 'Centro', fee: 6, eta: '25 min' }]}
          availableCoupons={[{ code: 'PROMO10', value: 10, type: 'fixed' }]}
          cashbackBalance={5}
          loyalty={{ currentOrders: 7, targetOrders: 10, rewardLabel: 'Ganhe R$ 25,00' }}
          onSubmitOrder={onSubmitOrder}
        />
      </CartProvider>,
    )

    const checkoutBtn = screen.getAllByRole('button', { name: /Finalizar pedido/i })[0]
    expect(checkoutBtn).toBeDisabled()

    // Add upsell item to reach minimum order (35 + 8 = 43 >= 40)
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[0])
    expect(checkoutBtn).toBeEnabled()

    // Apply coupon
    await user.type(screen.getAllByLabelText('Cupom de desconto')[0], 'PROMO10')
    await user.click(screen.getAllByRole('button', { name: 'Aplicar' })[0])
    expect(screen.getAllByText('PROMO10 aplicado')[0]).toBeInTheDocument()

    // Apply cashback
    await user.click(screen.getAllByRole('switch', { name: /Usar cashback/i })[0])

    // Submit order and verify Timeline appears
    await user.click(checkoutBtn)
    expect(onSubmitOrder).toHaveBeenCalledTimes(1)
    expect(screen.getAllByText('Pedido em acompanhamento')[0]).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renderiza TableOrderPanel com divisão de conta e KdsOrderCard com avanço de status', async () => {
    const user = userEvent.setup()
    const onStatusChange = vi.fn()
    const onRequestBill = vi.fn()

    const { container } = render(
      <>
        <TableOrderPanel
          tableNumber="12"
          openedAt="19:30"
          guestsCount={2}
          defaultSplitCount={2}
          onRequestBill={onRequestBill}
          items={[
            {
              id: 't1',
              name: 'Pizza Grande',
              quantity: 1,
              unitPrice: 100,
              status: 'delivered',
            },
          ]}
        />
        <KdsOrderCard
          orderNumber="#1042"
          channelLabel="Mesa 12"
          elapsedTime="10 min"
          status="new"
          onStatusChange={onStatusChange}
          items={[{ id: 'k1', quantity: 1, name: 'Pizza Grande', notes: 'Sem cebola' }]}
        />
      </>,
    )

    expect(screen.getAllByText('Mesa 12')[0]).toBeInTheDocument()
    // 100 + 10% service = 110 / 2 = R$ 55,00
    expect(screen.getByText('R$ 55,00')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Pedir a conta' }))
    expect(onRequestBill).toHaveBeenCalledWith(
      expect.objectContaining({ tableNumber: '12', splitCount: 2, totalWithService: 110 }),
    )

    await user.click(screen.getByRole('button', { name: 'Iniciar preparo' }))
    expect(onStatusChange).toHaveBeenCalledWith('preparing')

    await expectNoA11yViolations(container)
  })
})
