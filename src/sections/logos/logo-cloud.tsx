import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Box, List, ListItem, Text, Region } from '../../primitives'

export const logoCloudGridVariants = cva('mx-auto grid items-center gap-6', {
  variants: {
    columns: {
      3: 'grid-cols-2 sm:grid-cols-3',
      4: 'grid-cols-2 sm:grid-cols-4',
      5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
      6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
    },
  },
  defaultVariants: {
    columns: 4,
  },
})

export interface LogoCloudItem {
  id: string
  name: string
  logo: ReactNode
  href?: string
}

export interface LogoCloudProps extends VariantProps<typeof logoCloudGridVariants> {
  title?: ReactNode
  logos: readonly LogoCloudItem[]
  variant?: 'inline' | 'grid' | 'cards'
  className?: string
}

/**
 * Partner and client logo showcase supporting inline, grid, and card layouts.
 */
export function LogoCloud({
  title,
  logos,
  variant = 'grid',
  columns = 4,
  className,
}: LogoCloudProps) {
  return (
    <Region className={cn('w-full py-10 sm:py-12', className)}>
      <Box className="mx-auto max-w-6xl px-4 sm:px-6">
        {title ? (
          <Text variant="eyebrow" color="muted" className="mb-8 text-center tracking-wider">
            {title}
          </Text>
        ) : null}
        <List
          className={cn(
            variant === 'inline'
              ? 'flex flex-wrap items-center justify-center gap-8 sm:gap-12'
              : logoCloudGridVariants({ columns }),
          )}
        >
          {logos.map((item) => {
            const inner = (
              <Box
                className={cn(
                  'flex items-center justify-center text-am-muted transition-colors hover:text-am-foreground',
                  variant === 'cards' &&
                    'min-h-20 rounded-am-md border border-am-border bg-am-surface p-4 shadow-am-sm',
                )}
              >
                {item.logo}
              </Box>
            )

            return (
              <ListItem key={item.id}>
                {item.href ? (
                  <a
                    href={item.href}
                    aria-label={item.name}
                    className="block rounded-am-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                  >
                    {inner}
                  </a>
                ) : (
                  inner
                )}
              </ListItem>
            )
          })}
        </List>
      </Box>
    </Region>
  )
}
