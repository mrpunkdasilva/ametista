import { MapPin, Store, Truck } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { cn } from '../../lib/cn'
import { Box, Text, Span, Stack } from '../../primitives'

export type FulfillmentMethod = 'pickup' | 'delivery'

export interface PickupInfo {
  storeName: string
  address: string
  readyIn: string
}

export interface DeliveryInfo {
  eta: string
  fee: string
}

export interface PickupVsDeliverySelectorProps {
  /** Controlled selected fulfillment method. */
  value?: FulfillmentMethod
  /** Callback when the user changes fulfillment method. */
  onChange?: (value: FulfillmentMethod) => void
  /** Store pickup details. */
  pickupInfo: PickupInfo
  /** Home delivery details. */
  deliveryInfo: DeliveryInfo
  className?: string
}

/**
 * Accessible selector allowing patients to choose between store pickup and home delivery.
 */
export function PickupVsDeliverySelector({
  value,
  onChange,
  pickupInfo,
  deliveryInfo,
  className,
}: PickupVsDeliverySelectorProps) {
  const [internalValue, setInternalValue] = useState<FulfillmentMethod>('delivery')
  const selected = value ?? internalValue

  function handleSelect(next: FulfillmentMethod) {
    if (value === undefined) {
      setInternalValue(next)
    }
    onChange?.(next)
  }

  return (
    <Box
      role="radiogroup"
      aria-label="Forma de recebimento"
      className={cn('grid gap-3 sm:grid-cols-2', className)}
    >
      <button
        type="button"
        role="radio"
        aria-checked={selected === 'pickup'}
        onClick={() => handleSelect('pickup')}
        className={cn(
          'flex flex-col items-start gap-2 rounded-am-lg border p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
          selected === 'pickup'
            ? 'border-am-primary bg-am-surface-selected text-am-surface-selected-fg'
            : 'border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted',
        )}
      >
        <Stack direction="row" align="center" justify="between" space={2} className="w-full">
          <Span className="inline-flex items-center gap-2 text-sm font-semibold">
            <Store aria-hidden="true" className="size-4 text-am-primary" />
            Retirar na loja
          </Span>
          <Badge tone="success">{pickupInfo.readyIn}</Badge>
        </Stack>
        <Text variant="caption" color="foreground" className="font-medium">
          {pickupInfo.storeName}
        </Text>
        <Text variant="caption" className="inline-flex items-center gap-1">
          <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
          <Span>{pickupInfo.address}</Span>
        </Text>
      </button>

      <button
        type="button"
        role="radio"
        aria-checked={selected === 'delivery'}
        onClick={() => handleSelect('delivery')}
        className={cn(
          'flex flex-col items-start gap-2 rounded-am-lg border p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
          selected === 'delivery'
            ? 'border-am-primary bg-am-surface-selected text-am-surface-selected-fg'
            : 'border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted',
        )}
      >
        <Stack direction="row" align="center" justify="between" space={2} className="w-full">
          <Span className="inline-flex items-center gap-2 text-sm font-semibold">
            <Truck aria-hidden="true" className="size-4 text-am-primary" />
            Receber em casa
          </Span>
          <Badge tone="primary">{deliveryInfo.fee}</Badge>
        </Stack>
        <Text variant="caption">Previsão de entrega: {deliveryInfo.eta}</Text>
      </button>
    </Box>
  )
}
