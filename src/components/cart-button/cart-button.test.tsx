import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CartButton } from './cart-button'

describe('CartButton', () => {
  it('abre popover da sacola, exibe itens e dispara ações de quantidade e checkout', async () => {
    const user = userEvent.setup()
    const onQuantityChange = vi.fn()
    const onCheckout = vi.fn()

    render(
      <CartButton
        items={[{ id: '1', name: 'Dipirona 500mg', quantity: 2, price: 'R$ 12,90' }]}
        total="R$ 25,80"
        onQuantityChange={onQuantityChange}
        onCheckout={onCheckout}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Sacola (2 itens)' })
    await user.click(trigger)

    expect(await screen.findByText('Dipirona 500mg')).toBeVisible()
    expect(screen.getByText('R$ 25,80')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Aumentar quantidade de Dipirona 500mg' }))
    expect(onQuantityChange).toHaveBeenCalledWith('1', 3)

    await user.click(screen.getByRole('button', { name: 'Finalizar pedido' }))
    expect(onCheckout).toHaveBeenCalledTimes(1)
  })
})
