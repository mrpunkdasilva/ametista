import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { CloseIcon } from '../icon'
import { isValidElement, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

const sizes = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
} as const

export interface DialogProps {
  title: string
  children: ReactNode
  description?: string
  trigger?: ReactNode
  footer?: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  size?: keyof typeof sizes
  className?: string
}

export const DialogClose = DialogPrimitive.Close

export function Dialog({
  title,
  children,
  description,
  trigger,
  footer,
  open,
  defaultOpen,
  onOpenChange,
  size = 'md',
  className,
}: DialogProps) {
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
            'fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-am-lg border border-am-border bg-am-surface p-5 text-am-foreground shadow-am-md transition-[opacity,transform] sm:p-6',
            'data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
            sizes[size],
            className,
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <DialogPrimitive.Title className="text-xl font-semibold">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label="Fechar janela"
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
          <div className="py-5">{children}</div>
          {footer ? (
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>
          ) : null}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
