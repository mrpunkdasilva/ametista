import { useState } from 'react'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { Badge } from '../badge/badge'
import {
  AlertCircleIcon,
  CheckCircleIcon,
  CloseIcon,
  DocumentIcon,
  DownloadIcon,
  ImageIcon,
  RefreshCwIcon,
  VideoIcon,
} from '../icon'
import { IconButton } from '../icon-button/icon-button'

export type FileListStatus = 'idle' | 'uploading' | 'done' | 'error'

/**
 * Single file entry displayed inside FileList.
 */
export interface FileListItem {
  id: string
  name: string
  size?: number
  type?: string
  progress?: number
  status?: FileListStatus
  errorMessage?: string
  previewUrl?: string
  href?: string
}

/**
 * Props for the FileList component.
 */
export interface FileListProps {
  /** Files to render in the list. */
  items: readonly FileListItem[]
  /** Callback fired when the user clicks the remove button for an item. */
  onRemove?: (id: string, item: FileListItem) => void
  /** Callback fired when the user clicks the retry button for a failed item. */
  onRetry?: (id: string, item: FileListItem) => void
  /** Callback fired when the user clicks the download button for an item. */
  onDownload?: (id: string, item: FileListItem) => void
  /** Disables all item action buttons. */
  disabled?: boolean
  /** Reduces vertical padding for dense layouts. */
  compact?: boolean
  /** Optional message rendered when `items` is empty. */
  emptyMessage?: string
  /** Accessible label for the file list landmark. */
  label?: string
  /** Accessible label builder for the remove button. */
  removeLabel?: (item: FileListItem) => string
  /** Accessible label builder for the retry button. */
  retryLabel?: (item: FileListItem) => string
  /** Accessible label builder for the download action. */
  downloadLabel?: (item: FileListItem) => string
  className?: string
}

const SIZE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const

/** Formats a byte count into a human-readable file size string. */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B'
  }

  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), SIZE_UNITS.length - 1)
  const value = bytes / 1024 ** exponent
  const formatted = exponent === 0 || Number.isInteger(value) ? String(value) : value.toFixed(1)

  return `${formatted} ${SIZE_UNITS[exponent]}`
}

const statusConfig: Record<
  FileListStatus,
  { label: string; tone: 'neutral' | 'primary' | 'success' | 'danger' }
> = {
  idle: { label: 'Ready', tone: 'neutral' },
  uploading: { label: 'Uploading', tone: 'primary' },
  done: { label: 'Uploaded', tone: 'success' },
  error: { label: 'Error', tone: 'danger' },
}

function renderFileTypeIcon(item: FileListItem) {
  const mime = (item.type ?? '').toLowerCase()
  const name = item.name.toLowerCase()

  if (mime.startsWith('image/') || /\.(png|jpe?g|gif|webp|avif|svg)$/.test(name)) {
    return <ImageIcon aria-hidden="true" className="size-5" />
  }
  if (mime.startsWith('video/') || /\.(mp4|webm|mov|mkv)$/.test(name)) {
    return <VideoIcon aria-hidden="true" className="size-5" />
  }
  return <DocumentIcon aria-hidden="true" className="size-5" />
}

/**
 * Accessible list of uploaded or attached files with upload progress bars,
 * semantic status badges, error alerts, and retry/download/remove actions.
 */
