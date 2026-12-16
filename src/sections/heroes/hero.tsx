import { cva, type VariantProps } from 'class-variance-authority'
import { Check } from 'lucide-react'
import { createContext, type HTMLAttributes, type ReactNode, useContext } from 'react'
import { cn } from '../../lib/cn'
import {
  Box,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Heading,
  type HeadingProps,
  List,
  ListItem,
  Text,
  type TextProps,
  Region,
  Span,
  Stack,
  type SurfaceBackgroundPosition,
  type SurfaceBackgroundSize,
  type SurfaceOverlay,
} from '../../primitives'

export const heroVariants = cva('w-full overflow-hidden', {
  variants: {
    surface: {
      default: 'bg-am-background text-am-foreground',
      muted: 'bg-am-surface-muted text-am-foreground',
      primary: 'bg-am-secondary text-am-secondary-fg',
      gradient:
        'bg-gradient-to-b from-am-secondary/60 via-am-surface-muted to-am-background text-am-foreground',
      dark: 'bg-am-foreground text-am-background',
    },
    spacing: {
      compact: 'py-10 sm:py-14',
      default: 'py-14 sm:py-20',
      spacious: 'py-20 sm:py-28',
    },
  },
  defaultVariants: {
    surface: 'default',
    spacing: 'default',
  },
})

export type HeroLayout = 'centered' | 'split' | 'split-reverse' | 'asymmetric'

const HeroLayoutContext = createContext<HeroLayout>('centered')

export interface HeroProps extends HTMLAttributes<HTMLElement>, VariantProps<typeof heroVariants> {
  layout?: HeroLayout
  backgroundImage?: string
  backgroundOverlay?: SurfaceOverlay
  backgroundPosition?: SurfaceBackgroundPosition
  backgroundSize?: SurfaceBackgroundSize
}

function HeroRoot({
  layout = 'centered',
  surface,
  spacing,
  backgroundImage,
  backgroundOverlay,
  backgroundPosition,
  backgroundSize,
  className,
  children,
  ...props
}: HeroProps) {
  const resolvedOverlay = backgroundOverlay ?? (backgroundImage ? 'gradient' : 'none')

  return (
    <HeroLayoutContext.Provider value={layout}>
      <Region
        backgroundImage={backgroundImage}
        backgroundOverlay={resolvedOverlay}
        backgroundPosition={backgroundPosition}
        backgroundSize={backgroundSize}
        className={cn(
          heroVariants({ surface, spacing }),
          backgroundImage && !surface && 'text-white',
          className,
        )}
        {...props}
      >
        <Box
          className={cn(
            'mx-auto max-w-6xl px-4 sm:px-6',
            layout === 'centered'
              ? 'flex flex-col items-center text-center'
              : 'grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12',
          )}
        >
          {children}
        </Box>
      </Region>
    </HeroLayoutContext.Provider>
  )
}

export interface HeroContentProps extends HTMLAttributes<HTMLDivElement> {
  layout?: HeroLayout
}

function HeroContent({ layout: layoutProp, className, children, ...props }: HeroContentProps) {
  const contextLayout = useContext(HeroLayoutContext)
  const layout = layoutProp ?? contextLayout

  const layoutClasses = {
    centered: 'max-w-3xl items-center text-center',
    split: 'items-start text-left lg:col-span-6',
    'split-reverse': 'items-start text-left lg:col-span-6 lg:order-2',
    asymmetric: 'items-start text-left lg:col-span-7',
  } as const

  return (
    <Stack space={4} className={cn(layoutClasses[layout], className)} {...props}>
      {children}
    </Stack>
  )
}

function HeroEyebrow({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <Box
      className={cn(
        'inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-am-primary',
        className,
      )}
      {...props}
    >
      {children}
    </Box>
  )
}

export interface HeroAnnouncementProps extends HTMLAttributes<HTMLAnchorElement> {
  href: string
  badge?: ReactNode
}

function HeroAnnouncement({
  href,
  badge,
  className,
  children,
  ...props
}: HeroAnnouncementProps) {
  return (
    <a
      href={href}
      className={cn(
        'inline-flex items-center gap-2 rounded-am-full border border-am-border bg-am-surface px-3 py-1 text-xs font-medium text-am-foreground shadow-am-sm transition-colors hover:border-am-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
        className,
      )}
      {...props}
    >
      {badge ? (
        <Span
          className="rounded-am-full bg-am-primary px-2 py-0.5 text-[11px] font-semibold text-am-primary-fg"
        >
          {badge}
        </Span>
      ) : null}
      <Span>{children}</Span>
    </a>
  )
}

