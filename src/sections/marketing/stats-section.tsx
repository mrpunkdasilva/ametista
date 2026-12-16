import { cn } from '../../lib/cn'
import {
  Box,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Heading,
  Text,
  Region,
  Stack,
} from '../../primitives'

export interface StatItem {
  value: string
  label: string
  description?: string
}

export interface StatsSectionProps {
  /** Optional section heading. */
  title?: string
  /** Optional section description. */
  description?: string
  /** Key metrics to highlight. */
  items: readonly StatItem[]
  /** Optional class name for the outer section. */
  className?: string
}

/**
 * Metrics and social proof section displaying key numbers with labels and descriptions.
 */
export function StatsSection({ title, description, items, className }: StatsSectionProps) {
  return (
    <Region className={cn('w-full py-12', className)}>
      <Stack space={8} className="mx-auto max-w-6xl px-4 sm:px-6">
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

        <DescriptionList className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <Box
              key={item.label}
              padding={6}
              background="surface"
              radius="lg"
              border
              className="flex flex-col gap-1.5 shadow-am-sm"
            >
              <DescriptionDetails className="text-3xl font-bold tracking-tight text-am-primary">
                {item.value}
              </DescriptionDetails>
              <DescriptionTerm className="text-sm font-semibold text-am-foreground">
                {item.label}
              </DescriptionTerm>
              {item.description ? (
                <DescriptionDetails className="text-xs text-am-muted">
                  {item.description}
                </DescriptionDetails>
              ) : null}
            </Box>
          ))}
        </DescriptionList>
      </Stack>
    </Region>
  )
}
