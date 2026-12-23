import { cva, type VariantProps } from 'class-variance-authority'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { PanelLeftIcon, CloseIcon, MenuIcon } from '../icon'

const sidebarWidthVariants = cva(
  'shrink-0 border-r border-am-border bg-am-surface max-lg:hidden lg:flex lg:flex-col',
  {
    variants: {
      sidebarWidth: {
        sm: 'lg:w-56',
        md: 'lg:w-64',
        lg: 'lg:w-72',
      },
    },
    defaultVariants: {
      sidebarWidth: 'md',
    },
  },
)

const maxWidthClasses = {
  content: 'max-w-6xl',
  wide: 'max-w-7xl',
  full: 'max-w-none',
} as const

export interface AppShellProps extends VariantProps<typeof sidebarWidthVariants> {
  /** Primary page content rendered inside the `<main>` landmark. */
  children: ReactNode
  /** Optional top header bar content rendered inside `<header>`. */
  header?: ReactNode
  /** Optional navigation or contextual sidebar rendered in an `<aside>` landmark on desktop and a drawer on mobile. */
  sidebar?: ReactNode
  /** Optional footer content rendered inside `<footer>`. */
  footer?: ReactNode
  /** Accessible text for the skip-to-content link. */
  skipLabel?: string
  /** Target element ID for `<main>` and the skip link `href`. */
  mainId?: string
  /** Optional accessible label for `<main>`. */
  mainLabel?: string
  /** Accessible label for the `<aside>` sidebar landmark. */
  sidebarLabel?: string
  /** Accessible label for the mobile menu toggle button. */
  mobileToggleLabel?: string
  /** Accessible label for the mobile menu close button. */
  mobileCloseLabel?: string
  /** Enables a native toggle button in the header to collapse/expand the desktop sidebar. Defaults to `true`. */
  desktopCollapsible?: boolean
  /** Accessible label for the desktop sidebar toggle button. */
  desktopToggleLabel?: string
  /** Controlled open state for the desktop sidebar. */
  desktopSidebarOpen?: boolean
  /** Initial uncontrolled open state for the desktop sidebar. Defaults to `true`. */
  defaultDesktopSidebarOpen?: boolean
  /** Callback fired when the desktop sidebar opens or closes. */
  onDesktopSidebarOpenChange?: (open: boolean) => void
  /** Maximum width constraint applied to the inner `<main>` content wrapper. */
  maxWidth?: keyof typeof maxWidthClasses
  /** Keeps the top header sticky while scrolling and reserves top scroll padding for focused elements. */
  stickyHeader?: boolean
  /** Controlled open state for the mobile sidebar drawer. */
  sidebarOpen?: boolean
  /** Initial uncontrolled open state for the mobile sidebar drawer. */
  defaultSidebarOpen?: boolean
  /** Callback fired when the mobile sidebar drawer opens or closes. */
  onSidebarOpenChange?: (open: boolean) => void
  className?: string
  headerClassName?: string
  sidebarClassName?: string
  mainClassName?: string
  footerClassName?: string
}

/**
 * Responsive application layout shell with a first-focus skip link, semantic landmarks
 * (`<header>`, `<aside>`, `<main>`, `<footer>`), and an accessible collapsible mobile sidebar.
 */
