import { cn } from '../../lib/cn'
import { Box, List, ListItem, Region, Span } from '../../primitives'
import { Badge } from '../badge/badge'

export interface StoryCarouselItem {
  id: string
  title: string
  subtitle?: string
  image?: string
  badge?: string
  active?: boolean
  onSelect?: () => void
}

export interface StoryCarouselProps {
  /** Story items displayed in a horizontal scrollable strip. */
  items: readonly StoryCarouselItem[]
  /** Accessible label for the story strip region. */
  ariaLabel?: string
  /** Optional class name for the outer container. */
  className?: string
}

/**
 * Horizontal story-style carousel with circular/card previews, optional badge,
 * and active selection state.
 */
export function StoryCarousel({
  items,
  ariaLabel = 'Destaques em formato story',
  className,
}: StoryCarouselProps) {
  if (items.length === 0) {
    return null
  }

  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      <List className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => {
          const initials = item.title
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() ?? '')
            .join('')

          return (
            <ListItem key={item.id} className="shrink-0 snap-start">
              <button
                type="button"
                onClick={item.onSelect}
                aria-pressed={item.active !== undefined ? item.active : undefined}
                className={cn(
                  'group flex w-28 flex-col items-center gap-2 rounded-am-lg p-2 text-center transition-colors hover:bg-am-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                )}
              >
                <Box className="relative">
                  <Box
                    className={cn(
                      'flex size-18 items-center justify-center overflow-hidden rounded-am-full border-2 bg-am-surface-muted p-0.5 transition-transform group-hover:scale-105',
                      item.active
                        ? 'border-am-primary ring-2 ring-am-primary/30'
                        : 'border-am-border',
                    )}
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt=""
                        aria-hidden="true"
                        className="size-full rounded-am-full object-cover"
                      />
                    ) : (
                      <Span
                        aria-hidden="true"
                        className="flex size-full items-center justify-center rounded-am-full bg-am-secondary text-sm font-semibold text-am-secondary-fg"
                      >
                        {initials}
                      </Span>
                    )}
                  </Box>
                  {item.badge ? (
                    <Badge
                      tone={item.active ? 'primary' : 'neutral'}
                      appearance={item.active ? 'solid' : 'soft'}
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 text-[10px]"
                    >
                      {item.badge}
                    </Badge>
                  ) : null}
                </Box>
                <Box className="flex w-full flex-col gap-0.5">
                  <Span className="truncate text-xs font-semibold text-am-foreground">
                    {item.title}
                  </Span>
                  {item.subtitle ? (
                    <Span className="truncate text-[11px] text-am-muted">{item.subtitle}</Span>
                  ) : null}
                </Box>
              </button>
            </ListItem>
          )
        })}
      </List>
    </Region>
  )
}
