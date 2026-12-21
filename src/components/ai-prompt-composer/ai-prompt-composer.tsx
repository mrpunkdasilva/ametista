import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { formatFileSize } from '../file-upload/file-upload'
import { CloseIcon, DocumentIcon, LoaderIcon, PaperclipIcon, SendIcon } from '../icon'

export interface AiPromptAttachment {
  id: string
  name: string
  size?: number
  type?: string
  file?: File
}

export interface AiPromptComposerSubmitPayload {
  prompt: string
  attachments: AiPromptAttachment[]
}

export interface AiPromptComposerProps {
  /** Controlled prompt text value. */
  value?: string
  /** Initial uncontrolled prompt text value. */
  defaultValue?: string
  /** Callback fired when the prompt text changes. */
  onValueChange?: (value: string) => void
  /** Controlled attachments list. */
  attachments?: AiPromptAttachment[]
  /** Initial uncontrolled attachments list. */
  defaultAttachments?: AiPromptAttachment[]
  /** Callback fired when attachments are added or removed. */
  onAttachmentsChange?: (attachments: AiPromptAttachment[]) => void
  /** Callback fired when the user submits the prompt. Clears uncontrolled state on submit. */
  onSubmit: (payload: AiPromptComposerSubmitPayload) => void
  /** Optional callback to stop an active AI generation. */
  onStop?: () => void
  /** Indicates that an AI response is currently generating. */
  isGenerating?: boolean
  /** Accessible label for the prompt textarea. */
  label?: string
  /** Visually hides the label while keeping it available to screen readers. */
  hideLabel?: boolean
  /** Placeholder text guiding the user on what to ask. */
  placeholder?: string
  /** Helper or keyboard-shortcut hint rendered below the composer. */
  hint?: string
  /** Validation error message rendered below the composer. */
  error?: string
  /** Disables typing, attaching files, and submitting. */
  disabled?: boolean
  /** Enables the file attachment button and hidden file input. */
  allowAttachments?: boolean
  /** Accepted file MIME types or extensions for the file input. */
  accept?: string
  /** Allows selecting multiple files at once. */
  multipleAttachments?: boolean
  /** Maximum number of attached files allowed. */
  maxAttachments?: number
  /** Maximum character limit for the prompt textarea. */
  maxLength?: number
  /** Displays a live character counter when `maxLength` is set. */
  showCount?: boolean
  /** Submits when pressing Enter (Shift+Enter inserts a newline). */
  submitOnEnter?: boolean
  /** Allows submitting when only attachments are present or text is empty. */
  allowEmptySubmit?: boolean
  /** Label for the submit button. */
  submitLabel?: string
  /** Label for the stop button shown when `isGenerating` is true. */
  stopLabel?: string
  /** Accessible label for the attach files button. */
  attachLabel?: string
  /** Accessible label for the attachments list. */
  attachmentsListLabel?: string
  /** Optional extra controls rendered in the composer footer toolbar. */
  toolbarActions?: ReactNode
  /** Optional header slot rendered above the input (e.g. prompt suggestions). */
  headerContent?: ReactNode
  /** Default number of visible rows for the textarea. */
  rows?: number
  /** Optional custom id for the textarea element. */
  id?: string
  className?: string
}

