import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import type { ReactElement, ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface PopoverProps {
  trigger: ReactElement
  title: string
  description?: string
  children: ReactNode
  className?: string
}

export function Popover({ trigger, title, description, children, className }: PopoverProps) {
  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger render={trigger} />
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner sideOffset={8} className="z-50">
          <PopoverPrimitive.Popup
            className={cn(
              'w-[min(22rem,calc(100vw-2rem))] rounded-am-lg border border-am-border bg-am-surface p-4 text-am-foreground shadow-am-md',
              className,
            )}
          >
            <PopoverPrimitive.Title className="text-base font-semibold">
              {title}
            </PopoverPrimitive.Title>
            {description ? (
              <PopoverPrimitive.Description className="mt-1 text-sm text-am-muted">
                {description}
              </PopoverPrimitive.Description>
            ) : null}
            <div className="mt-3 text-sm">{children}</div>
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}
