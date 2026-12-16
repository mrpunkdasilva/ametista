import { useCallback } from 'react'
import { useControllableState } from './use-controllable-state'

export interface UseDisclosureOptions {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export interface UseDisclosureResult {
  isOpen: boolean
  open: () => void
  close: () => void
  toggle: () => void
  setIsOpen: (next: boolean) => void
}

/** Controls open/close state for popovers, drawers, menus, and widgets. */
export function useDisclosure({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
}: UseDisclosureOptions = {}): UseDisclosureResult {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })

  const open = useCallback(() => setIsOpen(true), [setIsOpen])
  const close = useCallback(() => setIsOpen(false), [setIsOpen])
  const toggle = useCallback(() => setIsOpen((prev) => !prev), [setIsOpen])

  return { isOpen, open, close, toggle, setIsOpen }
}
