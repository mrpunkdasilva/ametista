import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Aside, Box, Heading, Main, Text, Stack } from '../../primitives'

export interface AuthLayoutProps {
  variant?: 'centered' | 'split'
  brand?: ReactNode
  title: string
  description?: string
  aside?: ReactNode
  footer?: ReactNode
  children: ReactNode
  className?: string
}

/**
 * Authentication layout supporting centered card mode and split-screen highlight mode.
 */
export function AuthLayout({
  variant = 'centered',
  brand,
  title,
  description,
  aside,
  footer,
  children,
  className,
}: AuthLayoutProps) {
  if (variant === 'split') {
    return (
      <Box
        className={cn(
          'grid min-h-dvh bg-am-background text-am-foreground lg:grid-cols-2',
          className,
        )}
      >
        <Main className="flex flex-col justify-center px-6 py-12 sm:px-10 lg:px-16">
          <Box className="mx-auto w-full max-w-md space-y-6">
            {brand ? <Box>{brand}</Box> : null}
            <Stack space={2}>
              <Heading
                level={1}
                variant="title-2"
                className="text-2xl font-bold tracking-tight sm:text-3xl"
              >
                {title}
              </Heading>
              {description ? (
                <Text variant="body-small" color="muted">
                  {description}
                </Text>
              ) : null}
            </Stack>
            <Box>{children}</Box>
            {footer ? <Box className="pt-2 text-sm text-am-muted">{footer}</Box> : null}
          </Box>
        </Main>

        <Aside
          aria-label="Destaques"
          className="hidden flex-col justify-center border-l border-am-border bg-am-surface-muted p-10 lg:flex lg:p-16"
        >
          <Box className="mx-auto w-full max-w-lg">{aside}</Box>
        </Aside>
      </Box>
    )
  }

  return (
    <Main
      className={cn(
        'flex min-h-dvh flex-col items-center justify-center bg-am-background px-4 py-12 text-am-foreground sm:px-6',
        className,
      )}
    >
      <Box className="w-full max-w-md space-y-6">
        {brand ? <Box className="flex justify-center">{brand}</Box> : null}

        <Box className="rounded-am-lg border border-am-border bg-am-surface p-6 shadow-am-sm sm:p-8">
          <Stack space={2} className="text-center">
            <Heading level={1} variant="title-2" className="text-2xl font-bold tracking-tight">
              {title}
            </Heading>
            {description ? (
              <Text variant="body-small" color="muted">
                {description}
              </Text>
            ) : null}
          </Stack>
          <Box className="mt-6">{children}</Box>
        </Box>

        {footer ? <Box className="text-center text-sm text-am-muted">{footer}</Box> : null}
      </Box>
    </Main>
  )
}
