import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CartProvider } from '../../providers'
import { expectNoA11yViolations } from '../../tests/a11y'
import { CartDrawer } from './cart-drawer'
import { PharmacyCheckoutFlow } from './pharmacy-checkout-flow'

const pickupInfo = {
  storeName: 'Farmácia Central',
  address: 'Av. Paulista, 1000',
  readyIn: 'Pronto em 1h',
}

const deliveryInfo = {
  eta: 'Em até 45 min',
  fee: 'R$ 7,90',
}

describe('CartDrawer e PharmacyCheckoutFlow', () => {
  it('sincroniza CartDrawer com CartProvider para atualizar quantidade, remover item e finalizar', async () => {
    const user = userEvent.setup()
    const onCheckout = vi.fn()

    const { container } = render(
      <CartProvider
        defaultItems={[
          {
            id: 'dipirona',
            name: 'Dipirona 500mg',
            subtitle: '20 comprimidos',
            price: 10,
            quantity: 1,
          },
        ]}
      >
        <CartDrawer open onCheckout={onCheckout} />
      </CartProvider>,
    )

    expect(screen.getByText('Dipirona 500mg')).toBeInTheDocument()
    expect(screen.getByText('1 item na sacola')).toBeInTheDocument()

    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('button', { name: 'Aumentar quantidade de Dipirona 500mg' }))
    expect(screen.getByText('2 itens na sacola')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Finalizar pedido' }))
    expect(onCheckout).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Remover Dipirona 500mg' }))
    expect(screen.getByText('Sua sacola está vazia')).toBeInTheDocument()
  })

  it('suporta CartDrawer em modo isolado com itens controlados', async () => {
    const user = userEvent.setup()
    const onQuantityChange = vi.fn()
    const onRemoveItem = vi.fn()

    render(
      <CartDrawer
        open
        items={[{ id: 'losartana', name: 'Losartana 50mg', quantity: 2, price: 'R$ 18,90' }]}
        subtotal="R$ 37,80"
        onQuantityChange={onQuantityChange}
        onRemoveItem={onRemoveItem}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Diminuir quantidade de Losartana 50mg' }))
    expect(onQuantityChange).toHaveBeenCalledWith('losartana', 1)

    await user.click(screen.getByRole('button', { name: 'Remover Losartana 50mg' }))
    expect(onRemoveItem).toHaveBeenCalledWith('losartana')
  })

  it('exige receita no PharmacyCheckoutFlow, permite upload, seleção de entrega e confirmação', async () => {
    const user = userEvent.setup()
    const onConfirmOrder = vi.fn()

    const { container } = render(
      <CartProvider
        defaultItems={[
          {
            id: 'amoxicilina',
            name: 'Amoxicilina 500mg',
            price: 29.9,
            quantity: 1,
          },
        ]}
      >
        <PharmacyCheckoutFlow
          requiresPrescription
          pickupInfo={pickupInfo}
          deliveryInfo={deliveryInfo}
          orderNumber="#RX-9901"
          onConfirmOrder={onConfirmOrder}
        />
      </CartProvider>,
    )

    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('button', { name: 'Finalizar pedido' }))
    expect(
      screen.getByText('Envie uma receita médica válida para finalizar o pedido.'),
    ).toBeInTheDocument()
    expect(onConfirmOrder).not.toHaveBeenCalled()

    const fileInput = screen.getByLabelText(/Enviar receita médica/i)
    const prescriptionFile = new File(['receita'], 'receita-medica.pdf', {
      type: 'application/pdf',
    })
    await user.upload(fileInput, prescriptionFile)
    expect(screen.getByText('receita-medica.pdf')).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: /Retirar na loja/i }))

    await user.click(screen.getByRole('button', { name: 'Finalizar pedido' }))

    expect(onConfirmOrder).toHaveBeenCalledTimes(1)
    expect(onConfirmOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        fulfillmentMethod: 'pickup',
        requiresPrescription: true,
        orderNumber: '#RX-9901',
      }),
    )

    expect(screen.getByText('Pedido confirmado!')).toBeInTheDocument()
    expect(screen.getByText('#RX-9901')).toBeInTheDocument()
    expect(screen.getByText('receita-medica.pdf')).toBeInTheDocument()

    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('button', { name: 'Fazer novo pedido' }))
    expect(screen.getByText('Finalização do pedido')).toBeInTheDocument()
  })
})
