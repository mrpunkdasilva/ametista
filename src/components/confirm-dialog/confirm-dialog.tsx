import { AlertTriangleIcon, InfoIcon } from '../icon'
import { useState, type ReactNode } from 'react'
import { useDisclosure } from '../../hooks'
import { cn } from '../../lib/cn'
import { Box, Inline, Span, Stack, Text } from '../../primitives'
import { Button } from '../button/button'
import { Dialog } from '../dialog/dialog'

export interface ConfirmDialogProps {
  /** Dialog heading. */
  title: string
  /** Optional accessible description linked to the dialog. */
  description?: string
  /** Label for the confirm action button. Defaults to `'Confirmar'`. */
  confirmLabel?: string
  /** Label for the cancel action button. Defaults to `'Cancelar'`. */
  cancelLabel?: string
  /** Visual emphasis for normal vs destructive confirmations. */
  tone?: 'default' | 'danger'
  /** External loading state for the confirm button. */
  loading?: boolean
  /** Optional trigger element that opens the dialog. */
  trigger?: ReactNode
  /** Controlled open state. */
  open?: boolean
  /** Initial uncontrolled open state. */
  defaultOpen?: boolean
  /** Callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void
  /** Callback fired when the user confirms; supports async promises. */
  onConfirm: () => void | Promise<void>
  /** Optional callback fired when the user cancels. */
  onCancel?: () => void
  /** Optional custom body content inside the dialog. */
  children?: ReactNode
  /** Optional additional class names for the dialog popup. */
  className?: string
}

/** Confirmation modal built on `Dialog` with support for destructive tone and async actions. */
export function ConfirmDialog({
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  tone = 'default',
  loading = false,
  trigger,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  onConfirm,
  onCancel,
  children,
  className,
}: ConfirmDialogProps) {
  const { isOpen, setIsOpen, close } = useDisclosure({
    open: controlledOpen,
    defaultOpen,
    onOpenChange,
  })
  const [isPending, setIsPending] = useState(false)

  const busy = Boolean(loading || isPending)
  const isDanger = tone === 'danger'

  const handleOpenChange = (nextOpen: boolean) => {
    if (busy && !nextOpen) return
    setIsOpen(nextOpen)
  }

  const handleConfirm = async () => {
    if (busy) return
    setIsPending(true)
    try {
      await onConfirm()
      close()
    } finally {
      setIsPending(false)
    }
  }

  const handleCancel = () => {
    if (busy) return
    onCancel?.()
    close()
  }

  return (
    <Dialog
      title={title}
      description={description}
      trigger={trigger}
      open={isOpen}
      onOpenChange={handleOpenChange}
      size="sm"
      className={className}
      footer={
        <>
          <Button variant="secondary" disabled={busy} onClick={handleCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant={isDanger ? 'danger' : 'primary'}
            loading={busy}
            onClick={() => void handleConfirm()}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <Box>
        <Inline space={3} align="start" wrap={false}>
          <Span
            aria-hidden="true"
            className={cn(
              'inline-flex size-10 shrink-0 items-center justify-center rounded-am-full',
              isDanger
                ? 'bg-am-danger-surface text-am-danger'
                : 'bg-am-surface-muted text-am-primary',
            )}
          >
            {isDanger ? (
              <AlertTriangleIcon aria-hidden="true" className="size-5" />
            ) : (
              <InfoIcon aria-hidden="true" className="size-5" />
            )}
          </Span>
          <Stack space={2} className="min-w-0 flex-1">
            {children ?? (
              <Text variant="body-small" color="muted">
                {isDanger
                  ? 'Esta ação não pode ser desfeita.'
                  : 'Confirme para prosseguir com esta operação.'}
              </Text>
            )}
          </Stack>
        </Inline>
      </Box>
    </Dialog>
  )
}
