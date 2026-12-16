import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Box, Heading, Inline, Text, Region, Stack } from '../../primitives'

export interface CTABannerProps {
  /** Main call-to-action heading. */
  title: string
  /** Optional supporting copy. */
  description?: string
  /** Primary action element (typically a Button or Link). */
  primaryAction: ReactNode
  /** Optional secondary action element. */
  secondaryAction?: ReactNode
  /** Visual surface variant. */
  variant?: 'primary' | 'muted' | 'dark'
  /** Content alignment layout. */
  align?: 'center' | 'split'
  /** Optional class name for the outer section. */
  className?: string
}

const bannerVariants = {
  primary: 'bg-am-primary text-am-primary-fg',
  muted: 'border border-am-border bg-am-surface-muted text-am-foreground',
  dark: 'bg-am-foreground text-am-background',
} as const

/**
 * Call-to-action banner supporting centered and split layouts across surface variants.
 */
export function CTABanner({
  title,
  description,
  primaryAction,
  secondaryAction,
  variant = 'primary',
  align = 'center',
  className,
}: CTABannerProps) {
  const isMuted = variant === 'muted'

  return (
    <Region className={cn('w-full py-8', className)}>
      <Box className="mx-auto max-w-6xl px-4 sm:px-6">
        <Box
          radius="lg"
          className={cn(
            'flex flex-col gap-6 p-8 sm:p-10',
            bannerVariants[variant],
            align === 'center'
              ? 'items-center text-center'
              : 'lg:flex-row lg:items-center lg:justify-between',
          )}
        >
          <Stack space={2} className={align === 'center' ? 'max-w-2xl' : 'max-w-xl'}>
            <Heading
              level={2}
              className="text-2xl font-bold tracking-tight text-inherit sm:text-3xl"
            >
              {title}
            </Heading>
            {description ? (
              <Text
                className={cn(
                  'text-sm sm:text-base',
                  isMuted ? 'text-am-muted' : 'text-inherit opacity-90',
                )}
              >
                {description}
              </Text>
            ) : null}
          </Stack>

          <Inline
            space={3}
            className={align === 'center' ? 'justify-center' : 'shrink-0'}
          >
            {primaryAction}
            {secondaryAction}
          </Inline>
        </Box>
      </Box>
    </Region>
  )
}
