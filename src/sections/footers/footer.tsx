import { cva, type VariantProps } from 'class-variance-authority'
import { type FormEvent, type HTMLAttributes, type ReactNode, useState } from 'react'
import { cn } from '../../lib/cn'
import { Button } from '../../components/button/button'
import { Input } from '../../components/input/input'
import { Link } from '../../components/link/link'
import { Box, Heading, Inline, LandmarkFooter, List, ListItem, Text, Stack } from '../../primitives'

export const footerVariants = cva('w-full text-am-foreground', {
  variants: {
    variant: {
      surface: 'bg-am-surface',
      muted: 'bg-am-surface-muted',
    },
    bordered: {
      true: 'border-t border-am-border',
      false: '',
    },
  },
  defaultVariants: {
    variant: 'surface',
    bordered: true,
  },
})

export interface FooterLink {
  label: ReactNode
  href: string
  external?: boolean
}

export interface FooterColumn {
  title: string
  links: readonly FooterLink[]
}

export interface FooterNewsletterConfig {
  title: string
  description?: string
  placeholder?: string
  buttonLabel?: string
  onSubmit?: (email: string) => void
}

export interface FooterProps
  extends HTMLAttributes<HTMLElement>, VariantProps<typeof footerVariants> {
  layout?: 'columns' | 'centered' | 'minimal'
  brand?: ReactNode
  description?: ReactNode
  columns?: readonly FooterColumn[]
  newsletter?: FooterNewsletterConfig
  social?: ReactNode
  copyright?: ReactNode
  bottomLinks?: readonly FooterLink[]
}

/**
 * Semantic page footer supporting multi-column, centered, and minimal layouts with optional newsletter signup.
 */
export function Footer({
  layout = 'columns',
  brand,
  description,
  columns,
  newsletter,
  social,
  copyright,
  bottomLinks,
  variant,
  bordered,
  className,
  children,
  ...props
}: FooterProps) {
  const [email, setEmail] = useState('')
  const hasTopSection = Boolean(
    brand || description || (columns && columns.length > 0) || social || newsletter,
  )
  const hasBottomSection = Boolean(copyright || (bottomLinks && bottomLinks.length > 0))

  const handleNewsletterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (email.trim()) {
      newsletter?.onSubmit?.(email.trim())
      setEmail('')
    }
  }

  return (
    <LandmarkFooter className={cn(footerVariants({ variant, bordered }), className)} {...props}>
      <Box className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
        {layout === 'centered' && hasTopSection ? (
          <Stack space={5} align="center" className="text-center">
            {brand ? <Inline space={0}>{brand}</Inline> : null}
            {description ? (
              typeof description === 'string' || typeof description === 'number' ? (
                <Text variant="body-small" color="muted" className="max-w-md leading-relaxed">
                  {description}
                </Text>
              ) : (
                <Box className="max-w-md text-sm leading-relaxed text-am-muted">{description}</Box>
              )
            ) : null}
            {columns && columns.length > 0 ? (
              <List className="flex flex-wrap items-center justify-center gap-6">
                {columns.flatMap((column) =>
                  column.links.map((link) => (
                    <ListItem key={link.href}>
                      <Link
                        href={link.href}
                        external={link.external}
                        variant="subtle"
                        underline="hover"
                        size="sm"
                      >
                        {link.label}
                      </Link>
                    </ListItem>
                  )),
                )}
              </List>
            ) : null}
            {social ? <Inline space={2}>{social}</Inline> : null}
          </Stack>
        ) : null}

        {layout === 'columns' && hasTopSection ? (
          <Box className="grid grid-cols-1 gap-8 md:grid-cols-12">
            {brand || description || social ? (
              <Stack space={3} className="md:col-span-4">
                {brand ? <Inline space={0}>{brand}</Inline> : null}
                {description ? (
                  typeof description === 'string' || typeof description === 'number' ? (
                    <Text variant="body-small" color="muted" className="max-w-xs leading-relaxed">
                      {description}
                    </Text>
                  ) : (
                    <Box className="max-w-xs text-sm leading-relaxed text-am-muted">
                      {description}
                    </Box>
                  )
                ) : null}
                {social ? (
                  <Inline space={2} className="mt-1">
                    {social}
                  </Inline>
                ) : null}
              </Stack>
            ) : null}

            {columns && columns.length > 0 ? (
              <Box
                className={cn(
                  'grid grid-cols-2 gap-8 sm:grid-cols-3',
                  newsletter
                    ? 'md:col-span-5'
                    : brand || description || social
                      ? 'md:col-span-8'
                      : 'md:col-span-12',
                )}
              >
                {columns.map((column) => (
                  <Stack key={column.title} space={3}>
                    <Heading
                      level={2}
                      variant="caption"
                      color="foreground"
                      className="font-semibold uppercase tracking-wider"
                    >
                      {column.title}
                    </Heading>
                    <List className="flex flex-col gap-2">
                      {column.links.map((link) => (
                        <ListItem key={link.href}>
                          <Link
                            href={link.href}
                            external={link.external}
                            variant="subtle"
                            underline="hover"
                            size="sm"
                          >
                            {link.label}
                          </Link>
                        </ListItem>
                      ))}
                    </List>
                  </Stack>
                ))}
              </Box>
            ) : null}

            {newsletter ? (
              <Stack space={3} className="md:col-span-3">
                <Heading
                  level={2}
                  variant="caption"
                  color="foreground"
                  className="font-semibold uppercase tracking-wider"
                >
                  {newsletter.title}
                </Heading>
                {newsletter.description ? (
                  <Text variant="body-small" color="muted">
                    {newsletter.description}
                  </Text>
                ) : null}
                <form
                  onSubmit={handleNewsletterSubmit}
                  className="flex flex-col gap-2 sm:flex-row sm:items-end"
                >
                  <Input
                    type="email"
                    required
                    label="E-mail"
                    placeholder={newsletter.placeholder ?? 'seu@email.com'}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                  <Button type="submit" variant="primary" className="shrink-0">
                    {newsletter.buttonLabel ?? 'Assinar'}
                  </Button>
                </form>
              </Stack>
            ) : null}
          </Box>
        ) : null}

        {children}

        {hasBottomSection ? (
          <Box
            className={cn(
              'flex flex-col gap-3 text-xs text-am-muted sm:flex-row sm:items-center sm:justify-between',
              ((layout !== 'minimal' && hasTopSection) || children) &&
                'mt-8 border-t border-am-border pt-6',
            )}
          >
            {copyright ? <Box>{copyright}</Box> : null}
            {bottomLinks && bottomLinks.length > 0 ? (
              <List className="flex flex-wrap items-center gap-4">
                {bottomLinks.map((link) => (
                  <ListItem key={link.href}>
                    <Link
                      href={link.href}
                      external={link.external}
                      variant="subtle"
                      underline="hover"
                      size="sm"
                    >
                      {link.label}
                    </Link>
                  </ListItem>
                ))}
              </List>
            ) : null}
          </Box>
        ) : null}
      </Box>
    </LandmarkFooter>
  )
}
