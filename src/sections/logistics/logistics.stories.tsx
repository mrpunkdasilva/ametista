import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Stack } from '../../primitives'
import {
  DispatchManifestBoard,
  FreightQuoteCalculator,
  ShipmentTrackingHub,
  type DispatchManifestItem,
  type ShipmentRecord,
} from './index'

const meta: Meta = {
  title: 'Solutions/Logistics/Logistics Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Logistics, freight quoting, and parcel tracking suite: `ShipmentTrackingHub`, `FreightQuoteCalculator`, and `DispatchManifestBoard`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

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
        description: 'Electronic manifest registered and barcode sealed.',
      },
      {
        timestamp: '2026-12-20T09:40:00Z',
        location: 'Pinheiros Cross-Dock',
        status: 'picked-up',
        description: 'Parcel collected from shipper dock.',
      },
      {
        timestamp: '2026-12-20T12:10:00Z',
        location: 'Vila Olímpia Microhub',
        status: 'in-transit',
        description: 'Sorted onto urban last-mile electric van.',
      },
      {
        timestamp: '2026-12-20T14:05:00Z',
        location: 'Itaim Bibi Route 14',
        status: 'out-for-delivery',
        description: 'Courier departed for final recipient signature.',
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
        description: 'Thermal trailer loaded and sealed at 3.8°C.',
      },
      {
        timestamp: '2026-12-19T16:30:00Z',
        location: 'Resende Checkpost',
        status: 'in-transit',
        description: 'Continuous telemetry verified at 4.0°C along Via Dutra.',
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
        timestamp: '2026-12-19T06:20:00Z',
        location: 'Viracopos Air Terminal',
        status: 'picked-up',
        description: 'Dangerous goods declaration checked and palletized.',
      },
      {
        timestamp: '2026-12-19T19:45:00Z',
        location: 'Manaus Cargo Apron',
        status: 'exception',
        description: 'Held for SUFRAMA fiscal manifest inspection.',
      },
    ],
  },
  {
    id: 'shp-4',
    trackingCode: 'br554433221mg',
    carrierName: 'Minas Intermodal Rail',
    status: 'delivered',
    mode: 'rail',
    cargoCategory: 'palletized',
    priority: 'scheduled',
    originPostalCode: '30130000',
    destinationPostalCode: '29010120',
    originCity: 'Belo Horizonte, MG',
    destinationCity: 'Vitória, ES',
    weightKg: 3200,
    declaredValue: 31000,
    estimatedDelivery: '18 Dec 2026, 15:20',
    estimatedDeliveryDateTime: '2026-12-18T15:20:00Z',
    checkpoints: [
      {
        timestamp: '2026-12-15T07:00:00Z',
        location: 'Contagem Rail Yard',
        status: 'picked-up',
        description: 'Four Euro-pallets loaded into container box #441.',
      },
      {
        timestamp: '2026-12-18T15:20:00Z',
        location: 'Vitória Port Terminal',
        status: 'delivered',
        description: 'Signed proof of delivery uploaded by dock supervisor.',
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
    status: 'out-for-delivery',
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
    status: 'in-transit',
    scheduledPickup: '19 Dec 2026, 10:00',
    scheduledPickupDateTime: '2026-12-19T10:00:00Z',
    checkpoints: sampleShipments[1].checkpoints,
  },
  {
    id: 'man-3',
    carrierName: 'Latam Cargo Priority',
    trackingCode: 'awb908172',
    mode: 'air',
    cargoCategory: 'hazardous',
    priority: 'express',
    originPostalCode: '13052900',
    destinationPostalCode: '69049630',
    originCity: 'Campinas, SP',
    destinationCity: 'Manaus, AM',
    weightKg: 82,
    declaredValue: 42000,
    freightCost: 3180.5,
    estimatedDays: 1,
    status: 'exception',
    scheduledPickup: '19 Dec 2026, 06:00',
    scheduledPickupDateTime: '2026-12-19T06:00:00Z',
    checkpoints: sampleShipments[2].checkpoints,
  },
  {
    id: 'man-4',
    carrierName: 'Santos Maritime Feeder',
    trackingCode: 'br771122334ba',
    mode: 'sea',
    cargoCategory: 'bulk',
    priority: 'standard',
    originPostalCode: '11013900',
    destinationPostalCode: '40015970',
    originCity: 'Santos, SP',
    destinationCity: 'Salvador, BA',
    weightKg: 4800,
    declaredValue: 64000,
    freightCost: 7820,
    estimatedDays: 14,
    status: 'label-created',
    scheduledPickup: '22 Dec 2026, 08:00',
    scheduledPickupDateTime: '2026-12-22T08:00:00Z',
  },
]

export const TrackingHub: Story = {
  name: 'ShipmentTrackingHub',
  render: () => <ShipmentTrackingHub shipments={sampleShipments} />,
}

export const QuoteSimulator: Story = {
  name: 'FreightQuoteCalculator',
  render: () => <FreightQuoteCalculator />,
}

function DispatchBoardDemo() {
  const [manifests, setManifests] = useState<DispatchManifestItem[]>(sampleManifests)

  return (
    <DispatchManifestBoard
      manifests={manifests}
      onAdvanceStatus={(id, nextStatus) =>
        setManifests((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)),
        )
      }
      onFlagException={(id) =>
        setManifests((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status: 'exception' } : item)),
        )
      }
    />
  )
}

export const DispatchBoard: Story = {
  name: 'DispatchManifestBoard',
  render: () => <DispatchBoardDemo />,
}

function CompleteLogisticsWorkspaceDemo() {
  const [manifests, setManifests] = useState<DispatchManifestItem[]>(sampleManifests)

  return (
    <Stack space={10}>
      <ShipmentTrackingHub shipments={sampleShipments} />
      <FreightQuoteCalculator
        onCreateQuote={(submission) => {
          const newManifest: DispatchManifestItem = {
            ...submission.summary,
            id: `man-${Date.now()}`,
            originCity: 'Origin Hub',
            destinationCity: 'Destination Hub',
            scheduledPickup: 'Scheduled tomorrow, 09:00',
            scheduledPickupDateTime: '2026-12-21T09:00:00Z',
          }
          setManifests((prev) => [newManifest, ...prev])
        }}
      />
      <DispatchManifestBoard
        manifests={manifests}
        onAdvanceStatus={(id, nextStatus) =>
          setManifests((prev) =>
            prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)),
          )
        }
        onFlagException={(id) =>
          setManifests((prev) =>
            prev.map((item) => (item.id === id ? { ...item, status: 'exception' } : item)),
          )
        }
      />
    </Stack>
  )
}

export const FullSuite: Story = {
  name: 'Complete Logistics Suite',
  render: () => <CompleteLogisticsWorkspaceDemo />,
}
