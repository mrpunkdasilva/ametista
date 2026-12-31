import { cva, type VariantProps } from 'class-variance-authority'
import { useId, useRef, useState, type ChangeEvent, type DragEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { AlertCircleIcon, LoaderIcon, UploadIcon } from '../icon'

export type DropzoneRejectionReason = 'invalid-type' | 'file-too-large' | 'too-many-files'

export interface DropzoneRejection {
  /** The rejected File object. */
  file: File
  /** Machine-readable rejection reason. */
  reason: DropzoneRejectionReason
  /** Human-readable validation message. */
  message: string
}

const dropzoneSurfaceVariants = cva(
  'group flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-am-lg border-2 border-dashed px-6 text-center transition-[background-color,border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus focus-visible:ring-offset-2 focus-visible:ring-offset-am-background disabled:cursor-not-allowed disabled:opacity-55',
  {
    variants: {
      size: {
        sm: 'min-h-28 py-4',
        md: 'min-h-40 py-6',
        lg: 'min-h-52 py-8',
      },
      state: {
        idle: 'border-am-border bg-am-surface hover:border-am-primary/60 hover:bg-am-surface-muted/60',
        dragging: 'border-am-primary bg-am-surface-selected',
        error: 'border-am-danger bg-am-danger-surface/40',
      },
    },
    defaultVariants: {
      size: 'md',
      state: 'idle',
    },
  },
)

export interface DropzoneProps extends VariantProps<typeof dropzoneSurfaceVariants> {
  /** Accessible label for the underlying native file input. */
  label?: string
  /** Primary prompt displayed inside the dropzone button. */
  title?: string
  /** Supporting helper text (for example, accepted formats and size limits). */
  description?: string
  /** Comma-separated MIME types or file extensions (e.g. `image/*,.pdf`). */
  accept?: string
  /** Allows dropping or selecting multiple files at once. */
  multiple?: boolean
  /** Maximum allowed size per file in bytes. */
  maxSizeBytes?: number
  /** Maximum number of files accepted in a single drop or selection. */
  maxFiles?: number
  /** Disables dropping, clicking, and keyboard activation. */
  disabled?: boolean
  /** Displays a non-blocking loading indicator while dropped files are processed. */
  loading?: boolean
  /** External validation or upload error message. */
  error?: string
  /** Callback invoked with validated files from drop or file picker selection. */
  onFilesDrop?: (files: File[]) => void
  /** Callback invoked when one or more files fail client-side validation. */
  onReject?: (rejections: DropzoneRejection[]) => void
  /** Optional custom content rendered inside the dropzone surface (avoid interactive children). */
  children?: ReactNode
  /** Optional custom id for the file input. */
  id?: string
  /** Additional CSS classes for the outer container. */
  className?: string
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB'] as const
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / 1024 ** exp
  return `${exp === 0 || Number.isInteger(value) ? value : value.toFixed(1)} ${units[exp]}`
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true
  const tokens = accept
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)

  if (tokens.length === 0) return true

  const fileName = file.name.toLowerCase()
  const fileType = file.type.toLowerCase()

  return tokens.some((token) => {
    if (token === '*/*') return true
    if (token.endsWith('/*')) return fileType.startsWith(token.slice(0, -1))
    if (token.startsWith('.')) return fileName.endsWith(token)
    return fileType === token
  })
}

/**
 * Keyboard-accessible and drag-and-drop file dropzone.
 * Satisfies WCAG 2.2 Dragging Movements (2.5.7) by offering native button/Enter/Space activation
 * alongside drag-and-drop with client-side validation and live status announcements.
 */
