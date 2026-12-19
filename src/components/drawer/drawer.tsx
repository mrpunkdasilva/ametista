import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { CloseIcon } from '../icon'
import { isValidElement, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface DrawerProps {
  title: string
  children: ReactNode
  description?: string
  trigger?: ReactNode
  footer?: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  side?: 'bottom' | 'right'
  className?: string
}

const sideClasses = {
  bottom:
    'inset-x-0 bottom-0 max-h-[90dvh] rounded-t-am-lg data-[ending-style]:translate-y-full data-[starting-style]:translate-y-full',
  right:
    'inset-y-0 right-0 h-full w-full max-w-[440px] rounded-l-am-lg data-[ending-style]:translate-x-full data-[starting-style]:translate-x-full',
} as const

export function Drawer({
  title,
  children,
  description,
  trigger,
  footer,
  open,
  defaultOpen,
  onOpenChange,
  side = 'bottom',
  className,
}: DrawerProps) {
  return (
    <DialogPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger ? (
        isValidElement(trigger) ? (
          <DialogPrimitive.Trigger render={trigger} />
        ) : (
          <DialogPrimitive.Trigger>{trigger}</DialogPrimitive.Trigger>
        )
      ) : null}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-am-backdrop transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <DialogPrimitive.Popup
          className={cn(
            'fixed z-50 flex flex-col border border-am-border bg-am-surface p-5 text-am-foreground shadow-am-md transition-transform duration-200 sm:p-6',
            sideClasses[side],
            className,
          )}
        >
          <div className="mx-auto mb-4 h-1 w-10 rounded-am-full bg-am-border sm:hidden" />
          <div className="flex items-start justify-between gap-4">
            <DialogPrimitive.Title className="text-xl font-semibold">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label="Fechar painel"
              className="rounded-am-sm p-1.5 text-am-muted hover:bg-am-surface-muted hover:text-am-foreground"
            >
              <CloseIcon aria-hidden="true" className="size-5" />
            </DialogPrimitive.Close>
          </div>
          {description ? (
            <DialogPrimitive.Description className="mt-1.5 text-sm text-am-muted">
              {description}
            </DialogPrimitive.Description>
          ) : null}
          <div className="min-h-0 flex-1 overflow-y-auto py-5">{children}</div>
          {footer ? (
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>
          ) : null}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
