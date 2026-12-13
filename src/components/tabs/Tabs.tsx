import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface TabItem {
  value: string
  label: ReactNode
  content: ReactNode
  disabled?: boolean
}

export interface TabsProps {
  items: readonly TabItem[]
  label: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  className?: string
}

export function Tabs({ items, label, value, defaultValue, onValueChange, className }: TabsProps) {
  const initial = defaultValue ?? items[0]?.value

  return (
    <TabsPrimitive.Root
      value={value}
      defaultValue={initial}
      onValueChange={(next) => onValueChange?.(next as string)}
      className={cn('w-full', className)}
    >
      <TabsPrimitive.List
        aria-label={label}
        className="flex w-full gap-1 overflow-x-auto border-b border-am-border pb-px"
      >
        {items.map((item) => (
          <TabsPrimitive.Tab
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            className="shrink-0 cursor-pointer rounded-t-am-md border-b-2 border-transparent px-3.5 py-2 text-sm font-medium whitespace-nowrap text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus data-[active]:border-am-primary data-[active]:bg-am-secondary data-[active]:font-semibold data-[active]:text-am-secondary-fg data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
          >
            {item.label}
          </TabsPrimitive.Tab>
        ))}
      </TabsPrimitive.List>
      {items.map((item) => (
        <TabsPrimitive.Panel
          key={item.value}
          value={item.value}
          className="py-4 text-sm focus-visible:outline-2 focus-visible:outline-am-focus"
        >
          {item.content}
        </TabsPrimitive.Panel>
      ))}
    </TabsPrimitive.Root>
  )
}
