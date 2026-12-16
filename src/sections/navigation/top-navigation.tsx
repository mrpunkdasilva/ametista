import { cva, type VariantProps } from 'class-variance-authority'
import type { MouseEvent, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { List, ListItem, Nav, Span } from '../../primitives'

export const topNavigationItemVariants = cva(
  'relative inline-flex min-h-10 items-center gap-2 whitespace-nowrap px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
  {
    variants: {
      variant: {
        underline:
          'rounded-am-sm text-am-muted hover:text-am-foreground data-[active=true]:text-am-primary after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-am-full after:bg-transparent data-[active=true]:after:bg-am-primary',
        pill: 'rounded-am-full text-am-muted hover:bg-am-surface-muted hover:text-am-foreground data-[active=true]:bg-am-secondary data-[active=true]:text-am-secondary-fg',
        minimal:
          'rounded-am-sm text-am-muted hover:text-am-foreground data-[active=true]:text-am-foreground data-[active=true]:font-semibold',
        bordered:
          'rounded-am-md border border-transparent text-am-muted hover:border-am-border hover:text-am-foreground data-[active=true]:border-am-primary data-[active=true]:bg-am-surface data-[active=true]:text-am-primary',
        segmented:
          'rounded-am-md text-am-muted hover:text-am-foreground data-[active=true]:bg-am-surface data-[active=true]:text-am-foreground data-[active=true]:shadow-am-sm',
      },
    },
    defaultVariants: {
      variant: 'underline',
    },
  },
)

export interface TopNavigationItem {
  id: string
  label: ReactNode
  href?: string
  active?: boolean
  icon?: ReactNode
  badge?: ReactNode
  disabled?: boolean
  onClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void
}

export interface TopNavigationProps extends VariantProps<typeof topNavigationItemVariants> {
  items: readonly TopNavigationItem[]
  /** Accessible label for the navigation landmark. */
  label?: string
  className?: string
}

/**
 * Horizontal top navigation bar with accessible landmark and active-page state.
 */
export function TopNavigation({
  items,
  variant = 'underline',
  label = 'Navegação principal',
  className,
}: TopNavigationProps) {
  return (
    <Nav aria-label={label} className={cn('w-full', className)}>
      <List
        className={cn(
          'flex flex-wrap items-center gap-1',
          variant === 'segmented' && 'inline-flex rounded-am-lg bg-am-surface-muted p-1',
        )}
      >
        {items.map((item) => {
          const itemClassName = cn(
            topNavigationItemVariants({ variant }),
            item.disabled && 'pointer-events-none opacity-50',
          )

          const content = (
            <>
              {item.icon ? <Span className="inline-flex shrink-0">{item.icon}</Span> : null}
              <Span>{item.label}</Span>
              {item.badge ? <Span className="inline-flex shrink-0">{item.badge}</Span> : null}
            </>
          )

          return (
            <ListItem key={item.id}>
              {item.href && !item.disabled ? (
                <a
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  data-active={item.active ? 'true' : undefined}
                  onClick={item.onClick}
                  className={itemClassName}
                >
                  {content}
                </a>
              ) : (
                <button
                  type="button"
                  disabled={item.disabled}
                  aria-current={item.active ? 'page' : undefined}
                  data-active={item.active ? 'true' : undefined}
                  onClick={item.onClick}
                  className={cn(itemClassName, 'cursor-pointer disabled:cursor-not-allowed')}
                >
                  {content}
                </button>
              )}
            </ListItem>
          )
        })}
      </List>
    </Nav>
  )
}
