import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  AutomotiveDomain,
  buildAutomotiveWhatsAppUrl,
  formatAutomotiveCurrency,
  formatMileageKm,
  normalizeLicensePlate,
} from '../../domains/automotive'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  InteractiveServiceQuote,
  MaintenanceReminder,
  ServiceBayTracker,
  VehicleCheckInCard,
  type MaintenanceReminderItem,
  type ServiceQuoteItem,
} from './index'

const sampleQuoteItems: ServiceQuoteItem[] = [
  {
    id: 'part-1',
    title: 'Jogo de pastilhas dianteiras',
    description: 'Pastilha cerâmica linha original',
    category: 'parts',
    priority: 'mandatory',
    unitPrice: 380,
    quantity: 1,
    approved: true,
  },
  {
    id: 'labor-1',
    title: 'Troca de pastilhas e limpeza de pinças',
    category: 'labor',
    priority: 'mandatory',
    unitPrice: 220,
    quantity: 1,
    approved: true,
    estimatedHours: 1.5,
  },
  {
    id: 'labor-2',
    title: 'Alinhamento 3D e balanceamento',
    category: 'labor',
    priority: 'preventive',
    unitPrice: 180,
    quantity: 1,
    approved: false,
    estimatedHours: 1,
  },
]

const sampleReminders: MaintenanceReminderItem[] = [
  {
    id: 'rem-1',
    serviceName: 'Troca de fluido de freio DOT 4',
    dueDate: '30/11/2026',
    dueMileageKm: 45000,
    status: 'overdue',
  },
  {
    id: 'rem-2',
    serviceName: 'Troca de óleo e filtro',
    dueDate: '15/01/2027',
    dueMileageKm: 50000,
    status: 'upcoming',
  },
  {
    id: 'rem-3',
    serviceName: 'Inspeção de correia dentada',
    dueDate: '01/08/2027',
    dueMileageKm: 60000,
    status: 'ok',
  },
]

describe('Automotive Section & Domain', () => {
  it('registers vehicle check-in with masked plate, fuel level, damage checklist, and passes a11y', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    const { container } = render(<VehicleCheckInCard onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText(/Placa do veículo/i), 'abc1d23')
    await user.type(screen.getByLabelText(/Modelo \/ Versão/i), 'Honda Civic EXL')
    await user.type(screen.getByLabelText(/Ano/i), '2022')
    await user.type(screen.getByLabelText(/Quilometragem/i), '48500')

    await user.click(screen.getByRole('button', { name: '3/4' }))

    const frontGroup = screen.getByRole('group', {
      name: /Condição de Para-choque dianteiro/i,
    })
    await user.click(within(frontGroup).getByRole('button', { name: 'Risco' }))

    expect(screen.getByText('1 avaria registrada')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Registrar check-in' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit.mock.calls[0][0].vehicle.plate).toBe('ABC-1D23')
    expect(onSubmit.mock.calls[0][0].vehicle.fuelLevel).toBe('three-quarters')
    expect(
      onSubmit.mock.calls[0][0].checklist.find(
        (item: { id: string }) => item.id === 'zone-front',
      )?.severity,
    ).toBe('scratch')

    await expectNoA11yViolations(container)
  })

  it('toggles quote items, updates Parts vs Labor totals, and confirms with OTP sign-off', async () => {
    const user = userEvent.setup()
    const onApproveQuote = vi.fn()
    const onToggleItem = vi.fn()
    const onSendWhatsApp = vi.fn()

    const { container } = render(
      <InteractiveServiceQuote
        quoteId="OS-4821"
        vehicleLabel="Honda Civic EXL (ABC-1D23)"
        customerName="Marcos Oliveira"
        items={sampleQuoteItems}
        otpLength={4}
        onToggleItem={onToggleItem}
        onApproveQuote={onApproveQuote}
        onSendWhatsApp={onSendWhatsApp}
      />,
    )

    expect(screen.getByText('2 de 3 itens aprovados')).toBeInTheDocument()

    const preventiveSwitch = screen.getByRole('switch', {
      name: /Aprovar Alinhamento 3D e balanceamento/i,
    })
    await user.click(preventiveSwitch)

    expect(onToggleItem).toHaveBeenCalledWith('labor-2', true)
    expect(screen.getByText('3 de 3 itens aprovados')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Enviar no WhatsApp' }))
    expect(onSendWhatsApp).toHaveBeenCalledTimes(1)
    expect(onSendWhatsApp.mock.calls[0][0]).toContain('*Aprovação de Orçamento #OS-4821*')

    const otpInputs = screen.getAllByRole('textbox')
    for (let i = 0; i < 4; i += 1) {
      await user.type(otpInputs[i], String(i + 1))
    }

    await user.click(screen.getByRole('button', { name: 'Confirmar aprovação do orçamento' }))

    expect(onApproveQuote).toHaveBeenCalledTimes(1)
    expect(onApproveQuote.mock.calls[0][0].grandTotal).toBe(780)
    expect(onApproveQuote.mock.calls[0][0].otpCode).toBe('1234')

    await expectNoA11yViolations(container)
  })

  it('renders all 6 service bay stages and filters maintenance reminders with zero a11y violations', async () => {
    const user = userEvent.setup()
    const onScheduleMaintenance = vi.fn()

    const { container } = render(
      <>
        <ServiceBayTracker
          vehiclePlate="ABC-1D23"
          vehicleModel="Honda Civic EXL"
          bayName="Box 03"
          currentStage="in-progress"
          technicianName="Ricardo Almeida"
          estimatedReadyAt="Hoje, 16:30"
        />
        <MaintenanceReminder
          vehicleLabel="Honda Civic EXL (ABC-1D23)"
          currentMileageKm={48500}
          reminders={sampleReminders}
          onScheduleMaintenance={onScheduleMaintenance}
        />
      </>,
    )

    expect(screen.getByText('Check-in')).toBeInTheDocument()
    expect(screen.getByText('Diagnóstico')).toBeInTheDocument()
    expect(screen.getByText('Aguardando aprovação')).toBeInTheDocument()
    expect(screen.getAllByText('Em execução').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Teste de rodagem')).toBeInTheDocument()
    expect(screen.getByText('Pronto para retirada')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Atrasadas' }))
    expect(screen.getByText('Troca de fluido de freio DOT 4')).toBeInTheDocument()
    expect(screen.queryByText('Troca de óleo e filtro')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Agendar revisão' }))
    expect(onScheduleMaintenance).toHaveBeenCalledWith(sampleReminders[0])

    await expectNoA11yViolations(container)
  })

  it('exposes AutomotiveDomain metadata and formatting helpers', () => {
    expect(formatAutomotiveCurrency(780)).toContain('780,00')
    expect(formatMileageKm(48500)).toBe('48.500 km')
    expect(normalizeLicensePlate('abc-1d23')).toBe('ABC1D23')
    expect(buildAutomotiveWhatsAppUrl('(11) 99999-8888', 'Orçamento aprovado')).toBe(
      'https://wa.me/11999998888?text=Or%C3%A7amento%20aprovado',
    )
    expect(AutomotiveDomain.serviceBayStageMeta['road-test'].order).toBe(5)
    expect(AutomotiveDomain.quotePriorityMeta.mandatory.tone).toBe('danger')
  })
})
