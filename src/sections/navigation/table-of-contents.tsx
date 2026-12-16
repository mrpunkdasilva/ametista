import { cn } from '../../lib/cn'
import { List, ListItem, Nav, Text } from '../../primitives'

export interface TableOfContentsItem {
  id: string
  label: string
  level?: 2 | 3
}

export interface TableOfContentsProps {
  items: readonly TableOfContentsItem[]
  activeId?: string
  title?: string
  onSelect?: (id: string) => void
  className?: string
}

/**
 * Sticky in-page anchor navigation ("Nesta página") for documentation and long articles.
 */
export function TableOfContents({
  items,
  activeId,
  title = 'Nesta página',
  onSelect,
  className,
}: TableOfContentsProps) {
  return (
    <Nav aria-label={title} className={cn('w-full', className)}>
      <Text variant="eyebrow" color="foreground" className="mb-3 tracking-wider">
        {title}
      </Text>
      <List className="flex flex-col border-l border-am-border">
        {items.map((item) => {
          const isActive = item.id === activeId
          return (
            <ListItem key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={(event) => {
                  if (onSelect) {
                    event.preventDefault()
                    onSelect(item.id)
                  }
                }}
                className={cn(
                  '-ml-px block border-l-2 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                  item.level === 3 ? 'pl-6' : 'pl-3',
                  isActive
                    ? 'border-am-primary font-semibold text-am-primary'
                    : 'border-transparent text-am-muted hover:border-am-border hover:text-am-foreground',
                )}
              >
                {item.label}
              </a>
            </ListItem>
          )
        })}
      </List>
    </Nav>
  )
}
