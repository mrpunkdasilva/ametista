import { ArrowRightLeft, GripVertical } from 'lucide-react'
import { type DragEvent, type ReactNode, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Menu, type MenuItemData } from '../../components/menu/menu'
import { cn } from '../../lib/cn'
import {
  Article,
  Box,
  Heading,
  Inline,
  LandmarkHeader,
  List,
  ListItem,
  Text,
  Region,
  Span,
} from '../../primitives'

export interface KanbanCard {
  id: string
  title: string
  description?: string
  tag?: ReactNode
  assignee?: ReactNode
  meta?: ReactNode
}

export interface KanbanColumn {
  id: string
  title: string
  cards: readonly KanbanCard[]
}

export interface KanbanBoardLayoutProps {
  columns: readonly KanbanColumn[]
  onMoveCard?: (cardId: string, toColumnId: string) => void
  className?: string
}

/**
 * Accessible Kanban board layout supporting both drag-and-drop and keyboard-friendly move menus (WCAG 2.2).
 */
export function KanbanBoardLayout({ columns, onMoveCard, className }: KanbanBoardLayoutProps) {
  const [dragging, setDragging] = useState<{ cardId: string; fromColumnId: string } | null>(null)
  const [dragOverColumnId, setDragOverColumnId] = useState<string | null>(null)

  const handleDragStart = (event: DragEvent<HTMLElement>, cardId: string, fromColumnId: string) => {
    if (!onMoveCard) return
    setDragging({ cardId, fromColumnId })
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', JSON.stringify({ cardId, fromColumnId }))
  }

  const handleDragEnd = () => {
    setDragging(null)
    setDragOverColumnId(null)
  }

  const handleDragOver = (event: DragEvent<HTMLElement>, columnId: string) => {
    if (!onMoveCard) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    if (dragOverColumnId !== columnId) {
      setDragOverColumnId(columnId)
    }
  }

  const handleDragLeave = (event: DragEvent<HTMLElement>, columnId: string) => {
    const related = event.relatedTarget as Node | null
    if (related && event.currentTarget.contains(related)) return
    if (dragOverColumnId === columnId) {
      setDragOverColumnId(null)
    }
  }

  const handleDrop = (event: DragEvent<HTMLElement>, targetColumnId: string) => {
    if (!onMoveCard) return
    event.preventDefault()

    let payload = dragging
    if (!payload) {
      try {
        const raw = event.dataTransfer.getData('text/plain')
        if (raw) {
          payload = JSON.parse(raw) as { cardId: string; fromColumnId: string }
        }
      } catch {
        payload = null
      }
    }

    if (payload && payload.fromColumnId !== targetColumnId) {
      onMoveCard(payload.cardId, targetColumnId)
    }

    setDragging(null)
    setDragOverColumnId(null)
  }

  return (
    <Box className={cn('flex w-full gap-4 overflow-x-auto pb-4', className)}>
      {columns.map((column) => {
        const headingId = `kanban-col-${column.id}`
        const otherColumns = columns.filter((target) => target.id !== column.id)
        const isDropTarget = dragOverColumnId === column.id && dragging?.fromColumnId !== column.id

        return (
          <Region
            key={column.id}
            aria-labelledby={headingId}
            onDragOver={(event) => handleDragOver(event, column.id)}
            onDragLeave={(event) => handleDragLeave(event, column.id)}
            onDrop={(event) => handleDrop(event, column.id)}
            className={cn(
              'flex w-80 shrink-0 flex-col rounded-am-lg border p-3 transition-colors',
              isDropTarget
                ? 'border-am-primary bg-am-surface-selected ring-2 ring-am-primary/25'
                : 'border-am-border bg-am-surface-muted',
            )}
          >
            <LandmarkHeader className="mb-3 flex items-center justify-between gap-2 px-1">
              <Heading
                level={2}
                id={headingId}
                variant="body-small"
                color="foreground"
                className="font-semibold"
              >
                {column.title}
              </Heading>
              <Badge tone="neutral">{column.cards.length}</Badge>
            </LandmarkHeader>

            <List className="flex min-h-24 flex-1 flex-col gap-3">
              {column.cards.map((card) => {
                const moveItems: MenuItemData[] = otherColumns.map((target) => ({
                  id: target.id,
                  label: `Mover para ${target.title}`,
                  onSelect: () => onMoveCard?.(card.id, target.id),
                }))
                const isDragging = dragging?.cardId === card.id

                return (
                  <ListItem key={card.id}>
                    <Article
                      draggable={Boolean(onMoveCard)}
                      onDragStart={(event) => handleDragStart(event, card.id, column.id)}
                      onDragEnd={handleDragEnd}
                      className={cn(
                        'rounded-am-md border border-am-border bg-am-surface p-3.5 shadow-am-sm transition-[opacity,transform,box-shadow]',
                        Boolean(onMoveCard) &&
                          'cursor-grab active:cursor-grabbing hover:shadow-am-md',
                        isDragging && 'scale-[0.98] opacity-50',
                      )}
                    >
                      <Box className="flex items-start justify-between gap-2">
                        <Box className="flex items-start gap-1.5">
                          {onMoveCard ? (
                            <GripVertical
                              aria-hidden="true"
                              className="mt-0.5 size-4 shrink-0 text-am-muted"
                            />
                          ) : null}
                          <Heading
                            level={3}
                            variant="body-small"
                            color="foreground"
                            className="font-semibold"
                          >
                            {card.title}
                          </Heading>
                        </Box>
                        {onMoveCard && moveItems.length > 0 ? (
                          <Menu
                            align="end"
                            items={moveItems}
                            trigger={
                              <Button
                                variant="tertiary"
                                size="sm"
                                aria-label={`Mover ${card.title}`}
                                className="h-7 min-h-0 px-2"
                              >
                                <ArrowRightLeft aria-hidden="true" className="size-3.5" />
                              </Button>
                            }
                          />
                        ) : null}
                      </Box>

                      {card.description ? (
                        <Text variant="caption" color="muted" className="mt-1.5">
                          {card.description}
                        </Text>
                      ) : null}

                      {card.tag || card.assignee || card.meta ? (
                        <Box className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-am-border pt-2">
                          <Inline space={2} wrap={false}>
                            {card.tag}
                            {card.meta ? (
                              <Span className="text-xs leading-4 text-am-muted">{card.meta}</Span>
                            ) : null}
                          </Inline>
                          {card.assignee ? <Box>{card.assignee}</Box> : null}
                        </Box>
                      ) : null}
                    </Article>
                  </ListItem>
                )
              })}
            </List>
          </Region>
        )
      })}
    </Box>
  )
}
