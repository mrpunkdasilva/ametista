import { cva, type VariantProps } from 'class-variance-authority'
import { useState, type ReactNode } from 'react'
import {
  AlertCircleIcon,
  BookOpenIcon,
  CloseIcon,
  DocumentIcon,
  FolderIcon,
  GlobeIcon,
  LayersIcon,
  LoaderIcon,
  TerminalSquareIcon,
} from '../icon'
import { cn } from '../../lib/cn'

export type AiContextKind = 'file' | 'folder' | 'web' | 'selection' | 'knowledge' | 'custom'
export type AiContextStatus = 'ready' | 'loading' | 'error'

export const aiContextPillVariants = cva(
  'inline-flex max-w-full items-center gap-1 rounded-am-full border transition-[background-color,border-color,color]',
  {
    variants: {
      size: {
        sm: 'min-h-8 px-2.5 py-0.5 text-xs',
        md: 'min-h-9 px-3 py-1 text-xs sm:text-sm',
      },
      selected: {
        true: 'border-am-primary bg-am-secondary text-am-secondary-fg',
        false: 'border-am-border bg-am-surface text-am-foreground',
      },
      status: {
        ready: '',
        loading: 'border-am-border bg-am-surface-muted text-am-muted',
        error: 'border-am-danger/40 bg-am-danger-surface text-am-danger',
      },
      disabled: {
        true: 'opacity-55',
        false: '',
      },
    },
    defaultVariants: {
      size: 'md',
      selected: false,
      status: 'ready',
      disabled: false,
    },
  },
)

export interface AiContextPillProps extends Omit<
  VariantProps<typeof aiContextPillVariants>,
  'selected' | 'disabled' | 'status' | 'size'
> {
  /** Human-readable context label (e.g., file name, page title, or scope). */
  label: string
  /** Optional concise context detail (e.g., "14 lines", "PDF · 8 pages"). */
  detail?: string
  /** Category of attached context used for default semantic icon. */
  kind?: AiContextKind
  /** Processing or attachment state of the context item. */
  status?: AiContextStatus
  /** Visual density of the pill. */
  size?: 'sm' | 'md'
  /** Custom icon replacing the default `kind` icon. */
  icon?: ReactNode
  /** Controlled toggle state when used as a selectable context chip. */
  selected?: boolean
  /** Initial uncontrolled toggle state. */
  defaultSelected?: boolean
  /** Callback fired when toggled; enables `aria-pressed` semantics. */
  onToggle?: (selected: boolean) => void
  /** Callback fired when clicking the pill body (e.g., to preview context). */
  onClick?: () => void
  /** Callback fired when clicking the sibling remove button. */
  onRemove?: () => void
  /** Accessible label for the remove button. */
  removeLabel?: string
  /** Disables interaction on both the pill action and remove button. */
  disabled?: boolean
  className?: string
}

function ContextKindIcon({ kind, status }: { kind: AiContextKind; status: AiContextStatus }) {
  if (status === 'loading') {
    return <LoaderIcon aria-hidden="true" className="size-3.5 shrink-0 motion-safe:animate-spin" />
  }
  if (status === 'error') {
    return <AlertCircleIcon aria-hidden="true" className="size-3.5 shrink-0" />
  }

  switch (kind) {
    case 'folder':
      return <FolderIcon aria-hidden="true" className="size-3.5 shrink-0" />
    case 'web':
      return <GlobeIcon aria-hidden="true" className="size-3.5 shrink-0" />
    case 'selection':
      return <TerminalSquareIcon aria-hidden="true" className="size-3.5 shrink-0" />
    case 'knowledge':
      return <BookOpenIcon aria-hidden="true" className="size-3.5 shrink-0" />
    case 'custom':
      return <LayersIcon aria-hidden="true" className="size-3.5 shrink-0" />
    default:
      return <DocumentIcon aria-hidden="true" className="size-3.5 shrink-0" />
  }
}

/**
 * Interactive context attachment chip for AI prompts.
 * Uses sibling buttons rather than nested interactives to stay WCAG 2.2 AA compliant.
 */
export function AiContextPill({
  label,
  detail,
  kind = 'file',
  icon,
  status = 'ready',
  size = 'md',
  selected,
  defaultSelected = false,
  onToggle,
  onClick,
  onRemove,
  removeLabel,
  disabled = false,
  className,
}: AiContextPillProps) {
  const [internalSelected, setInternalSelected] = useState(defaultSelected)
  const isToggleable = Boolean(onToggle)
  const isSelected = selected !== undefined ? selected : internalSelected
  const isBodyInteractive = isToggleable || Boolean(onClick)

  const handleBodyClick = () => {
    if (disabled) return
    if (onToggle) {
      const next = !isSelected
      if (selected === undefined) {
        setInternalSelected(next)
      }
      onToggle(next)
    }
    onClick?.()
  }

  const bodyContent = (
    <>
      <span className="inline-flex shrink-0 items-center">
        {icon ?? <ContextKindIcon kind={kind} status={status} />}
      </span>
      <span className="truncate font-medium">{label}</span>
      {detail ? (
        <span
          className={cn(
            'shrink-0 text-[11px]',
            status === 'error'
              ? 'text-am-danger'
              : isSelected
                ? 'text-am-secondary-fg/80'
                : 'text-am-muted',
          )}
        >
          · {detail}
        </span>
      ) : null}
    </>
  )

  return (
    <div
      className={cn(
        aiContextPillVariants({
          size,
          selected: isSelected && status !== 'error',
          status,
          disabled,
        }),
        onRemove && 'pr-1',
        className,
      )}
    >
      {isBodyInteractive ? (
        <button
          type="button"
          disabled={disabled}
          aria-pressed={isToggleable ? isSelected : undefined}
          onClick={handleBodyClick}
          className="inline-flex min-h-7 min-w-0 cursor-pointer items-center gap-1.5 rounded-am-full px-0.5 text-left disabled:cursor-not-allowed"
        >
          {bodyContent}
        </button>
      ) : (
        <span className="inline-flex min-w-0 items-center gap-1.5">{bodyContent}</span>
      )}

      {onRemove ? (
        <button
          type="button"
          disabled={disabled}
          aria-label={removeLabel ?? `Remove ${label}`}
          onClick={() => {
            if (!disabled) onRemove()
          }}
          className={cn(
            'inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-am-full transition-colors disabled:cursor-not-allowed',
            status === 'error'
              ? 'text-am-danger hover:bg-am-danger/10'
              : isSelected
                ? 'text-am-secondary-fg hover:bg-am-primary/15'
                : 'text-am-muted hover:bg-am-surface-muted hover:text-am-foreground',
          )}
        >
          <CloseIcon aria-hidden="true" className="size-3.5" />
        </button>
      ) : null}
    </div>
  )
}
