import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { ArrowRightIcon, CheckIcon } from '../icon'

export const featureCardVariants = cva(
  'group flex overflow-hidden rounded-am-lg text-am-foreground transition-[border-color,box-shadow,transform]',
  {
    variants: {
      variant: {
        elevated: 'border border-am-border bg-am-surface shadow-am-sm',
        outlined: 'border border-am-border bg-am-surface',
        filled: 'border border-transparent bg-am-surface-muted',
        highlighted: 'border-2 border-am-primary bg-am-surface shadow-am-md',
      },
      layout: {
        vertical: 'flex-col',
        horizontal: 'flex-col sm:flex-row sm:items-stretch',
      },
    },
    defaultVariants: {
      variant: 'elevated',
      layout: 'vertical',
    },
  },
)

export type FeatureCardVariant = NonNullable<VariantProps<typeof featureCardVariants>['variant']>
export type FeatureCardLayout = NonNullable<VariantProps<typeof featureCardVariants>['layout']>

/**
 * Props for the FeatureCard component.
 */
export interface FeatureCardProps
  extends Omit<HTMLAttributes<HTMLElement>, 'title'>, VariantProps<typeof featureCardVariants> {
  /** Semantic container element for the card. */
  as?: 'article' | 'section' | 'div'
  /** Feature headline. */
  title: ReactNode
  /** Semantic heading level for the feature title. */
  titleAs?: 'h2' | 'h3' | 'h4'
  /** Supporting description explaining the feature value. */
  description: ReactNode
  /** Short category or capability label above the title. */
  eyebrow?: ReactNode
  /** Optional status or promotional badge placed in the header. */
  badge?: ReactNode
  /** Decorative feature icon rendered in a styled container. */
  icon?: ReactNode
  /** Optional visual media slot (image or illustration with fixed dimensions/aspect ratio). */
  media?: ReactNode
  /** Optional list of concise benefit points. */
  highlights?: readonly string[]
  /** Optional destination URL for a call-to-action link. */
  href?: string
  /** Visible label for the `href` link. */
  ctaLabel?: string
  /** Opens `href` in a new tab with safe `rel` attributes when true. */
  external?: boolean
  /** Custom footer action slot (rendered alongside or instead of the default link). */
  action?: ReactNode
}

/**
 * Marketing and product feature highlight card with semantic hierarchy,
 * icon/media framing, optional benefit checklist, and accessible CTA link.
 */
export function FeatureCard({
  as: Component = 'article',
  variant = 'elevated',
  layout = 'vertical',
  title,
  titleAs: Heading = 'h3',
  description,
  eyebrow,
  badge,
  icon,
  media,
  highlights,
  href,
  ctaLabel = 'Learn more',
  external = false,
  action,
  className,
  ...props
}: FeatureCardProps) {
  const hasFooter = Boolean(href || action)

  return (
    <Component className={cn(featureCardVariants({ variant, layout }), className)} {...props}>
      {media ? (
        <div
          className={cn(
            'shrink-0 overflow-hidden bg-am-surface-muted',
            layout === 'horizontal' ? 'sm:w-56' : 'w-full',
          )}
        >
          {media}
        </div>
      ) : null}

      <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="flex flex-col gap-3">
          {icon || eyebrow || badge ? (
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {icon ? (
                  <div
                    aria-hidden="true"
                    className={cn(
                      'flex size-11 shrink-0 items-center justify-center rounded-am-md',
                      variant === 'highlighted'
                        ? 'bg-am-primary text-am-primary-fg'
                        : 'bg-am-secondary text-am-secondary-fg',
                    )}
                  >
                    {icon}
                  </div>
                ) : null}
                {eyebrow ? (
                  <p className="text-xs font-semibold tracking-wide text-am-muted uppercase">
                    {eyebrow}
                  </p>
                ) : null}
              </div>
              {badge ? <div className="shrink-0">{badge}</div> : null}
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <Heading className="text-lg leading-snug font-semibold text-am-foreground">
              {title}
            </Heading>
            <p className="text-sm leading-relaxed text-am-muted">{description}</p>
          </div>

          {highlights && highlights.length > 0 ? (
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0 pt-1">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-am-foreground">
                  <CheckIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-am-success"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {hasFooter ? (
          <footer className="flex flex-wrap items-center gap-3 pt-1">
            {href ? (
              <a
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer noopener' : undefined}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-am-sm text-sm font-semibold text-am-primary transition-colors hover:text-am-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
              >
                <span>{ctaLabel}</span>
                <ArrowRightIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </a>
            ) : null}
            {action}
          </footer>
        ) : null}
      </div>
    </Component>
  )
}
