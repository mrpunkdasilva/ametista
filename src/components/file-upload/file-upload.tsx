import { AlertCircleIcon, CheckCircleIcon, CloseIcon, DocumentIcon, UploadIcon } from '../icon'
import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Box, Inline, List, ListItem, Span, Stack, Text } from '../../primitives'
import { Badge } from '../badge/badge'
import { Button } from '../button/button'
import { Field } from '../field/field'
import { IconButton } from '../icon-button/icon-button'

export interface UploadedFileItem {
  id: string
  name: string
  size: number
  type?: string
  progress?: number
  status?: 'idle' | 'uploading' | 'done' | 'error'
  errorMessage?: string
  previewUrl?: string
  file?: File
}

export interface FileUploadProps {
  /** Visible label for the file upload field. */
  label: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Helper text displayed below the field. */
  hint?: string
  /** External validation error message displayed below the field. */
  error?: string
  /** Marks the field as required. */
  required?: boolean
  /** Optional custom id for the native file input. */
  id?: string
  /** Additional CSS classes for the outer field wrapper. */
  className?: string
  /** Comma-separated MIME types or file extensions (e.g. `image/*,.pdf`). */
  accept?: string
  /** Allows selecting multiple files. */
  multiple?: boolean
  /** Maximum allowed size per file in bytes. */
  maxSizeBytes?: number
  /** Maximum number of files allowed in the list. */
  maxFiles?: number
  /** Disables dropping, selecting, and removing files. */
  disabled?: boolean
  /** Controlled list of uploaded files. */
  files?: UploadedFileItem[]
  /** Initial list of files when uncontrolled. */
  defaultFiles?: UploadedFileItem[]
  /** Callback fired when files are added or removed. */
  onFilesChange?: (files: UploadedFileItem[]) => void
  /** Callback fired when one or more files fail validation. */
  onReject?: (reasons: string[]) => void
  /** Primary heading text inside the dropzone. */
  dropzoneTitle?: string
  /** Supporting text inside the dropzone. */
  dropzoneDescription?: string
  /** Label for the file picker trigger button. */
  browseLabel?: string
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
    if (token.endsWith('/*')) {
      return fileType.startsWith(token.slice(0, -1))
    }
    if (token.startsWith('.')) {
      return fileName.endsWith(token)
    }
    return fileType === token
  })
}

