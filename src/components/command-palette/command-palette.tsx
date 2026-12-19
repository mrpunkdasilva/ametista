import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { CloseIcon, SearchIcon } from '../icon'
import {
  isValidElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { cn } from '../../lib/cn'

export interface CommandPaletteItem {
  /** Unique identifier for the command item. */
  id: string
  /** Visible label used for display and search filtering. */
  label: string
  /** Optional keyboard shortcut hint displayed on the right. */
  shortcut?: string
  /** Optional decorative icon rendered before the label. */
  icon?: ReactNode
  /** Callback executed when the command is selected. */
  onSelect: () => void
}

export interface CommandPaletteGroup {
  /** Section heading for this group of commands. */
  heading: string
  /** Commands belonging to this group. */
  items: readonly CommandPaletteItem[]
}

export interface CommandPaletteProps {
  /** Controlled open state of the command palette. */
  open?: boolean
  /** Default open state when uncontrolled. */
  defaultOpen?: boolean
  /** Callback fired when the open state changes. */
  onOpenChange?: (open: boolean) => void
  /** Optional trigger element that opens the palette. */
  trigger?: ReactNode
  /** Grouped list of commands available in the palette. */
  groups: readonly CommandPaletteGroup[]
  /** Placeholder and accessible label for the search input. */
  placeholder?: string
  /** Message displayed when no commands match the filter query. */
  emptyMessage?: string
  /** Accessible dialog title announced to screen readers. */
  title?: string
  className?: string
}

export function CommandPalette({
  open,
  defaultOpen = false,
  onOpenChange,
  trigger,
  groups,
  placeholder = 'Buscar comando...',
  emptyMessage = 'Nenhum comando encontrado.',
  title = 'Paleta de comandos',
  className,
}: CommandPaletteProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const baseId = useId()
  const listboxId = `${baseId}-listbox`

  const isControlled = open !== undefined
  const isOpen = isControlled ? open : uncontrolledOpen

  useEffect(() => {
    if (!isOpen) return
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus()
    })
    return () => cancelAnimationFrame(frame)
  }, [isOpen])

  const setOpen = (nextOpen: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(nextOpen)
    }
    if (!nextOpen) {
      setQuery('')
      setActiveIndex(0)
    }
    onOpenChange?.(nextOpen)
  }

  const filteredGroups = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return groups

    return groups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => item.label.toLowerCase().includes(normalized)),
      }))
      .filter((group) => group.items.length > 0)
  }, [groups, query])

  const flatItems = useMemo(
    () => filteredGroups.flatMap((group) => group.items),
    [filteredGroups],
  )

  const clampedIndex =
    flatItems.length === 0 ? -1 : Math.min(Math.max(activeIndex, 0), flatItems.length - 1)
  const activeItem = clampedIndex >= 0 ? flatItems[clampedIndex] : undefined
  const activeOptionId = activeItem ? `${baseId}-option-${activeItem.id}` : undefined

  const handleSelectItem = (item: CommandPaletteItem) => {
    item.onSelect()
    setOpen(false)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (flatItems.length === 0) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((prev) => (prev + 1) % flatItems.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length)
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActiveIndex(flatItems.length - 1)
    } else if (event.key === 'Enter' && activeItem) {
      event.preventDefault()
      handleSelectItem(activeItem)
    }
  }

  let runningIndex = 0

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={setOpen}>
      {trigger ? (
        isValidElement(trigger) ? (
          <DialogPrimitive.Trigger render={trigger} />
        ) : (
          <DialogPrimitive.Trigger>{trigger}</DialogPrimitive.Trigger>
        )
      ) : null}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-am-backdrop transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <DialogPrimitive.Popup
          className={cn(
            'fixed top-[18%] left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-am-lg border border-am-border bg-am-surface text-am-foreground shadow-am-md transition-[opacity,transform]',
            'data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
            className,
          )}
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Digite para filtrar comandos e use as setas do teclado para navegar.
          </DialogPrimitive.Description>

          <div className="flex items-center gap-2.5 border-b border-am-border px-3.5 py-2.5">
            <SearchIcon aria-hidden="true" className="size-4 shrink-0 text-am-muted" />
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-label={placeholder}
              aria-expanded={true}
              aria-controls={listboxId}
              aria-activedescendant={activeOptionId}
              aria-autocomplete="list"
              placeholder={placeholder}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setActiveIndex(0)
              }}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent text-sm text-am-foreground placeholder:text-am-muted focus:outline-none"
            />
            <DialogPrimitive.Close
              aria-label="Fechar paleta de comandos"
              className="rounded-am-sm p-1 text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground"
            >
              <CloseIcon aria-hidden="true" className="size-4" />
            </DialogPrimitive.Close>
          </div>

          <div
            id={listboxId}
            role="listbox"
            aria-label={title}
            className="max-h-80 overflow-y-auto p-2"
          >
            {filteredGroups.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-am-muted">{emptyMessage}</p>
            ) : (
              filteredGroups.map((group) => {
                const headingId = `${baseId}-group-${group.heading.toLowerCase().replace(/\s+/g, '-')}`
                return (
                  <div
                    key={group.heading}
                    role="group"
                    aria-labelledby={headingId}
                    className="mb-2 last:mb-0"
                  >
                    <div
                      id={headingId}
                      className="px-2.5 py-1.5 text-xs font-semibold text-am-muted"
                    >
                      {group.heading}
                    </div>
                    {group.items.map((item) => {
                      const itemIndex = runningIndex++
                      const isActive = itemIndex === clampedIndex
                      const optionId = `${baseId}-option-${item.id}`

                      return (
                        <button
                          key={item.id}
                          id={optionId}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(itemIndex)}
                          onClick={() => handleSelectItem(item)}
                          className={cn(
                            'flex w-full items-center justify-between gap-3 rounded-am-md px-2.5 py-2 text-left text-sm transition-colors',
                            isActive
                              ? 'bg-am-surface-muted text-am-foreground'
                              : 'text-am-foreground hover:bg-am-surface-muted',
                          )}
                        >
                          <span className="flex items-center gap-2.5">
                            {item.icon ? (
                              <span aria-hidden="true" className="text-am-muted">
                                {item.icon}
                              </span>
                            ) : null}
                            <span>{item.label}</span>
                          </span>
                          {item.shortcut ? (
                            <kbd className="rounded-am-sm border border-am-border bg-am-background px-1.5 py-0.5 text-xs font-medium text-am-muted">
                              {item.shortcut}
                            </kbd>
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
                )
              })
            )}
          </div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
