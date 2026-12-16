import { Search } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Accordion } from '../../components/accordion/accordion'
import { Input } from '../../components/input/input'
import { cn } from '../../lib/cn'
import { Heading, Text, Region, Stack } from '../../primitives'

export interface FAQItem {
  value: string
  title: string
  content: ReactNode
}

export interface FAQSectionProps {
  /** Optional section heading. */
  title?: string
  /** Optional section subtitle. */
  description?: string
  /** Enables a search input to filter FAQ items by title or text content. */
  searchable?: boolean
  /** Placeholder text for the search input. */
  searchPlaceholder?: string
  /** Message displayed when search yields no results. */
  emptyMessage?: string
  /** FAQ items rendered inside the Accordion. */
  items: readonly FAQItem[]
  /** Whether multiple FAQ items can stay open simultaneously. */
  multiple?: boolean
  /** Optional class name for the outer section. */
  className?: string
}

/**
 * Frequently Asked Questions section built on top of `Accordion`
 * with optional live text filtering.
 */
export function FAQSection({
  title,
  description,
  searchable = false,
  searchPlaceholder = 'Buscar pergunta...',
  emptyMessage = 'Nenhuma pergunta encontrada para a busca informada.',
  items,
  multiple = false,
  className,
}: FAQSectionProps) {
  const [query, setQuery] = useState('')

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return items

    return items.filter((item) => {
      const titleMatch = item.title.toLowerCase().includes(normalized)
      const contentMatch =
        typeof item.content === 'string' && item.content.toLowerCase().includes(normalized)
      return titleMatch || contentMatch
    })
  }, [items, query])

  return (
    <Region className={cn('w-full py-12', className)}>
      <Stack space={6} className="mx-auto max-w-3xl px-4 sm:px-6">
        {(title || description) ? (
          <Stack space={2} className="text-center">
            {title ? (
              <Heading level={2} className="text-3xl font-bold tracking-tight text-am-foreground">
                {title}
              </Heading>
            ) : null}
            {description ? (
              <Text color="muted" className="text-base">
                {description}
              </Text>
            ) : null}
          </Stack>
        ) : null}

        {searchable ? (
          <Input
            label="Buscar nas perguntas frequentes"
            hideLabel
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            prefix={<Search aria-hidden="true" className="size-4" />}
          />
        ) : null}

        {filteredItems.length > 0 ? (
          <Accordion items={filteredItems} multiple={multiple} />
        ) : (
          <Text
            variant="body-small"
            color="muted"
            className="rounded-am-md border border-am-border bg-am-surface-muted p-6 text-center"
          >
            {emptyMessage}
          </Text>
        )}
      </Stack>
    </Region>
  )
}
