import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  DispatchManifestBoard,
  FreightQuoteCalculator,
  ShipmentTrackingHub,
  type DispatchManifestItem,
  type ShipmentRecord,
} from './index'

const sampleShipments: ShipmentRecord[] = [
  {
    id: 'shp-1',
    trackingCode: 'br123456789sp',
    carrierName: 'Expresso Cerrado',
    status: 'out-for-delivery',
    mode: 'express-courier',
    cargoCategory: 'parcel',
    priority: 'same-day',
    originPostalCode: '01310100',
    destinationPostalCode: '04543011',
    originCity: 'São Paulo, SP',
    destinationCity: 'Itaim Bibi, SP',
    weightKg: 4.5,
    declaredValue: 1450,
    estimatedDelivery: 'Today, 18:00',
    estimatedDeliveryDateTime: '2026-12-20T18:00:00Z',
    checkpoints: [
      {
        timestamp: '2026-12-20T08:15:00Z',
        location: 'São Paulo Central Hub',
        status: 'label-created',
        description: 'Electronic manifest registered.',
      },
      {
        timestamp: '2026-12-20T14:05:00Z',
        location: 'Itaim Bibi Route 14',
        status: 'out-for-delivery',
        description: 'Courier departed for final delivery.',
      },
    ],
  },
  {
    id: 'shp-2',
    trackingCode: 'br987654321rj',
    carrierName: 'SulAmérica Cold Line',
    status: 'in-transit',
    mode: 'road',
    cargoCategory: 'refrigerated',
    priority: 'express',
    originPostalCode: '01310100',
    destinationPostalCode: '20040020',
    originCity: 'São Paulo, SP',
    destinationCity: 'Rio de Janeiro, RJ',
    weightKg: 1500,
    declaredValue: 18500,
    estimatedDelivery: '21 Dec 2026, 11:00',
    estimatedDeliveryDateTime: '2026-12-21T11:00:00Z',
    checkpoints: [
      {
        timestamp: '2026-12-19T10:00:00Z',
        location: 'Guarulhos Cold Depot',
        status: 'picked-up',
        description: 'Thermal trailer sealed at 3.8°C.',
      },
    ],
  },
  {
    id: 'shp-3',
    trackingCode: 'awb908172',
    carrierName: 'Latam Cargo Priority',
    status: 'exception',
    mode: 'air',
    cargoCategory: 'hazardous',
    priority: 'express',
    originPostalCode: '13052900',
    destinationPostalCode: '69049630',
    originCity: 'Campinas, SP',
    destinationCity: 'Manaus, AM',
    weightKg: 82,
    declaredValue: 42000,
    estimatedDelivery: 'Pending customs release',
    checkpoints: [
      {
        timestamp: '2026-12-19T19:45:00Z',
        location: 'Manaus Cargo Apron',
        status: 'exception',
        description: 'Held for SUFRAMA fiscal inspection.',
      },
    ],
  },
]

const sampleManifests: DispatchManifestItem[] = [
  {
    id: 'man-1',
    carrierName: 'Expresso Cerrado',
    trackingCode: 'br123456789sp',
    mode: 'express-courier',
    cargoCategory: 'parcel',
    priority: 'same-day',
    originPostalCode: '01310100',
    destinationPostalCode: '04543011',
    originCity: 'São Paulo, SP',
    destinationCity: 'Itaim Bibi, SP',
    weightKg: 4.5,
    declaredValue: 1450,
    freightCost: 92.4,
    estimatedDays: 1,
    status: 'in-transit',
    scheduledPickup: 'Today, 09:00',
    scheduledPickupDateTime: '2026-12-20T09:00:00Z',
    checkpoints: sampleShipments[0].checkpoints,
  },
  {
    id: 'man-2',
    carrierName: 'SulAmérica Cold Line',
    trackingCode: 'br987654321rj',
    mode: 'road',
    cargoCategory: 'refrigerated',
    priority: 'express',
    originPostalCode: '01310100',
    destinationPostalCode: '20040020',
    originCity: 'São Paulo, SP',
    destinationCity: 'Rio de Janeiro, RJ',
    weightKg: 1500,
    declaredValue: 18500,
    freightCost: 940.75,
    estimatedDays: 2,
    status: 'exception',
    scheduledPickup: '19 Dec 2026, 10:00',
    scheduledPickupDateTime: '2026-12-19T10:00:00Z',
    checkpoints: sampleShipments[1].checkpoints,
  },
]

