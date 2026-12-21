import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { isValidElement, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { CloseIcon } from '../icon'

const sizes = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
} as const

export type ModalSheetSize = keyof typeof sizes
export type ModalSheetPresentation = 'responsive' | 'modal' | 'sheet'

export interface ModalSheetProps {
  /** Dialog heading announced via `aria-labelledby`. */
  title: string
  /** Optional subtitle announced via `aria-describedby`. */
  description?: string
  /** Main scrollable body content. */
  children: ReactNode
  /** Optional trigger element that opens the modal sheet when clicked. */
  trigger?: ReactNode
  /** Optional footer slot for primary/secondary actions. */
  footer?: ReactNode
  /** Controlled open state. */
  open?: boolean
  /** Initial uncontrolled open state. */
  defaultOpen?: boolean
  /** Callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void
  /** Desktop modal maximum width preset. */
  size?: ModalSheetSize
  /** Layout mode: `responsive` adapts from mobile bottom sheet to desktop modal. */
  presentation?: ModalSheetPresentation
  /** Accessible label for the close button. */
  closeLabel?: string
  /** Additional class names for the dialog popup surface. */
  className?: string
}

/** Close button primitive re-exported for custom footer actions. */
export const ModalSheetClose = DialogPrimitive.Close

const presentationClasses: Record<ModalSheetPresentation, string> = {
  responsive: cn(
    'inset-x-0 bottom-0 max-h-[90dvh] w-full rounded-t-am-lg',
    'data-[starting-style]:translate-y-full data-[ending-style]:translate-y-full',
    'sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[85dvh] sm:w-[calc(100%-2rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-am-lg',
    'sm:data-[starting-style]:translate-y-0 sm:data-[ending-style]:translate-y-0',
    'sm:data-[starting-style]:scale-95 sm:data-[ending-style]:scale-95 sm:data-[starting-style]:opacity-0 sm:data-[ending-style]:opacity-0',
  ),
  modal: cn(
    'top-1/2 left-1/2 max-h-[85dvh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-am-lg',
    'data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0',
  ),
  sheet: cn(
    'inset-x-0 bottom-0 max-h-[90dvh] w-full rounded-t-am-lg',
    'data-[starting-style]:translate-y-full data-[ending-style]:translate-y-full',
  ),
}

/**
 * Adaptive dialog container that renders as a bottom sheet on small viewports
 * and transitions to a centered modal on desktop screens (`>= 640px`).
 */
export function ModalSheet({
  title,
  description,
  children,
  trigger,
  footer,
  open,
  defaultOpen,
  onOpenChange,
  size = 'md',
  presentation = 'responsive',
  closeLabel = 'Close dialog',
  className,
}: ModalSheetProps) {
  const showHandle = presentation !== 'modal'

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
          data-presentation={presentation}
          className={cn(
            'fixed z-50 flex flex-col border border-am-border bg-am-surface p-5 text-am-foreground shadow-am-md transition-[opacity,transform] duration-200 sm:p-6',
            presentationClasses[presentation],
            presentation !== 'sheet' && sizes[size],
            className,
          )}
        >
          {showHandle ? (
            <div
              aria-hidden="true"
              className={cn(
                'mx-auto mb-3 h-1 w-10 shrink-0 rounded-am-full bg-am-border',
                presentation === 'responsive' && 'sm:hidden',
              )}
            />
          ) : null}

          <div className="flex items-start justify-between gap-4">
            <DialogPrimitive.Title className="text-lg font-semibold text-am-foreground sm:text-xl">
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label={closeLabel}
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground"
            >
              <CloseIcon aria-hidden="true" className="size-5" />
            </DialogPrimitive.Close>
          </div>

          {description ? (
            <DialogPrimitive.Description className="mt-1.5 text-sm text-am-muted">
              {description}
            </DialogPrimitive.Description>
          ) : null}

          <div className="min-h-0 flex-1 overflow-y-auto py-4">{children}</div>

          {footer ? (
            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              {footer}
            </div>
          ) : null}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
