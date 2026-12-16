import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DosageSchedule } from './dosage-schedule'
import { MedicationCard } from './medication-card'
import { OrderSummaryCard } from './order-summary-card'
import { PharmacyAlert } from './pharmacy-alert'
import { PickupVsDeliverySelector } from './pickup-delivery-selector'
import { PrescriptionBadge } from './prescription-badge'

describe('Seção de Farmácia', () => {
  it('renderiza MedicationCard com prescrição, preço e dispara onAddToCart', async () => {
    const user = userEvent.setup()
    const onAddToCart = vi.fn()

    render(
      <MedicationCard
        name="Paracetamol"
        activeIngredient="Paracetamol"
        dosage="750mg • 20 comprimidos"
        category="Genérico"
        prescription="none"
        price="R$ 9,90"
        originalPrice="R$ 14,90"
        discountLabel="-33%"
        onAddToCart={onAddToCart}
      />,
    )

    expect(screen.getByText('Paracetamol', { selector: 'h3' })).toBeInTheDocument()
    expect(screen.getByText('Venda livre')).toBeInTheDocument()
    expect(screen.getByText('-33%')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Adicionar' }))
    expect(onAddToCart).toHaveBeenCalledTimes(1)
  })

  it('exibe os rótulos corretos no PrescriptionBadge', () => {
    const { rerender } = render(<PrescriptionBadge type="controlled" />)
    expect(screen.getByText('Receita controlada')).toBeInTheDocument()

    rerender(<PrescriptionBadge type="continuous" />)
    expect(screen.getByText('Uso contínuo')).toBeInTheDocument()
  })

  it('alterna o estado de dose tomada no DosageSchedule', async () => {
    const user = userEvent.setup()
    const onToggleTaken = vi.fn()

    render(
      <DosageSchedule
        medicationName="Losartana 50mg"
        items={[
          { period: 'Manhã', time: '08:00', dose: '1 comprimido', taken: false },
          { period: 'Noite', time: '20:00', dose: '1 comprimido', taken: true },
        ]}
        onToggleTaken={onToggleTaken}
      />,
    )

    await user.click(screen.getByRole('checkbox', { name: 'Marcar' }))
    expect(onToggleTaken).toHaveBeenCalledWith(0)
  })

  it('permite alternar entre retirada na loja e entrega em casa', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <PickupVsDeliverySelector
        value="delivery"
        onChange={onChange}
        pickupInfo={{
          storeName: 'Loja Centro',
          address: 'Rua das Flores, 100',
          readyIn: 'Pronto em 2h',
        }}
        deliveryInfo={{
          eta: 'Em 45 min',
          fee: 'R$ 5,90',
        }}
      />,
    )

    await user.click(screen.getByRole('radio', { name: /Retirar na loja/i }))
    expect(onChange).toHaveBeenCalledWith('pickup')
  })

  it('atualiza quantidade, aplica cupom e finaliza pedido no OrderSummaryCard', async () => {
    const user = userEvent.setup()
    const onQuantityChange = vi.fn()
    const onApplyCoupon = vi.fn()
    const onCheckout = vi.fn()

    render(
      <OrderSummaryCard
        items={[{ id: 'm1', name: 'Dipirona 500mg', quantity: 2, price: 'R$ 10,00' }]}
        onQuantityChange={onQuantityChange}
        subtotal="R$ 20,00"
        total="R$ 20,00"
        onApplyCoupon={onApplyCoupon}
        onCheckout={onCheckout}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Aumentar quantidade de Dipirona 500mg' }))
    expect(onQuantityChange).toHaveBeenCalledWith('m1', 3)

    await user.type(screen.getByLabelText('Cupom de desconto'), 'SAUDE10')
    await user.click(screen.getByRole('button', { name: 'Aplicar' }))
    expect(onApplyCoupon).toHaveBeenCalledWith('SAUDE10')

    await user.click(screen.getByRole('button', { name: 'Finalizar pedido' }))
    expect(onCheckout).toHaveBeenCalledTimes(1)
  })

  it('renderiza PharmacyAlert com role adequado por tipo', () => {
    const { rerender } = render(
      <PharmacyAlert
        type="allergy"
        title="Risco de alergia"
        description="Não administrar em pacientes alérgicos."
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Risco de alergia')

    rerender(
      <PharmacyAlert
        type="refrigerated"
        title="Produto refrigerado"
        description="Manter em geladeira."
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent('Produto refrigerado')
  })
})