export function FileList({
  items,
  onRemove,
  onRetry,
  onDownload,
  disabled = false,
  compact = false,
  emptyMessage,
  label = 'Attached files',
  removeLabel = (item) => `Remove ${item.name}`,
  retryLabel = (item) => `Retry ${item.name}`,
  downloadLabel = (item) => `Download ${item.name}`,
  className,
}: FileListProps) {
  const [announcement, setAnnouncement] = useState('')

  if (items.length === 0) {
    if (!emptyMessage) return null

    return (
      <p
        className={cn(
          'rounded-am-md border border-dashed border-am-border bg-am-surface px-4 py-4 text-center text-sm text-am-muted',
          className,
        )}
      >
        {emptyMessage}
      </p>
    )
  }

  return (
    <>
      <ul aria-label={label} className={cn('m-0 flex list-none flex-col gap-2 p-0', className)}>
        {items.map((item) => {
          const status = item.status ?? 'idle'
          const badge = statusConfig[status]
          const clampedProgress =
            item.progress !== undefined ? Math.min(100, Math.max(0, item.progress)) : undefined

          return (
            <li
              key={item.id}
              className={cn(
                'flex flex-col gap-2 rounded-am-md border border-am-border bg-am-surface text-am-foreground',
                compact ? 'p-2.5' : 'p-3',
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {item.previewUrl ? (
                    <img
                      src={item.previewUrl}
                      alt={`Preview of ${item.name}`}
                      width={40}
                      height={40}
                      loading="lazy"
                      decoding="async"
                      className="size-10 shrink-0 rounded-am-sm object-cover"
                    />
                  ) : (
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-am-sm bg-am-surface-muted text-am-muted">
                      {renderFileTypeIcon(item)}
                    </div>
                  )}

                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium text-am-foreground">
                      {item.name}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-am-muted tabular-nums">
                      {item.size !== undefined ? <span>{formatFileSize(item.size)}</span> : null}
                      {clampedProgress !== undefined && status === 'uploading' ? (
                        <span>{Math.round(clampedProgress)}%</span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge tone={badge.tone}>
                    {status === 'done' ? (
                      <CheckCircleIcon aria-hidden="true" className="size-3" />
                    ) : null}
                    {status === 'error' ? (
                      <AlertCircleIcon aria-hidden="true" className="size-3" />
                    ) : null}
                    <span>{badge.label}</span>
                  </Badge>

                  {item.href ? (
                    <a
                      href={item.href}
                      download={item.name}
                      aria-label={downloadLabel(item)}
                      title={downloadLabel(item)}
                      className={cn(
                        'inline-flex size-8 shrink-0 items-center justify-center rounded-am-md border border-am-border bg-transparent text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                        disabled && 'pointer-events-none opacity-55',
                      )}
                    >
                      <DownloadIcon aria-hidden="true" className="size-4" />
                    </a>
                  ) : onDownload && status === 'done' ? (
                    <IconButton
                      label={downloadLabel(item)}
                      icon={<DownloadIcon aria-hidden="true" className="size-4" />}
                      variant="tertiary"
                      size="sm"
                      disabled={disabled}
                      onClick={() => onDownload(item.id, item)}
                    />
                  ) : null}

                  {status === 'error' && onRetry ? (
                    <IconButton
                      label={retryLabel(item)}
                      icon={<RefreshCwIcon aria-hidden="true" className="size-4" />}
                      variant="tertiary"
                      size="sm"
                      disabled={disabled}
                      onClick={() => {
                        setAnnouncement(`Retrying upload for ${item.name}.`)
                        onRetry(item.id, item)
                      }}
                    />
                  ) : null}

                  {onRemove ? (
                    <IconButton
                      label={removeLabel(item)}
                      icon={<CloseIcon aria-hidden="true" className="size-4" />}
                      variant="tertiary"
                      size="sm"
                      disabled={disabled}
                      onClick={() => {
                        setAnnouncement(`Removed ${item.name}.`)
                        onRemove(item.id, item)
                      }}
                    />
                  ) : null}
                </div>
              </div>

              {clampedProgress !== undefined ? (
                <div
                  role="progressbar"
                  aria-label={`Upload progress for ${item.name}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={clampedProgress}
                  className="h-1.5 w-full overflow-hidden rounded-am-full bg-am-surface-muted"
                >
                  <div
                    className={cn(
                      'h-full w-full origin-left rounded-am-full transition-transform duration-200',
                      status === 'error'
                        ? 'bg-am-danger'
                        : status === 'done'
                          ? 'bg-am-success'
                          : 'bg-am-primary',
                    )}
                    style={{ transform: `scaleX(${clampedProgress / 100})` }}
                  />
                </div>
              ) : null}

              {item.errorMessage ? (
                <p
                  role="alert"
                  className="flex items-center gap-1.5 text-xs font-medium text-am-danger"
                >
                  <AlertCircleIcon aria-hidden="true" className="size-3.5 shrink-0" />
                  <span>{item.errorMessage}</span>
                </p>
              ) : null}
            </li>
          )
        })}
      </ul>

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </VisuallyHidden>
    </>
  )
}