function createAttachmentId(file: File, index: number): string {
  const uniqueSuffix =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${index}`
  return `${file.name}-${file.size}-${uniqueSuffix}`
}

/**
 * Accessible multi-line AI prompt composer with file attachments, keyboard submission,
 * and non-modal stop/cancel support for long-running AI responses.
 */
export function AiPromptComposer({
  value,
  defaultValue = '',
  onValueChange,
  attachments,
  defaultAttachments = [],
  onAttachmentsChange,
  onSubmit,
  onStop,
  isGenerating = false,
  label = 'Message the assistant',
  hideLabel = false,
  placeholder = 'Ask a question, describe a task, or attach context...',
  hint = 'Press Enter to send, Shift+Enter for a new line.',
  error,
  disabled = false,
  allowAttachments = true,
  accept,
  multipleAttachments = true,
  maxAttachments,
  maxLength,
  showCount = false,
  submitOnEnter = true,
  allowEmptySubmit = false,
  submitLabel = 'Send',
  stopLabel = 'Stop',
  attachLabel = 'Attach files',
  attachmentsListLabel = 'Attached files',
  toolbarActions,
  headerContent,
  rows = 2,
  id,
  className,
}: AiPromptComposerProps) {
  const generatedId = useId()
  const textareaId = id ?? generatedId
  const hintId = `${textareaId}-hint`
  const errorId = `${textareaId}-error`
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const [liveStatus, setLiveStatus] = useState('')

  const [prompt, setPrompt] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  })

  const [currentAttachments, setCurrentAttachments] = useControllableState<AiPromptAttachment[]>({
    value: attachments,
    defaultValue: defaultAttachments,
    onChange: onAttachmentsChange,
  })

  const trimmedPrompt = prompt.trim()
  const hasContent = trimmedPrompt.length > 0 || currentAttachments.length > 0
  const canSubmit = !disabled && !isGenerating && (allowEmptySubmit || hasContent)
  const attachmentLimitReached =
    maxAttachments !== undefined && currentAttachments.length >= maxAttachments

  const describedByIds = [hint ? hintId : undefined, error ? errorId : undefined].filter(Boolean)
  const describedBy = describedByIds.length > 0 ? describedByIds.join(' ') : undefined

  const submitCurrentPrompt = () => {
    if (!canSubmit) return

    onSubmit({
      prompt: trimmedPrompt,
      attachments: currentAttachments,
    })

    if (value === undefined) {
      setPrompt('')
    }
    if (attachments === undefined && currentAttachments.length > 0) {
      setCurrentAttachments([])
    }
    setLiveStatus('Prompt sent.')
  }

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submitCurrentPrompt()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      submitOnEnter &&
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault()
      submitCurrentPrompt()
    }
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files
    if (!selectedFiles || selectedFiles.length === 0 || disabled) return

    const incoming = Array.from(selectedFiles)
    const remainingSlots =
      maxAttachments !== undefined
        ? Math.max(0, maxAttachments - currentAttachments.length)
        : incoming.length

    const filesToAdd = multipleAttachments
      ? incoming.slice(0, remainingSlots)
      : incoming.slice(0, 1)

    if (filesToAdd.length > 0) {
      const mapped: AiPromptAttachment[] = filesToAdd.map((file, index) => ({
        id: createAttachmentId(file, index),
        name: file.name,
        size: file.size,
        type: file.type || undefined,
        file,
      }))

      const next = multipleAttachments ? [...currentAttachments, ...mapped] : mapped
      setCurrentAttachments(next)
      setLiveStatus(
        filesToAdd.length === 1
          ? `Attached ${filesToAdd[0].name}.`
          : `Attached ${filesToAdd.length} files.`,
      )
    }

    event.target.value = ''
  }

  const handleRemoveAttachment = (attachment: AiPromptAttachment) => {
    if (disabled) return
    const next = currentAttachments.filter((item) => item.id !== attachment.id)
    setCurrentAttachments(next)
    setLiveStatus(`Removed ${attachment.name}.`)
    textareaRef.current?.focus()
  }

  const handleStop = () => {
    onStop?.()
    setLiveStatus('Generation stopped.')
  }

  return (
    <form onSubmit={handleFormSubmit} className={cn('flex w-full flex-col gap-2', className)}>
      {headerContent ? <div>{headerContent}</div> : null}

      <label
        htmlFor={textareaId}
        className={cn(hideLabel ? 'sr-only' : 'text-xs font-semibold text-am-foreground')}
      >
        {label}
      </label>

      <div
        className={cn(
          'flex flex-col rounded-am-lg border border-am-border bg-am-surface shadow-am-sm transition-colors focus-within:border-am-primary focus-within:ring-2 focus-within:ring-am-focus/25',
          error && 'border-am-danger focus-within:border-am-danger focus-within:ring-am-danger/20',
          disabled && 'bg-am-surface-muted/60 opacity-70',
        )}
      >
        {currentAttachments.length > 0 ? (
          <ul
            aria-label={attachmentsListLabel}
            className="m-0 flex list-none flex-wrap gap-2 border-b border-am-border px-3 py-2.5"
          >
            {currentAttachments.map((attachment) => (
              <li
                key={attachment.id}
                className="inline-flex max-w-full items-center gap-1.5 rounded-am-md border border-am-border bg-am-surface-muted py-1 pr-1 pl-2.5 text-xs text-am-foreground"
              >
                <DocumentIcon aria-hidden="true" className="size-3.5 shrink-0 text-am-muted" />
                <span className="max-w-44 truncate font-medium">{attachment.name}</span>
                {attachment.size !== undefined ? (
                  <span className="shrink-0 text-am-muted tabular-nums">
                    ({formatFileSize(attachment.size)})
                  </span>
                ) : null}
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={`Remove ${attachment.name}`}
                  onClick={() => handleRemoveAttachment(attachment)}
                  className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface hover:text-am-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CloseIcon aria-hidden="true" className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <textarea
          ref={textareaRef}
          id={textareaId}
          rows={rows}
          maxLength={maxLength}
          value={prompt}
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          onChange={(event) => setPrompt(event.target.value)}
          onKeyDown={handleKeyDown}
          className="min-h-14 max-h-48 w-full resize-none bg-transparent px-3.5 pt-3 pb-2 text-sm leading-relaxed text-am-foreground placeholder:text-am-muted focus:outline-none disabled:cursor-not-allowed"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 pb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {allowAttachments ? (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={accept}
                  multiple={multipleAttachments}
                  disabled={disabled || isGenerating || attachmentLimitReached}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="sr-only"
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  aria-label={attachLabel}
                  disabled={disabled || isGenerating || attachmentLimitReached}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-am-md border border-am-border bg-am-surface px-2.5 py-1.5 text-xs font-medium text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <PaperclipIcon aria-hidden="true" className="size-4 shrink-0" />
                  <span>{attachLabel}</span>
                </button>
              </>
            ) : null}
            {toolbarActions}
          </div>

          <div className="flex items-center gap-2">
            {showCount && maxLength !== undefined ? (
              <span className="text-xs text-am-muted tabular-nums">
                {prompt.length} / {maxLength}
              </span>
            ) : null}

            {isGenerating && onStop ? (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-am-md border border-am-border bg-am-surface-muted px-3.5 py-1.5 text-xs font-semibold text-am-foreground transition-colors hover:bg-am-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus"
              >
                <LoaderIcon
                  aria-hidden="true"
                  className="size-3.5 shrink-0 motion-safe:animate-spin"
                />
                <span>{stopLabel}</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!canSubmit}
                className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-am-md bg-am-primary px-3.5 py-1.5 text-xs font-semibold text-am-primary-fg transition-colors hover:bg-am-primary-hover active:bg-am-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus disabled:cursor-not-allowed disabled:opacity-55"
              >
                <SendIcon aria-hidden="true" className="size-3.5 shrink-0" />
                <span>{submitLabel}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {error ? (
        <p id={errorId} role="alert" className="m-0 text-xs font-medium text-am-danger">
          {error}
        </p>
      ) : null}

      {hint ? (
        <p id={hintId} className="m-0 text-xs text-am-muted">
          {hint}
        </p>
      ) : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {liveStatus}
      </VisuallyHidden>
    </form>
  )
}
