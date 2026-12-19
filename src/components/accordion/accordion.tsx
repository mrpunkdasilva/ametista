import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion'
import { ChevronDownIcon } from '../icon'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface AccordionItemData {
  value: string
  title: ReactNode
  content: ReactNode
  disabled?: boolean
}

export interface AccordionProps {
  items: readonly AccordionItemData[]
  defaultValue?: string[]
  value?: string[]
  onValueChange?: (value: string[]) => void
  multiple?: boolean
  className?: string
}

export function Accordion({
  items,
  defaultValue,
  value,
  onValueChange,
  multiple = false,
  className,
}: AccordionProps) {
  const safeValue = Array.isArray(value) ? value : undefined
  const safeDefaultValue = Array.isArray(defaultValue) ? defaultValue : undefined

  return (
    <AccordionPrimitive.Root
      defaultValue={safeDefaultValue}
      value={safeValue}
      onValueChange={onValueChange}
      multiple={multiple}
      className={cn('w-full divide-y divide-am-border border-y border-am-border', className)}
    >
      {items.map((item) => (
        <AccordionPrimitive.Item key={item.value} value={item.value} disabled={item.disabled}>
          <AccordionPrimitive.Header className="flex">
            <AccordionPrimitive.Trigger className="group flex flex-1 items-center justify-between gap-4 py-4 text-left text-sm font-medium hover:text-am-primary data-[disabled]:opacity-50">
              {item.title}
              <ChevronDownIcon
                aria-hidden="true"
                className="size-4 shrink-0 transition-transform group-data-[open]:rotate-180"
              />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Panel className="overflow-hidden text-sm text-am-muted data-[ending-style]:h-0 data-[starting-style]:h-0">
            <div className="pb-4">{item.content}</div>
          </AccordionPrimitive.Panel>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  )
}
