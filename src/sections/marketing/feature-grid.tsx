import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Article, Box, Grid, Heading, Text, Region, Span, Stack } from '../../primitives'

export interface FeatureGridItem {
  id: string
  title: string
  description: string
  icon?: ReactNode
}

export interface FeatureGridProps {
  /** Optional eyebrow label above the title. */
  eyebrow?: string
  /** Optional section heading. */
  title?: string
  /** Optional section description. */
  description?: string
  /** Number of columns on large screens. */
  columns?: 2 | 3 | 4
  /** Feature items to render in the grid. */
  items: readonly FeatureGridItem[]
  /** Optional class name for the outer section. */
  className?: string
}

const gridColumnsMap = {
  2: { mobile: 1, tablet: 2 },
  3: { mobile: 1, tablet: 2, desktop: 3 },
  4: { mobile: 1, tablet: 2, desktop: 4 },
} as const

/**
 * Responsive feature grid with optional eyebrow, heading, description, and icons.
 */
export function FeatureGrid({
  eyebrow,
  title,
  description,
  columns = 3,
  items,
  className,
}: FeatureGridProps) {
  return (
    <Region className={cn('w-full py-12', className)}>
      <Stack space={10} className="mx-auto max-w-6xl px-4 sm:px-6">
        {(eyebrow || title || description) ? (
          <Stack space={2} className="max-w-2xl">
            {eyebrow ? (
              <Span className="text-xs font-semibold tracking-wider text-am-primary uppercase">
                {eyebrow}
              </Span>
            ) : null}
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

        <Grid columns={gridColumnsMap[columns]} space={6}>
          {items.map((item) => (
            <Article
              key={item.id}
              padding={6}
              background="surface"
              radius="lg"
              border
              className="flex flex-col gap-3 shadow-am-sm"
            >
              {item.icon ? (
                <Box
                  aria-hidden="true"
                  className="inline-flex size-10 items-center justify-center rounded-am-md bg-am-secondary text-am-secondary-fg"
                >
                  {item.icon}
                </Box>
              ) : null}
              <Heading level={3} className="text-base font-semibold text-am-foreground">
                {item.title}
              </Heading>
              <Text variant="body-small" color="muted" className="leading-relaxed">
                {item.description}
              </Text>
            </Article>
          ))}
        </Grid>
      </Stack>
    </Region>
  )
}