export function AppShell({
  children,
  header,
  sidebar,
  footer,
  skipLabel = 'Skip to main content',
  mainId = 'main-content',
  mainLabel,
  sidebarLabel = 'Sidebar navigation',
  mobileToggleLabel = 'Open navigation menu',
  mobileCloseLabel = 'Close navigation menu',
  desktopCollapsible = true,
  desktopToggleLabel = 'Toggle navigation sidebar',
  desktopSidebarOpen,
  defaultDesktopSidebarOpen = true,
  onDesktopSidebarOpenChange,
  sidebarWidth = 'md',
  maxWidth = 'wide',
  stickyHeader = true,
  sidebarOpen,
  defaultSidebarOpen = false,
  onSidebarOpenChange,
  className,
  headerClassName,
  sidebarClassName,
  mainClassName,
  footerClassName,
}: AppShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useControllableState<boolean>({
    value: sidebarOpen,
    defaultValue: defaultSidebarOpen,
    onChange: onSidebarOpenChange,
  })

  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useControllableState<boolean>({
    value: desktopSidebarOpen,
    defaultValue: defaultDesktopSidebarOpen,
    onChange: onDesktopSidebarOpenChange,
  })

  const mobileDrawerId = useId()
  const desktopAsideId = useId()
  const mainRef = useRef<HTMLElement>(null)
  const toggleBtnRef = useRef<HTMLButtonElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const wasOpenRef = useRef(isSidebarOpen)

  useEffect(() => {
    if (isSidebarOpen && !wasOpenRef.current) {
      queueMicrotask(() => {
        closeBtnRef.current?.focus()
      })
    } else if (!isSidebarOpen && wasOpenRef.current) {
      queueMicrotask(() => {
        toggleBtnRef.current?.focus()
      })
    }
    wasOpenRef.current = isSidebarOpen
  }, [isSidebarOpen])

  useEffect(() => {
    if (!isSidebarOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setIsSidebarOpen(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isSidebarOpen, setIsSidebarOpen])

  const hasHeader = Boolean(header)
  const hasSidebar = Boolean(sidebar)

  return (
    <div
      className={cn(
        'flex min-h-dvh flex-col bg-am-background text-am-foreground',
        stickyHeader && 'scroll-pt-20',
        className,
      )}
    >
      <a
        href={`#${mainId}`}
        onClick={() => {
          mainRef.current?.focus()
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-am-md focus:bg-am-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-am-primary-fg focus:shadow-am-md"
      >
        {skipLabel}
      </a>

      {hasHeader || hasSidebar ? (
        <header
          className={cn(
            'shrink-0 border-b border-am-border bg-am-surface',
            stickyHeader && 'sticky top-0 z-30',
            !hasHeader && !desktopCollapsible && 'lg:hidden',
            headerClassName,
          )}
        >
          <div className="flex min-h-16 items-center gap-3 px-4 sm:px-6">
            {hasSidebar ? (
              <button
                ref={toggleBtnRef}
                type="button"
                aria-expanded={isSidebarOpen}
                aria-controls={mobileDrawerId}
                aria-label={mobileToggleLabel}
                onClick={() => setIsSidebarOpen(true)}
                className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted lg:hidden"
              >
                <MenuIcon aria-hidden="true" className="size-5" />
              </button>
            ) : null}
            {hasSidebar && desktopCollapsible ? (
              <button
                type="button"
                aria-expanded={isDesktopSidebarOpen}
                aria-controls={desktopAsideId}
                aria-label={desktopToggleLabel}
                onClick={() => setIsDesktopSidebarOpen(!isDesktopSidebarOpen)}
                className="max-lg:hidden inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted lg:inline-flex"
              >
                <PanelLeftIcon aria-hidden="true" className="size-5" />
              </button>
            ) : null}
            {header ? <div className="min-w-0 flex-1">{header}</div> : null}
          </div>
        </header>
      ) : null}

      <div className="flex min-h-0 flex-1">
        {hasSidebar && isDesktopSidebarOpen ? (
          <aside
            id={desktopAsideId}
            aria-label={sidebarLabel}
            className={cn(sidebarWidthVariants({ sidebarWidth }), sidebarClassName)}
          >
            <div
              className={cn(
                'flex min-h-0 flex-1 flex-col overflow-y-auto p-4',
                stickyHeader ? 'lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)]' : 'lg:h-dvh',
              )}
            >
              {sidebar}
            </div>
          </aside>
        ) : null}

        <main
          ref={mainRef}
          id={mainId}
          tabIndex={-1}
          aria-label={mainLabel}
          className={cn('min-w-0 flex-1 focus:outline-none', mainClassName)}
        >
          <div
            className={cn('mx-auto w-full px-4 py-6 sm:px-6 lg:px-8', maxWidthClasses[maxWidth])}
          >
            {children}
          </div>
        </main>
      </div>

      {footer ? (
        <footer
          className={cn(
            'shrink-0 border-t border-am-border bg-am-surface px-4 py-4 sm:px-6',
            footerClassName,
          )}
        >
          {footer}
        </footer>
      ) : null}

      {hasSidebar && isSidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-am-backdrop"
          />
          <div
            id={mobileDrawerId}
            role="dialog"
            aria-modal="true"
            aria-label={sidebarLabel}
            className="fixed inset-y-0 left-0 z-10 flex w-72 max-w-[85vw] flex-col border-r border-am-border bg-am-surface text-am-foreground shadow-am-md"
          >
            <div className="flex min-h-16 items-center justify-between border-b border-am-border px-4">
              <span className="text-sm font-semibold text-am-foreground">{sidebarLabel}</span>
              <button
                ref={closeBtnRef}
                type="button"
                aria-label={mobileCloseLabel}
                onClick={() => setIsSidebarOpen(false)}
                className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-am-md text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground"
              >
                <CloseIcon aria-hidden="true" className="size-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">{sidebar}</div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