describe('Logistics Sections', () => {
  it('renders ShipmentTrackingHub, filters and looks up shipments, handles empty state, and passes axe-core', async () => {
    const user = userEvent.setup()
    const onTrackLookup = vi.fn()
    const onReportException = vi.fn()

    const { container } = render(
      <ShipmentTrackingHub
        shipments={sampleShipments}
        onTrackLookup={onTrackLookup}
        onReportException={onReportException}
      />,
    )

    expect(
      screen.getByRole('region', { name: 'Parcel & Freight Tracking Hub' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('BR 123 456 789 SP').length).toBeGreaterThan(0)
    expect(screen.getByText('São Paulo, SP (01310-100)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy manifest JSON' })).toBeInTheDocument()

    // Filter to exceptions and report issue
    await user.click(screen.getByRole('button', { name: 'Exceptions' }))
    expect(screen.getByText('Delivery exception active')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Report delivery issue' }))
    expect(onReportException).toHaveBeenCalledTimes(1)
    expect(onReportException.mock.calls[0]?.[0].trackingCode).toBe('awb908172')

    // Quick sample chip loads BR 987 654 321 RJ
    await user.click(screen.getByRole('button', { name: 'BR 987 654 321 RJ' }))
    expect(onTrackLookup).toHaveBeenCalledWith('BR 987 654 321 RJ', sampleShipments[1])
    expect(screen.getAllByText('1.5 t').length).toBeGreaterThan(0)

    // Search non-existent code -> EmptyState -> Reset filters
    const searchInput = screen.getByLabelText('Tracking or AWB code')
    await user.clear(searchInput)
    await user.type(searchInput, 'NONEXISTENT999')
    await user.click(screen.getByRole('button', { name: 'Track shipment' }))
    expect(screen.getByText('No matching shipments found')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset filters' }))
    expect(screen.getAllByText('BR 123 456 789 SP').length).toBeGreaterThan(0)

    await expectNoA11yViolations(container)
  })

  it('calculates volumetric weight, displays special-handling warning, confirms quote, and passes axe-core', async () => {
    const user = userEvent.setup()
    const onCreateQuote = vi.fn()

    const { container } = render(<FreightQuoteCalculator onCreateQuote={onCreateQuote} />)

    expect(
      screen.getByRole('region', { name: 'Freight Quote & Volumetric Calculator' }),
    ).toBeInTheDocument()
    // Default dimensions: 60 * 40 * 50 / 6000 = 20.0 kg volumetric vs 12.5 kg actual
    expect(screen.getAllByText('20.0 kg').length).toBeGreaterThan(0)

    // Switch to cold chain preset to trigger special-handling alert
    await user.click(screen.getByRole('button', { name: 'Cold chain pallet (420 kg)' }))
    expect(screen.getByText('Special handling compliance required')).toBeInTheDocument()

    // Select Same-day priority
    await user.click(screen.getByRole('button', { name: 'Same-day (12h)' }))

    await user.click(screen.getByRole('button', { name: 'Confirm dispatch quote' }))
    expect(onCreateQuote).toHaveBeenCalledTimes(1)
    expect(onCreateQuote.mock.calls[0]?.[0].summary).toMatchObject({
      mode: 'road',
      cargoCategory: 'refrigerated',
      priority: 'same-day',
      status: 'label-created',
    })
    expect(screen.getByText('Dispatch quote confirmed')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('renders DispatchManifestBoard, switches tabs, triggers status actions, and passes axe-core', async () => {
    const user = userEvent.setup()
    const onAdvanceStatus = vi.fn()
    const onFlagException = vi.fn()
    const onInspectShipment = vi.fn()

    const { container } = render(
      <DispatchManifestBoard
        manifests={sampleManifests}
        onAdvanceStatus={onAdvanceStatus}
        onFlagException={onFlagException}
        onInspectShipment={onInspectShipment}
      />,
    )

    expect(
      screen.getByRole('region', { name: 'Dispatch & Manifest Operations Board' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('1.5 t').length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'Advance to Out for delivery' }))
    expect(onAdvanceStatus).toHaveBeenCalledWith('man-1', 'out-for-delivery')

    await user.click(screen.getByRole('button', { name: 'Flag exception' }))
    expect(onFlagException).toHaveBeenCalledWith('man-1')

    await user.click(screen.getAllByRole('button', { name: 'Inspect route' })[0])
    expect(onInspectShipment).toHaveBeenCalledWith(sampleManifests[0])

    await user.click(screen.getByRole('tab', { name: 'Special handling (1)' }))
    expect(screen.getByText('SulAmérica Cold Line')).toBeInTheDocument()
    expect(screen.queryByText('Expresso Cerrado')).not.toBeInTheDocument()

    await expectNoA11yViolations(container)
  })
})
