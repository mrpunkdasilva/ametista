import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Span } from '../../primitives'

export const logoVariants = cva('inline-flex items-center select-none', {
  variants: {
    variant: {
      full: 'flex-row gap-2.5',
      mark: 'flex-row',
      wordmark: 'flex-row',
      stacked: 'flex-col gap-1.5 text-center',
      badge:
        'flex-row gap-2 rounded-am-full border border-am-border bg-am-surface px-3 py-1.5 shadow-am-sm',
      tile: 'flex-row gap-2.5 rounded-am-md border border-am-border bg-am-surface-muted px-3 py-2',
    },
    size: {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-xl',
    },
    tone: {
      primary: 'text-am-primary',
      foreground: 'text-am-foreground',
      muted: 'text-am-muted',
      inverted: 'text-am-primary-fg',
    },
  },
  defaultVariants: {
    variant: 'full',
    size: 'md',
    tone: 'primary',
  },
})

const markSizes = {
  sm: 'size-6',
  md: 'size-8',
  lg: 'size-10',
} as const

export type LogoPreset = 'ametista' | 'prism' | 'orbital' | 'monogram' | 'spark' | 'shield'

function PresetMark({ preset, className }: { preset: LogoPreset; className?: string }) {
  switch (preset) {
    case 'prism':
      return (
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className={cn('shrink-0', className)}
        >
          <path
            d="M16 4L28 25H4L16 4Z"
            className="fill-current opacity-15 stroke-current"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M16 4V25M16 15L28 25M16 15L4 25" className="stroke-current" strokeWidth="1.75" />
        </svg>
      )
    case 'orbital':
      return (
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className={cn('shrink-0', className)}
        >
          <circle cx="16" cy="16" r="5" className="fill-current" />
          <ellipse
            cx="16"
            cy="16"
            rx="12"
            ry="5.5"
            transform="rotate(-25 16 16)"
            className="stroke-current"
            strokeWidth="2"
          />
          <ellipse
            cx="16"
            cy="16"
            rx="12"
            ry="5.5"
            transform="rotate(25 16 16)"
            className="stroke-current opacity-50"
            strokeWidth="1.75"
          />
        </svg>
      )
    case 'monogram':
      return (
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className={cn('shrink-0', className)}
        >
          <rect
            x="4"
            y="4"
            width="24"
            height="24"
            rx="7"
            className="fill-current opacity-15 stroke-current"
            strokeWidth="2"
          />
          <path
            d="M11 22L16 10L21 22M13 18H19"
            className="stroke-current"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'spark':
      return (
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className={cn('shrink-0', className)}
        >
          <path
            d="M16 3L19.5 12.5L29 16L19.5 19.5L16 29L12.5 19.5L3 16L12.5 12.5L16 3Z"
            className="fill-current opacity-20 stroke-current"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'shield':
      return (
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className={cn('shrink-0', className)}
        >
          <path
            d="M16 3L26 7V15C26 21.5 21.5 26.5 16 29C10.5 26.5 6 21.5 6 15V7L16 3Z"
            className="fill-current opacity-15 stroke-current"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M12 16L15 19L21 13"
            className="stroke-current"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'ametista':
    default:
      return (
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className={cn('shrink-0', className)}
        >
          <path
            d="M16 3L28 11.5L23.5 27.5H8.5L4 11.5L16 3Z"
            className="fill-current opacity-15 stroke-current"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M16 3L21 12L16 27.5L11 12L16 3Z"
            className="stroke-current"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M4 11.5H28"
            className="stroke-current"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      )
  }
}

export interface LogoProps extends VariantProps<typeof logoVariants> {
  name?: string
  tagline?: string
  preset?: LogoPreset
  mark?: ReactNode
  href?: string
  className?: string
}

/**
 * Brand logo component supporting 6 geometric presets and 6 layout variants.
 */
export function Logo({
  name = 'Ametista',
  tagline,
  preset = 'ametista',
  mark,
  href,
  variant = 'full',
  size = 'md',
  tone = 'primary',
  className,
}: LogoProps) {
  const showMark = variant !== 'wordmark'
  const showWordmark = variant !== 'mark'
  const resolvedSize = size ?? 'md'

  const content = (
    <>
      {showMark
        ? (mark ?? <PresetMark preset={preset} className={markSizes[resolvedSize]} />)
        : null}
      {showWordmark ? (
        <Span className="flex flex-col leading-tight">
          <Span className="font-bold tracking-tight">{name}</Span>
          {tagline ? (
            <Span className="text-[0.7em] font-medium text-am-muted">{tagline}</Span>
          ) : null}
        </Span>
      ) : null}
    </>
  )

  const classes = cn(
    logoVariants({ variant, size, tone }),
    href &&
      'rounded-am-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
    className,
  )

  if (href) {
    return (
      <a href={href} aria-label={variant === 'mark' ? name : undefined} className={classes}>
        {content}
      </a>
    )
  }

  return (
    <Span
      role={variant === 'mark' ? 'img' : undefined}
      aria-label={variant === 'mark' ? name : undefined}
      className={classes}
    >
      {content}
    </Span>
  )
}
