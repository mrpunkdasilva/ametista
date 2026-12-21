import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { ChevronDownIcon } from '../icon'
import { cn } from '../../lib/cn'

export const collapsibleVariants = cva('w-full overflow-hidden text-am-foreground', {
  variants: {
    variant: {
      bordered: 'rounded-am-lg border border-am-border bg-am-surface shadow-am-sm',
      surface: 'rounded-am-lg border border-transparent bg-am-surface-muted',
      ghost: 'border-y border-am-border bg-transparent',
    },
  },
  defaultVariants: {
    variant: 'bordered',
  },
})

export interface CollapsibleProps extends VariantProps<typeof collapsibleVariants> {
  /** Heading or summary label rendered inside the default disclosure trigger. */
  title?: ReactNode
  /** Optional supporting description shown below the title inside the trigger. */
  description?: ReactNode
  /** Optional custom trigger element when not using `title` or compound mode. */
  trigger?: ReactNode
  /** Controlled open state. */
  open?: boolean
  /** Initial open state for uncontrolled usage. */
  defaultOpen?: boolean
  /** Callback fired when the open state changes. */
  onOpenChange?: (open: boolean) => void
  /** Disables interaction on the collapsible trigger. */
  disabled?: boolean
  /** Keeps the panel mounted in the DOM when closed. */
  keepMounted?: boolean
  /** Allows browser find-in-page to reveal closed content via `hidden="until-found"`. */
  hiddenUntilFound?: boolean
  /** Panel contents or compound `Collapsible.Trigger` / `Collapsible.Panel` children. */
  children: ReactNode
  className?: string
  triggerClassName?: string
  panelClassName?: string
}

export type CollapsibleTriggerProps = CollapsiblePrimitive.Trigger.Props
export type CollapsiblePanelProps = CollapsiblePrimitive.Panel.Props
export type CollapsibleRootProps = CollapsiblePrimitive.Root.Props

const panelTransitionClasses =
  'h-[var(--collapsible-panel-height)] overflow-hidden transition-[height,opacity] duration-200 ease-out data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[starting-style]:h-0 data-[starting-style]:opacity-0 motion-reduce:transition-none'

function CollapsibleTrigger({ className, children, ...props }: CollapsibleTriggerProps) {
  return (
    <CollapsiblePrimitive.Trigger
      className={cn(
        'group flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-am-foreground transition-colors',
        'hover:bg-am-surface-muted/70 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55',
        className,
      )}
      {...props}
    >
      {children}
    </CollapsiblePrimitive.Trigger>
  )
}

function CollapsiblePanel({ className, ...props }: CollapsiblePanelProps) {
  return <CollapsiblePrimitive.Panel className={cn(panelTransitionClasses, className)} {...props} />
}

/**
 * Smooth, accessible disclosure panel built on Base UI Collapsible primitives.
 * Supports both declarative (`title` + `children`) and compound (`Collapsible.Root`,
 * `Collapsible.Trigger`, `Collapsible.Panel`) composition.
 */
function CollapsibleRoot({
  title,
  description,
  trigger,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  keepMounted = false,
  hiddenUntilFound = false,
  variant = 'bordered',
  children,
  className,
  triggerClassName,
  panelClassName,
}: CollapsibleProps) {
  const isDeclarative = title !== undefined || trigger !== undefined

  if (!isDeclarative) {
    return (
      <CollapsiblePrimitive.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}
        disabled={disabled}
        className={cn(collapsibleVariants({ variant }), className)}
      >
        {children}
      </CollapsiblePrimitive.Root>
    )
  }

  return (
    <CollapsiblePrimitive.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}
      disabled={disabled}
      className={cn(collapsibleVariants({ variant }), className)}
    >
      <CollapsibleTrigger className={triggerClassName}>
        {trigger ?? (
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-semibold text-am-foreground">{title}</span>
            {description ? <span className="text-xs text-am-muted">{description}</span> : null}
          </span>
        )}
        <ChevronDownIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-am-muted transition-transform duration-200 group-data-[panel-open]:rotate-180 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>

      <CollapsiblePanel
        keepMounted={keepMounted}
        hiddenUntilFound={hiddenUntilFound}
        className={cn('text-sm text-am-muted', panelClassName)}
      >
        <div className="border-t border-am-border px-4 py-3.5 text-am-foreground">{children}</div>
      </CollapsiblePanel>
    </CollapsiblePrimitive.Root>
  )
}

export const Collapsible = Object.assign(CollapsibleRoot, {
  Root: CollapsiblePrimitive.Root,
  Trigger: CollapsibleTrigger,
  Panel: CollapsiblePanel,
})

export { CollapsiblePanel, CollapsibleTrigger }