export function Dropzone({
  label = 'Upload files',
  title = 'Drop files here or press Enter to browse',
  description,
  accept,
  multiple = true,
  maxSizeBytes,
  maxFiles,
  disabled = false,
  loading = false,
  error,
  size = 'md',
  onFilesDrop,
  onReject,
  children,
  id,
  className,
}: DropzoneProps) {
  const generatedId = useId()
  const inputId = id ?? `${generatedId}-input`
  const titleId = `${generatedId}-title`
  const descriptionId = `${generatedId}-description`
  const errorId = `${generatedId}-error`

  const inputRef = useRef<HTMLInputElement | null>(null)
  const dragDepthRef = useRef(0)

  const [isDragging, setIsDragging] = useState(false)
  const [rejections, setRejections] = useState<DropzoneRejection[]>([])
  const [statusMessage, setStatusMessage] = useState('')

  const isDisabled = disabled || loading

  const processFileList = (fileList: FileList | null) => {
    if (isDisabled || !fileList || fileList.length === 0) return

    const candidates = Array.from(fileList)
    const accepted: File[] = []
    const rejected: DropzoneRejection[] = []
    const effectiveLimit = multiple ? maxFiles : 1

    for (const file of candidates) {
      if (!matchesAccept(file, accept)) {
        rejected.push({
          file,
          reason: 'invalid-type',
          message: `${file.name}: file type is not accepted.`,
        })
        continue
      }

      if (maxSizeBytes !== undefined && file.size > maxSizeBytes) {
        rejected.push({
          file,
          reason: 'file-too-large',
          message: `${file.name}: exceeds maximum size of ${formatBytes(maxSizeBytes)}.`,
        })
        continue
      }

      if (effectiveLimit !== undefined && accepted.length >= effectiveLimit) {
        rejected.push({
          file,
          reason: 'too-many-files',
          message: `${file.name}: maximum of ${effectiveLimit} file(s) allowed.`,
        })
        continue
      }

      accepted.push(file)
    }

    setRejections(rejected)

    if (rejected.length > 0) {
      onReject?.(rejected)
    }

    if (accepted.length > 0) {
      onFilesDrop?.(accepted)
      setStatusMessage(`${accepted.length} ${accepted.length === 1 ? 'file' : 'files'} selected.`)
    } else if (rejected.length > 0) {
      setStatusMessage('')
    }
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    processFileList(event.target.files)
    event.target.value = ''
  }

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (isDisabled) return
    dragDepthRef.current += 1
    setIsDragging(true)
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (!isDisabled) {
      event.dataTransfer.dropEffect = 'copy'
    }
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
    if (dragDepthRef.current === 0) {
      setIsDragging(false)
    }
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragDepthRef.current = 0
    setIsDragging(false)
    if (!isDisabled) {
      processFileList(event.dataTransfer.files)
    }
  }

  const hasError = Boolean(error) || rejections.length > 0
  const surfaceState = isDragging ? 'dragging' : hasError ? 'error' : 'idle'

  const describedByIds = [description ? descriptionId : null, hasError ? errorId : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn('flex w-full flex-col gap-2', className)}
    >
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={isDisabled}
        tabIndex={-1}
        onChange={handleInputChange}
        className="sr-only"
      />

      <button
        type="button"
        disabled={isDisabled}
        aria-busy={loading || undefined}
        aria-labelledby={titleId}
        aria-describedby={describedByIds || undefined}
        data-dragging={isDragging ? 'true' : 'false'}
        onClick={() => inputRef.current?.click()}
        className={dropzoneSurfaceVariants({ size, state: surfaceState })}
      >
        {children ?? (
          <>
            <span
              aria-hidden="true"
              className={cn(
                'flex size-11 shrink-0 items-center justify-center rounded-am-full transition-colors',
                isDragging
                  ? 'bg-am-primary text-am-primary-fg'
                  : 'bg-am-surface-muted text-am-muted group-hover:text-am-primary',
              )}
            >
              {loading ? (
                <LoaderIcon className="size-5 motion-safe:animate-spin" />
              ) : (
                <UploadIcon className="size-5" />
              )}
            </span>

            <span className="flex flex-col items-center gap-1">
              <span id={titleId} className="text-sm font-semibold text-am-foreground">
                {title}
              </span>
              {description ? (
                <span id={descriptionId} className="text-xs text-am-muted">
                  {description}
                </span>
              ) : null}
            </span>
          </>
        )}
      </button>

      {hasError ? (
        <div
          id={errorId}
          role="alert"
          className="flex flex-col gap-1 rounded-am-md border border-am-danger/30 bg-am-danger-surface px-3 py-2 text-xs text-am-danger"
        >
          {error ? (
            <div className="flex items-center gap-2 font-medium">
              <AlertCircleIcon aria-hidden="true" className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}
          {rejections.map((rejection) => (
            <div
              key={`${rejection.file.name}-${rejection.reason}`}
              className="flex items-center gap-2 font-medium"
            >
              <AlertCircleIcon aria-hidden="true" className="size-4 shrink-0" />
              <span>{rejection.message}</span>
            </div>
          ))}
        </div>
      ) : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </VisuallyHidden>
    </div>
  )
}
