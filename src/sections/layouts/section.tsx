import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Box, Heading, Text, Region, Span, Stack } from '../../primitives'

export const sectionVariants = cva('w-full', {
  variants: {
    surface: {
      default: 'bg-am-background text-am-foreground',
      muted: 'bg-am-surface-muted text-am-foreground',
      primary: 'bg-am-secondary text-am-secondary-fg',
      dark: 'bg-am-foreground text-am-background',
    },
    spacing: {
      compact: 'py-8 sm:py-12',
      default: 'py-12 sm:py-16',
      spacious: 'py-16 sm:py-24',
    },
  },
  defaultVariants: {
    surface: 'default',
    spacing: 'default',
  },
})

const containerClasses = {
  md: 'max-w-4xl',
  lg: 'max-w-6xl',
  xl: 'max-w-7xl',
  full: 'max-w-none',
} as const

export interface SectionProps
  extends Omit<HTMLAttributes<HTMLElement>, 'title'>, VariantProps<typeof sectionVariants> {
  eyebrow?: ReactNode
  title?: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  container?: 'md' | 'lg' | 'xl' | 'full'
}

/**
 * Semantic page section with optional header block, surface tone, and container width.
 */
export function Section({
  eyebrow,
  title,
  description,
  align = 'left',
  container = 'lg',
  surface,
  spacing,
  className,
  children,
  ...props
}: SectionProps) {
  const hasHeader = Boolean(eyebrow || title || description)

  return (
    <Region className={cn(sectionVariants({ surface, spacing }), className)} {...props}>
      <Box className={cn('mx-auto px-4 sm:px-6', containerClasses[container])}>
        {hasHeader ? (
          <Stack
            space={2}
            className={cn(
              'mb-8 sm:mb-10',
              align === 'center' && 'mx-auto max-w-2xl items-center text-center',
            )}
          >
            {eyebrow ? (
              <Span className="text-xs font-semibold uppercase tracking-wider text-am-primary">
                {eyebrow}
              </Span>
            ) : null}
            {title ? (
              <Heading
                level={2}
                variant="title-2"
                className="text-inherit text-2xl font-bold tracking-tight sm:text-3xl"
              >
                {title}
              </Heading>
            ) : null}
            {description ? (
              <Text className="text-inherit max-w-2xl text-sm leading-relaxed opacity-85 sm:text-base">
                {description}
              </Text>
            ) : null}
          </Stack>
        ) : null}
        {children}
      </Box>
    </Region>
  )
}
