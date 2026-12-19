import { ArrowLeft, ArrowRight, ChevronDown, Menu } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Button } from '../../components/button/button'
import { Drawer } from '../../components/drawer/drawer'
import { cn } from '../../lib/cn'
import {
  Article,
  Aside,
  Box,
  Heading,
  LandmarkHeader,
  List,
  ListItem,
  Main,
  Nav,
  Text,
  Span,
} from '../../primitives'

export interface DocsTocItem {
  id: string
  label: string
  level?: 2 | 3
}

export interface DocsPageLink {
  title: string
  href?: string
  onClick?: () => void
}

export interface DocsLayoutProps {
  sidebar: ReactNode
  header?: ReactNode
  breadcrumb?: ReactNode
  eyebrow?: string
  title?: string
  description?: string
  toc?: readonly DocsTocItem[]
  activeTocId?: string
  onSelectToc?: (id: string) => void
  prevPage?: DocsPageLink
  nextPage?: DocsPageLink
  children: ReactNode
  className?: string
}

/**
 * Responsive three-column documentation layout with mobile drawer navigation, collapsible mobile TOC, readable prose column, and prev/next page cards.
 */
export function DocsLayout({
  sidebar,
  header,
  breadcrumb,
  eyebrow,
  title,
  description,
  toc,
  activeTocId,
  onSelectToc,
  prevPage,
  nextPage,
  children,
  className,
}: DocsLayoutProps) {
  const [mobileTocOpen, setMobileTocOpen] = useState(false)

  const renderTocList = (onItemClick?: () => void) => (
    <List className="space-y-1 border-l border-am-border">
      {toc?.map((item) => {
        const isActive = item.id === activeTocId
        return (
          <ListItem key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={isActive ? 'location' : undefined}
              onClick={(event) => {
                if (onSelectToc) {
                  event.preventDefault()
                  onSelectToc(item.id)
                }
                onItemClick?.()
              }}
              className={cn(
                '-ml-px block border-l-2 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                item.level === 3 ? 'pl-6' : 'pl-3',
                isActive
                  ? 'border-am-primary font-semibold text-am-primary'
                  : 'border-transparent text-am-muted hover:border-am-border hover:text-am-foreground',
              )}
            >
              {item.label}
            </a>
          </ListItem>
        )
      })}
    </List>
  )

  return (
    <Box className={cn('min-h-dvh bg-am-background text-am-foreground', className)}>
      {header}

      {/* Mobile / tablet compact navigation bar */}
      <Box className="sticky top-0 z-30 border-b border-am-border bg-am-surface/95 px-4 py-2.5 backdrop-blur-sm lg:hidden">
        <Box className="flex items-center justify-between gap-2">
          <Drawer
            title="Documentation"
            side="right"
            trigger={
              <Button
                variant="tertiary"
                size="sm"
                startIcon={<Menu aria-hidden="true" className="size-4" />}
              >
                Menu
              </Button>
            }
          >
            {sidebar}
          </Drawer>

          {toc && toc.length > 0 ? (
            <button
              type="button"
              aria-expanded={mobileTocOpen}
              onClick={() => setMobileTocOpen((prev) => !prev)}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-am-sm px-2.5 py-1.5 text-xs font-medium text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
            >
              <Span>On this page</Span>
              <ChevronDown
                aria-hidden="true"
                className={cn('size-3.5 transition-transform', mobileTocOpen && 'rotate-180')}
              />
            </button>
          ) : null}
        </Box>

        {mobileTocOpen && toc && toc.length > 0 ? (
          <Nav aria-label="Mobile page sections" className="mt-3 border-t border-am-border pt-3">
            {renderTocList(() => setMobileTocOpen(false))}
          </Nav>
        ) : null}
      </Box>

      <Box className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-10 lg:py-10">
        <Aside aria-label="Navegação da documentação" className="hidden w-64 shrink-0 lg:block">
          <Box className="rounded-am-lg border border-am-border bg-am-surface p-4 lg:sticky lg:top-8 lg:max-h-[calc(100dvh-4rem)] lg:overflow-y-auto">
            {sidebar}
          </Box>
        </Aside>

        <Main className="min-w-0 flex-1">
          <Article className="mx-auto max-w-3xl space-y-6 sm:space-y-8">
            {breadcrumb || eyebrow || title || description ? (
              <LandmarkHeader className="space-y-2.5 border-b border-am-border pb-5 sm:space-y-3 sm:pb-6">
                {breadcrumb ? <Box>{breadcrumb}</Box> : null}
                {eyebrow ? (
                  <Text variant="eyebrow" color="primary" className="tracking-wider">
                    {eyebrow}
                  </Text>
                ) : null}
                {title ? (
                  <Heading
                    level={1}
                    variant="title-1"
                    color="foreground"
                    className="text-2xl font-bold tracking-tight sm:text-4xl"
                  >
                    {title}
                  </Heading>
                ) : null}
                {description ? (
                  <Text color="muted" className="text-sm leading-relaxed sm:text-lg">
                    {description}
                  </Text>
                ) : null}
              </LandmarkHeader>
            ) : null}

            <Box className="space-y-5 text-sm leading-6 text-am-foreground/90 sm:space-y-6 sm:text-base sm:leading-7">
              {children}
            </Box>

            {prevPage || nextPage ? (
              <Nav
                aria-label="Pagination"
                className="grid grid-cols-1 gap-3 border-t border-am-border pt-6 sm:grid-cols-2 sm:gap-4"
              >
                {prevPage ? (
                  <a
                    href={prevPage.href ?? '#prev'}
                    onClick={(event) => {
                      if (prevPage.onClick) {
                        event.preventDefault()
                        prevPage.onClick()
                      }
                    }}
                    className="group flex flex-col gap-1 rounded-am-lg border border-am-border bg-am-surface p-4 transition-colors hover:border-am-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                  >
                    <Span className="inline-flex items-center gap-1.5 text-xs font-medium text-am-muted">
                      <ArrowLeft aria-hidden="true" className="size-3.5" />
                      Previous
                    </Span>
                    <Span className="text-sm font-semibold text-am-foreground group-hover:text-am-primary">
                      {prevPage.title}
                    </Span>
                  </a>
                ) : (
                  <Box className="hidden sm:block" />
                )}

                {nextPage ? (
                  <a
                    href={nextPage.href ?? '#next'}
                    onClick={(event) => {
                      if (nextPage.onClick) {
                        event.preventDefault()
                        nextPage.onClick()
                      }
                    }}
                    className="group flex flex-col items-end gap-1 rounded-am-lg border border-am-border bg-am-surface p-4 text-right transition-colors hover:border-am-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                  >
                    <Span className="inline-flex items-center gap-1.5 text-xs font-medium text-am-muted">
                      Next
                      <ArrowRight aria-hidden="true" className="size-3.5" />
                    </Span>
                    <Span className="text-sm font-semibold text-am-foreground group-hover:text-am-primary">
                      {nextPage.title}
                    </Span>
                  </a>
                ) : (
                  <Box className="hidden sm:block" />
                )}
              </Nav>
            ) : null}
          </Article>
        </Main>

        {toc && toc.length > 0 ? (
          <Aside aria-label="On this page" className="hidden w-56 shrink-0 xl:block">
            <Nav aria-label="Page sections" className="sticky top-8 space-y-3">
              <Heading
                level={2}
                variant="caption"
                color="foreground"
                className="font-semibold uppercase tracking-wider"
              >
                On this page
              </Heading>
              {renderTocList()}
            </Nav>
          </Aside>
        ) : null}
      </Box>
    </Box>
  )
}
