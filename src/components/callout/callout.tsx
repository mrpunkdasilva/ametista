import { cva, type VariantProps } from 'class-variance-authority'
import { useId, type HTMLAttributes, type ReactNode } from 'react'
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  BookOpenIcon,
  CheckCircleIcon,
  InfoIcon,
} from '../icon'
import { cn } from '../../lib/cn'

export type CalloutTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'
export type CalloutVariant = 'accent' | 'soft' | 'outline'

export const calloutVariants = cva(
  'flex w-full items-start gap-3 rounded-am-lg border p-4 text-sm text-am-foreground',
  {
    variants: {
      tone: {
        neutral: 'border-am-border bg-am-surface-muted',
        info: 'border-am-surface-selected-border bg-am-surface-selected',
        success: 'border-am-success/35 bg-am-success-surface',
        warning: 'border-am-warning/35 bg-am-warning-surface',
        danger: 'border-am-danger/35 bg-am-danger-surface',
      },
      variant: {
        accent: 'border-l-4',
        soft: '',
        outline: 'bg-am-surface',
      },
    },
    compoundVariants: [
      { tone: 'neutral', variant: 'accent', class: 'border-l-am-muted' },
      { tone: 'info', variant: 'accent', class: 'border-l-am-primary' },
      { tone: 'success', variant: 'accent', class: 'border-l-am-success' },
      { tone: 'warning', variant: 'accent', class: 'border-l-am-warning' },
      { tone: 'danger', variant: 'accent', class: 'border-l-am-danger' },
      { tone: 'neutral', variant: 'outline', class: 'border-am-border' },
      { tone: 'info', variant: 'outline', class: 'border-am-primary/50' },
      { tone: 'success', variant: 'outline', class: 'border-am-success/60' },
      { tone: 'warning', variant: 'outline', class: 'border-am-warning/60' },
      { tone: 'danger', variant: 'outline', class: 'border-am-danger/60' },
    ],
    defaultVariants: {
      tone: 'info',
      variant: 'accent',
    },
  },
)

const toneMeta: Record<
  CalloutTone,
  {
    accentText: string
    defaultAriaLabel: string
    Icon: typeof InfoIcon
  }
> = {
  neutral: {
    accentText: 'text-am-foreground',
    defaultAriaLabel: 'Editorial note',
    Icon: BookOpenIcon,
  },
  info: {
    accentText: 'text-am-primary',
    defaultAriaLabel: 'Information',
    Icon: InfoIcon,
  },
  success: {
    accentText: 'text-am-success',
    defaultAriaLabel: 'Success note',
    Icon: CheckCircleIcon,
  },
  warning: {
    accentText: 'text-am-warning',
    defaultAriaLabel: 'Warning',
    Icon: AlertTriangleIcon,
  },
  danger: {
    accentText: 'text-am-danger',
    defaultAriaLabel: 'Caution',
    Icon: AlertCircleIcon,
  },
}

export interface CalloutProps
  extends Omit<HTMLAttributes<HTMLElement>, 'title'>, VariantProps<typeof calloutVariants> {
  /** Semantic tone pairing color accent with a matching icon. */
  tone?: CalloutTone
  /** Visual framing style for the callout box. */
  variant?: CalloutVariant
  /** Optional heading displayed above the callout body. */
  title?: ReactNode
  /** Custom leading icon or `false` to omit the icon. */
  icon?: ReactNode | false
  /** Optional action slot (such as a link or button) aligned with the callout content. */
  action?: ReactNode
  /** Underlying semantic container element. */
  as?: 'aside' | 'div' | 'section'
  children: ReactNode
}

/**
 * Editorial highlight callout box for documentation, key takeaways, and
 * contextual guidance with semantic tone and accessible landmark labeling.
 */
export function Callout({
  tone = 'info',
  variant = 'accent',
  title,
  icon,
  action,
  as = 'aside',
  children,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: CalloutProps) {
  const titleId = useId()
  const { accentText, defaultAriaLabel, Icon } = toneMeta[tone]
  const Component = as

  const resolvedAriaLabelledBy = ariaLabelledBy ?? (title && !ariaLabel ? titleId : undefined)
  const resolvedAriaLabel =
    ariaLabel ?? (!resolvedAriaLabelledBy && as !== 'div' ? defaultAriaLabel : undefined)

  const iconNode =
    icon === false ? null : (
      <span aria-hidden="true" className={cn('mt-0.5 shrink-0', accentText)}>
        {icon ?? <Icon aria-hidden="true" className="size-5" />}
      </span>
    )

  return (
    <Component
      aria-label={resolvedAriaLabel}
      aria-labelledby={resolvedAriaLabelledBy}
      className={cn(calloutVariants({ tone, variant }), className)}
      {...props}
    >
      {iconNode}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {title ? (
          <p id={titleId} className={cn('m-0 font-semibold', accentText)}>
            {title}
          </p>
        ) : null}
        <div className="leading-relaxed text-am-foreground">{children}</div>
        {action ? <div className="mt-1 flex flex-wrap items-center gap-2">{action}</div> : null}
      </div>
    </Component>
  )
}
