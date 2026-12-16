import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Box, Inline, List, ListItem, Span, Stack, Text } from '../../primitives'

export interface MegaMenuLink {
  id: string
  label: string
  description?: string
  href?: string
  icon?: ReactNode
  onSelect?: () => void
}

export interface MegaMenuColumn {
  title: string
  items: readonly MegaMenuLink[]
}

export interface MegaMenuProps {
  label: string
  columns: readonly MegaMenuColumn[]
  featured?: ReactNode
  className?: string
}

/**
 * Multi-column mega menu dropdown with category columns and optional featured callout.
 */
export function MegaMenu({ label, columns, featured, className }: MegaMenuProps) {
  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger
        className={cn(
          'inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-am-md px-3 py-2 text-sm font-medium text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
          className,
        )}
      >
        <Span>{label}</Span>
        <ChevronDown aria-hidden="true" className="size-4 text-am-muted" />
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner align="start" sideOffset={8} className="z-50">
          <PopoverPrimitive.Popup className="w-[min(46rem,calc(100vw-2rem))] rounded-am-lg border border-am-border bg-am-surface p-6 text-am-foreground shadow-am-md">
            <Box className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <Box
                className={cn(
                  'grid grid-cols-1 gap-6 sm:grid-cols-2',
                  featured ? 'md:col-span-8' : 'md:col-span-12',
                )}
              >
                {columns.map((column) => (
                  <Stack key={column.title} space={3}>
                    <Text variant="eyebrow" color="muted" className="tracking-wider">
                      {column.title}
                    </Text>
                    <List className="flex flex-col gap-1.5">
                      {column.items.map((item) => {
                        const inner = (
                          <Inline space={3} align="start" wrap={false}>
                            {item.icon ? (
                              <Span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-am-md bg-am-secondary text-am-secondary-fg">
                                {item.icon}
                              </Span>
                            ) : null}
                            <Box>
                              <Span className="block text-sm leading-5 font-semibold text-am-foreground">
                                {item.label}
                              </Span>
                              {item.description ? (
                                <Span className="block text-xs leading-4 text-am-muted">
                                  {item.description}
                                </Span>
                              ) : null}
                            </Box>
                          </Inline>
                        )

                        const itemClass =
                          'block w-full rounded-am-md p-2 text-left transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus'

                        return (
                          <ListItem key={item.id}>
                            {item.href ? (
                              <a href={item.href} onClick={item.onSelect} className={itemClass}>
                                {inner}
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={item.onSelect}
                                className={cn(itemClass, 'cursor-pointer')}
                              >
                                {inner}
                              </button>
                            )}
                          </ListItem>
                        )
                      })}
                    </List>
                  </Stack>
                ))}
              </Box>
              {featured ? (
                <Box background="muted" radius="md" border padding={4} className="md:col-span-4">
                  {featured}
                </Box>
              ) : null}
            </Box>
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}