function createFileItem(file: File, fallbackIndex: number): UploadedFileItem {
  const uniqueSuffix =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${fallbackIndex}`

  let previewUrl: string | undefined
  if (
    file.type.startsWith('image/') &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function'
  ) {
    try {
      previewUrl = URL.createObjectURL(file as unknown as Blob)
    } catch {
      previewUrl = undefined
    }
  }

  return {
    id: `${file.name}-${file.size}-${uniqueSuffix}`,
    name: file.name,
    size: file.size,
    type: file.type || undefined,
    status: 'idle',
    previewUrl,
    file,
  }
}

const statusConfig: Record<
  NonNullable<UploadedFileItem['status']>,
  { label: string; tone: 'neutral' | 'primary' | 'success' | 'danger' }
> = {
  idle: { label: 'Ready', tone: 'neutral' },
  uploading: { label: 'Uploading', tone: 'primary' },
  done: { label: 'Uploaded', tone: 'success' },
  error: { label: 'Error', tone: 'danger' },
}

export function FileUpload({
  label,
  hideLabel = false,
  hint,
  error,
  required = false,
  id,
  className,
  accept,
  multiple = false,
  maxSizeBytes,
  maxFiles,
  disabled = false,
  files,
  defaultFiles = [],
  onFilesChange,
  onReject,
  dropzoneTitle = 'Drag and drop files here',
  dropzoneDescription,
  browseLabel = 'Select files',
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const listId = useId()
  const [isDragging, setIsDragging] = useState(false)
  const [validationErrors, setValidationErrors] = useState<string[]>([])

  const [currentFiles, setCurrentFiles] = useControllableState<UploadedFileItem[]>({
    value: files,
    defaultValue: defaultFiles,
    onChange: onFilesChange,
  })

  const processFiles = (incoming: FileList | null) => {
    if (disabled || !incoming || incoming.length === 0) return

    const candidates = Array.from(incoming)
    const reasons: string[] = []
    const accepted: UploadedFileItem[] = []
    const baseFiles = multiple ? currentFiles : []

    for (const [index, file] of candidates.entries()) {
      if (!matchesAccept(file, accept)) {
        reasons.push(`${file.name}: file type is not accepted.`)
        continue
      }

      if (maxSizeBytes !== undefined && file.size > maxSizeBytes) {
        reasons.push(`${file.name}: exceeds maximum size of ${formatFileSize(maxSizeBytes)}.`)
        continue
      }

      const effectiveMaxFiles = multiple ? maxFiles : 1
      if (
        effectiveMaxFiles !== undefined &&
        baseFiles.length + accepted.length >= effectiveMaxFiles
      ) {
        reasons.push(`${file.name}: maximum of ${effectiveMaxFiles} file(s) allowed.`)
        continue
      }

      accepted.push(createFileItem(file, index))
    }

    setValidationErrors(reasons)
    if (reasons.length > 0) {
      onReject?.(reasons)
    }

    if (accepted.length > 0) {
      setCurrentFiles(multiple ? [...baseFiles, ...accepted] : [accepted[0]])
    }
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    processFiles(event.target.files)
    event.target.value = ''
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (!disabled) {
      setIsDragging(true)
    }
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    if (!disabled) {
      processFiles(event.dataTransfer.files)
    }
  }

  const handleRemove = (fileId: string) => {
    if (disabled) return
    setCurrentFiles(currentFiles.filter((item) => item.id !== fileId))
  }

  const hasError = Boolean(error) || validationErrors.length > 0

  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      required={required}
      id={id}
      className={className}
    >
      {({ id: fieldId, describedBy, invalid, required: isRequired }) => (
        <Stack space={3}>
          <Box
            padding={4}
            radius="lg"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              'border-2 border-dashed border-am-border bg-am-surface transition-colors',
              isDragging && !disabled && 'border-am-primary bg-am-surface-selected',
              (invalid || hasError) && 'border-am-danger',
              disabled && 'cursor-not-allowed bg-am-surface-muted opacity-60',
            )}
          >
            <input
              ref={inputRef}
              id={fieldId}
              type="file"
              accept={accept}
              multiple={multiple}
              disabled={disabled}
              tabIndex={-1}
              aria-describedby={describedBy}
              aria-invalid={invalid || hasError || undefined}
              aria-required={isRequired || undefined}
              className="sr-only"
              onChange={handleInputChange}
            />

            <Stack space={2} align="center" className="py-3 text-center">
              <Box
                background="muted"
                radius="full"
                className="flex size-10 items-center justify-center text-am-muted"
              >
                <UploadIcon aria-hidden="true" className="size-5" />
              </Box>
              <Stack space={1} align="center">
                <Text variant="body-small" className="font-medium text-am-foreground">
                  {dropzoneTitle}
                </Text>
                {dropzoneDescription ? (
                  <Text variant="caption" color="muted">
                    {dropzoneDescription}
                  </Text>
                ) : null}
              </Stack>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
              >
                {browseLabel}
              </Button>
            </Stack>
          </Box>

          {validationErrors.length > 0 ? (
            <Box
              role="alert"
              padding={3}
              radius="md"
              className="border border-am-danger/30 bg-am-danger-surface text-am-danger"
            >
              <Stack space={1}>
                {validationErrors.map((reason) => (
                  <Inline key={reason} space={2} align="center" wrap={false}>
                    <AlertCircleIcon aria-hidden="true" className="size-4 shrink-0" />
                    <Text variant="caption" color="danger" className="font-medium">
                      {reason}
                    </Text>
                  </Inline>
                ))}
              </Stack>
            </Box>
          ) : null}

          {currentFiles.length > 0 ? (
            <List id={listId} aria-label="Uploaded files" className="flex flex-col gap-2">
              {currentFiles.map((item) => {
                const status = item.status ?? 'idle'
                const badge = statusConfig[status]
                const clampedProgress =
                  item.progress !== undefined
                    ? Math.min(100, Math.max(0, item.progress))
                    : undefined

                return (
                  <ListItem key={item.id} padding={3} radius="md" border background="surface">
                    <Stack space={2}>
                      <Inline space={3} align="center" wrap={false} className="justify-between">
                        <Inline space={3} align="center" wrap={false} className="min-w-0 flex-1">
                          {item.previewUrl ? (
                            <img
                              src={item.previewUrl}
                              alt={`Preview of ${item.name}`}
                              className="size-10 shrink-0 rounded-am-sm object-cover"
                            />
                          ) : (
                            <Box
                              background="muted"
                              radius="sm"
                              className="flex size-10 shrink-0 items-center justify-center text-am-muted"
                            >
                              <DocumentIcon aria-hidden="true" className="size-5" />
                            </Box>
                          )}

                          <Stack space={0} className="min-w-0 flex-1">
                            <Text
                              variant="body-small"
                              truncate
                              className="font-medium text-am-foreground"
                            >
                              {item.name}
                            </Text>
                            <Inline space={2} align="center">
                              <Span className="text-xs text-am-muted">
                                {formatFileSize(item.size)}
                              </Span>
                              {clampedProgress !== undefined && status === 'uploading' ? (
                                <Span className="text-xs text-am-muted">
                                  {Math.round(clampedProgress)}%
                                </Span>
                              ) : null}
                            </Inline>
                          </Stack>
                        </Inline>

                        <Inline space={2} align="center" wrap={false} className="shrink-0">
                          <Badge tone={badge.tone}>
                            {status === 'done' ? (
                              <CheckCircleIcon aria-hidden="true" className="size-3" />
                            ) : null}
                            {badge.label}
                          </Badge>
                          <IconButton
                            label={`Remove ${item.name}`}
                            icon={<CloseIcon aria-hidden="true" className="size-4" />}
                            variant="tertiary"
                            size="sm"
                            disabled={disabled}
                            onClick={() => handleRemove(item.id)}
                          />
                        </Inline>
                      </Inline>

                      {clampedProgress !== undefined ? (
                        <Box
                          role="progressbar"
                          aria-label={`Upload progress for ${item.name}`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={clampedProgress}
                          className="h-1.5 w-full overflow-hidden rounded-am-full bg-am-surface-muted"
                        >
                          <Box
                            className={cn(
                              'h-full rounded-am-full transition-all',
                              status === 'error'
                                ? 'bg-am-danger'
                                : status === 'done'
                                  ? 'bg-am-success'
                                  : 'bg-am-primary',
                            )}
                            style={{ width: `${clampedProgress}%` }}
                          />
                        </Box>
                      ) : null}

                      {item.errorMessage ? (
                        <Text variant="caption" color="danger">
                          {item.errorMessage}
                        </Text>
                      ) : null}
                    </Stack>
                  </ListItem>
                )
              })}
            </List>
          ) : null}
        </Stack>
      )}
    </Field>
  )
}
