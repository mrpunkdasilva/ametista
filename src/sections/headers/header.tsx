import { cva, type VariantProps } from 'class-variance-authority'
import { X } from 'lucide-react'
import { type HTMLAttributes, type ReactNode, useState } from 'react'
import { cn } from '../../lib/cn'
import { Box, Inline, LandmarkHeader, Span, Stack } from '../../primitives'
import { HamburgerMenu, type HamburgerMenuItem } from '../menus/hamburger-menu'

export const headerVariants = cva('w-full text-am-foreground transition-colors', {
  variants: {
    variant: {
      surface: 'bg-am-surface/95 backdrop-blur-sm',
      muted: 'bg-am-surface-muted',
      transparent: 'bg-transparent',
      glass: 'bg-am-surface/70 backdrop-blur-md',
      floating:
        'mx-auto mt-3 max-w-6xl rounded-am-lg border border-am-border bg-am-surface/95 shadow-am-md backdrop-blur-sm',
    },
    bordered: {
      true: 'border-b border-am-border',
      false: '',
    },
    sticky: {
      true: 'sticky top-0 z-40',
      false: '',
    },
  },
  defaultVariants: {
    variant: 'surface',
    bordered: true,
    sticky: false,
  },
})

const headerInnerSizes = {
  sm: 'min-h-14',
  md: 'min-h-16',
  lg: 'min-h-20',
} as const

export interface AnnouncementBarProps {
  children: ReactNode
  action?: ReactNode
  tone?: 'primary' | 'secondary' | 'muted'
  dismissible?: boolean
  onDismiss?: () => void
  className?: string
}

const announcementTones = {
  primary: 'bg-am-primary text-am-primary-fg',
  secondary: 'bg-am-secondary text-am-secondary-fg',
  muted: 'bg-am-surface-muted text-am-foreground border-b border-am-border',
} as const

/**
 * Top announcement strip, optionally dismissible, designed to pair with Header.
 */
export function AnnouncementBar({
  children,
  action,
  tone = 'primary',
  dismissible = false,
  onDismiss,
  className,
}: AnnouncementBarProps) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) {
    return null
  }

  return (
    <Box
      className={cn(
        'relative flex w-full items-center justify-center gap-3 px-4 py-2 text-center text-xs font-medium sm:text-sm',
        announcementTones[tone],
        className,
      )}
    >
      <Inline space={2} align="center" className="justify-center">
        <Span>{children}</Span>
        {action}
      </Inline>
      {dismissible ? (
        <button
          type="button"
          aria-label="Fechar aviso"
          onClick={() => {
            setDismissed(true)
            onDismiss?.()
          }}
          className="absolute right-3 inline-flex size-7 cursor-pointer items-center justify-center rounded-am-sm opacity-80 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </Box>
  )
}

export interface HeaderProps
  extends Omit<HTMLAttributes<HTMLElement>, 'children'>, VariantProps<typeof headerVariants> {
  brand?: ReactNode
  navigation?: ReactNode
  search?: ReactNode
  actions?: ReactNode
  announcement?: ReactNode
  align?: 'left' | 'center'
  size?: 'sm' | 'md' | 'lg'
  /** Rendered on small viewports (below `md`), typically a `HamburgerMenu`. */
  mobileMenu?: ReactNode
  /** Shortcut items used to auto-render a `HamburgerMenu` below `md` when `mobileMenu` is omitted. */
  mobileMenuItems?: readonly HamburgerMenuItem[]
  /** Accessible title for the auto-generated mobile drawer menu. */
  mobileMenuTitle?: string
  children?: ReactNode
}

/**
 * Responsive application header with brand, navigation, search, announcement, and mobile menu slots.
 */
export function Header({
  brand,
  navigation,
  search,
  actions,
  announcement,
  mobileMenu,
  mobileMenuItems,
  mobileMenuTitle,
  align = 'left',
  size = 'md',
  variant,
  bordered,
  sticky,
  className,
  children,
  ...props
}: HeaderProps) {
  const isFloating = variant === 'floating'
  const resolvedMobileMenu =
    mobileMenu ??
    (mobileMenuItems && mobileMenuItems.length > 0 ? (
      <HamburgerMenu items={mobileMenuItems} title={mobileMenuTitle} />
    ) : null)

  return (
    <LandmarkHeader
      className={cn(
        headerVariants({ variant, bordered: isFloating ? false : bordered, sticky }),
        className,
      )}
      {...props}
    >
      {announcement}
      <Box
        className={cn(
          'mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:gap-6 sm:px-6',
          headerInnerSizes[size],
        )}
      >
        <Stack direction="row" align="center" space={6} className="shrink-0">
          {brand ? <Box className="flex shrink-0 items-center">{brand}</Box> : null}
          {navigation && align === 'left' ? (
            <Box
              className={cn(
                resolvedMobileMenu ? 'hidden md:flex md:items-center' : 'flex items-center',
              )}
            >
              {navigation}
            </Box>
          ) : null}
        </Stack>

        {navigation && align === 'center' ? (
          <Box
            className={cn(
              resolvedMobileMenu
                ? 'hidden md:flex md:min-w-0 md:flex-1 md:items-center md:justify-center'
                : 'flex min-w-0 flex-1 items-center justify-center',
            )}
          >
            {navigation}
          </Box>
        ) : null}

        {children}

        <Box className="flex shrink-0 items-center gap-2 sm:gap-3">
          {search ? <Box className="hidden lg:flex lg:items-center">{search}</Box> : null}
          {actions ? (
            <Inline space={2} wrap={false}>
              {actions}
            </Inline>
          ) : null}
          {resolvedMobileMenu ? <Box className="md:hidden">{resolvedMobileMenu}</Box> : null}
        </Box>
      </Box>
    </LandmarkHeader>
  )
}