export interface HeroTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3'
}

const heroTitleLevelMap = {
  h1: 1,
  h2: 2,
  h3: 3,
} as const

function HeroTitle({ as = 'h1', className, children, ...props }: HeroTitleProps) {
  return (
    <Heading
      level={heroTitleLevelMap[as]}
      variant="title-1"
      className={cn(
        'text-inherit text-3xl font-bold tracking-tight sm:text-5xl sm:leading-[1.1]',
        className,
      )}
      {...props}
      color={props.color as HeadingProps['color']}
    >
      {children}
    </Heading>
  )
}

function HeroDescription({ className, children, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <Text
      className={cn('text-inherit max-w-2xl text-base leading-relaxed opacity-80 sm:text-lg', className)}
      {...props}
      color={props.color as TextProps['color']}
    >
      {children}
    </Text>
  )
}

function HeroActions({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  const layout = useContext(HeroLayoutContext)

  return (
    <Box
      className={cn(
        'mt-2 flex flex-wrap items-center gap-3',
        layout === 'centered' ? 'justify-center' : 'justify-start',
        className,
      )}
      {...props}
    >
      {children}
    </Box>
  )
}

export interface HeroStatItem {
  label: string
  value: string
}

export interface HeroStatsProps extends HTMLAttributes<HTMLDListElement> {
  items: readonly HeroStatItem[]
}

function HeroStats({ items, className, ...props }: HeroStatsProps) {
  return (
    <DescriptionList
      className={cn(
        'mt-4 grid w-full max-w-2xl grid-cols-2 gap-6 border-t border-am-border pt-6 sm:grid-cols-3',
        className,
      )}
      {...props}
    >
      {items.map((item) => (
        <Stack key={item.label} space={1}>
          <DescriptionTerm className="text-xs font-medium opacity-75">
            {item.label}
          </DescriptionTerm>
          <DescriptionDetails className="text-2xl font-bold tracking-tight">
            {item.value}
          </DescriptionDetails>
        </Stack>
      ))}
    </DescriptionList>
  )
}

export interface HeroChecklistProps extends HTMLAttributes<HTMLUListElement> {
  items: readonly string[]
}

function HeroChecklist({ items, className, ...props }: HeroChecklistProps) {
  return (
    <List className={cn('mt-2 flex flex-col gap-2 text-sm', className)} {...props}>
      {items.map((item) => (
        <ListItem key={item} className="flex items-center gap-2.5">
          <Span
            className="inline-flex size-5 shrink-0 items-center justify-center rounded-am-full bg-am-secondary text-am-secondary-fg"
          >
            <Check aria-hidden="true" className="size-3.5" />
          </Span>
          <Span>{item}</Span>
        </ListItem>
      ))}
    </List>
  )
}

export interface HeroMediaProps extends HTMLAttributes<HTMLDivElement> {
  layout?: HeroLayout
}

function HeroMedia({ layout: layoutProp, className, children, ...props }: HeroMediaProps) {
  const contextLayout = useContext(HeroLayoutContext)
  const layout = layoutProp ?? contextLayout

  const layoutClasses = {
    centered: 'mt-8 max-w-4xl',
    split: 'lg:col-span-6',
    'split-reverse': 'lg:col-span-6 lg:order-1',
    asymmetric: 'lg:col-span-5',
  } as const

  return (
    <Box
      className={cn(
        'w-full overflow-hidden rounded-am-lg border border-am-border bg-am-surface shadow-am-md',
        layoutClasses[layout],
        className,
      )}
      {...props}
    >
      {children}
    </Box>
  )
}

/**
 * Hero section component supporting centered, split, split-reverse, and asymmetric layouts.
 */
export const Hero = Object.assign(HeroRoot, {
  Content: HeroContent,
  Eyebrow: HeroEyebrow,
  Announcement: HeroAnnouncement,
  Title: HeroTitle,
  Description: HeroDescription,
  Actions: HeroActions,
  Stats: HeroStats,
  Checklist: HeroChecklist,
  Media: HeroMedia,
})
