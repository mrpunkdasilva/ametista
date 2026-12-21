import { cva, type VariantProps } from 'class-variance-authority'
import { useId, useMemo, type ReactNode } from 'react'
import { useClipboard } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { AlertTriangleIcon, CheckIcon, ClockIcon, CopyIcon, RefreshCwIcon } from '../icon'
import { Skeleton } from '../skeleton/skeleton'

export type QrDisplayStatus = 'active' | 'expired' | 'loading'

const qrDisplayVariants = cva(
  'flex flex-col items-center gap-4 rounded-am-lg border bg-am-surface p-5 text-am-foreground shadow-am-sm',
  {
    variants: {
      status: {
        active: 'border-am-border',
        expired: 'border-am-warning/40',
        loading: 'border-am-border',
      },
    },
    defaultVariants: {
      status: 'active',
    },
  },
)

const MATRIX_SIZE = 25

function isFinderCell(row: number, col: number): boolean {
  const inTopLeft = row < 8 && col < 8
  const inTopRight = row < 8 && col >= MATRIX_SIZE - 8
  const inBottomLeft = row >= MATRIX_SIZE - 8 && col < 8
  return inTopLeft || inTopRight || inBottomLeft
}

function isFinderFilled(row: number, col: number): boolean {
  const checkBox = (r: number, c: number) => {
    if (r < 0 || r > 6 || c < 0 || c > 6) return false
    if (r === 0 || r === 6 || c === 0 || c === 6) return true
    return r >= 2 && r <= 4 && c >= 2 && c <= 4
  }

  if (row < 8 && col < 8) return checkBox(row, col)
  if (row < 8 && col >= MATRIX_SIZE - 8) return checkBox(row, col - (MATRIX_SIZE - 8) - 1)
  if (row >= MATRIX_SIZE - 8 && col < 8) return checkBox(row - (MATRIX_SIZE - 8) - 1, col)
  return false
}

/**
 * Builds a single SVG path representing a deterministic 25x25 QR-style matrix
 * with standard finder patterns and a quiet zone for high-contrast rendering.
 */
function buildQrMatrixPath(value: string): string {
  let hash = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  const commands: string[] = []

  for (let row = 0; row < MATRIX_SIZE; row += 1) {
    for (let col = 0; col < MATRIX_SIZE; col += 1) {
      let filled = false

      if (isFinderCell(row, col)) {
        filled = isFinderFilled(row, col)
      } else if (row === 6 || col === 6) {
        filled = (row + col) % 2 === 0
      } else {
        hash ^= (row * 31 + col * 17) | 0
        hash = Math.imul(hash, 16777619)
        filled = ((hash >>> 24) & 1) === 1
      }

      if (filled) {
        commands.push(`M${col} ${row}h1v1h-1z`)
      }
    }
  }

  return commands.join('')
}

export interface QrDisplayProps extends VariantProps<typeof qrDisplayVariants> {
  /** Payload encoded in the QR code and copied by the fallback action. */
  value: string
  /** Card title describing the QR code purpose. */
  title?: ReactNode
  /** Supporting instructions for scanning or copying. */
  description?: ReactNode
  /** Optional externally generated QR image URL (with explicit dimensions to avoid CLS). */
  imageSrc?: string
  /** Accessible alternative text for the QR graphic. */
  imageAlt?: string
  /** Custom QR graphic element (SVG or canvas) rendered inside the frame. */
  children?: ReactNode
  /** Square pixel dimension of the QR code graphic. */
  size?: number
  /** Current state of the QR code payload. */
  status?: QrDisplayStatus
  /** Optional expiration badge text (e.g., "Expires in 04:32"). */
  expiresInLabel?: string
  /** Whether to display the copyable fallback text below the QR code. */
  showValueText?: boolean
  /** Accessible label for the fallback value code block. */
  valueLabel?: string
  /** Label for the copy button before copying. */
  copyLabel?: string
  /** Label for the copy button after copying. */
  copiedLabel?: string
  /** Label for the expired status pill. */
  expiredLabel?: string
  /** Label for the refresh action shown when expired or provided. */
  refreshLabel?: string
  /** Callback fired when the payload is copied. */
  onCopy?: (value: string) => void
  /** Callback fired when the user requests a fresh QR code. */
  onRefresh?: () => void
  /** Additional trailing actions rendered alongside the copy button. */
  actions?: ReactNode
  /** Accessible region label when `title` is omitted. */
  label?: string
  /** Semantic heading level for `title`. */
  headingLevel?: 'h2' | 'h3' | 'h4'
  className?: string
}

/**
 * Accessible QR code display card with fixed-dimension quiet zone (zero CLS),
 * expiration/loading states, and fallback text copy for non-camera flows.
 */
export function QrDisplay({
  value,
  title,
  description,
  imageSrc,
  imageAlt,
  children,
  size = 176,
  status = 'active',
  expiresInLabel,
  showValueText = true,
  valueLabel = 'Fallback code',
  copyLabel = 'Copy code',
  copiedLabel = 'Copied',
  expiredLabel = 'Expired code',
  refreshLabel = 'Generate new code',
  onCopy,
  onRefresh,
  actions,
  label = 'QR code display',
  headingLevel = 'h3',
  className,
}: QrDisplayProps) {
  const headingId = useId()
  const valueId = useId()
  const Heading = headingLevel
  const { copied, copy } = useClipboard({ resetAfterMs: 2000, onCopy })

  const matrixPath = useMemo(() => buildQrMatrixPath(value || 'ametista'), [value])
  const resolvedAlt =
    imageAlt ?? (typeof title === 'string' ? `QR code for ${title}` : 'QR code graphic')
  const isExpired = status === 'expired'
  const isLoading = status === 'loading'

  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      aria-label={title ? undefined : label}
      className={cn(qrDisplayVariants({ status }), className)}
    >
      {title || description ? (
        <header className="flex w-full flex-col items-center gap-1 text-center">
          {title ? (
            <Heading id={headingId} className="m-0 text-base font-semibold text-am-foreground">
              {title}
            </Heading>
          ) : null}
          {description ? <p className="m-0 text-sm text-am-muted">{description}</p> : null}
        </header>
      ) : null}

      {isExpired ? (
        <div
          role="status"
          className="inline-flex items-center gap-1.5 rounded-am-full border border-am-warning/30 bg-am-warning-surface px-3 py-1 text-xs font-semibold text-am-warning"
        >
          <AlertTriangleIcon aria-hidden="true" className="size-3.5 shrink-0" />
          <span>{expiredLabel}</span>
        </div>
      ) : expiresInLabel && !isLoading ? (
        <div className="inline-flex items-center gap-1.5 rounded-am-full bg-am-surface-muted px-3 py-1 text-xs font-medium text-am-muted tabular-nums">
          <ClockIcon aria-hidden="true" className="size-3.5 shrink-0" />
          <span>{expiresInLabel}</span>
        </div>
      ) : null}

      <div
        className="relative flex shrink-0 items-center justify-center rounded-am-md border border-am-border bg-white p-3"
        style={{ width: size + 24, height: size + 24 }}
      >
        {isLoading ? (
          <Skeleton
            variant="rect"
            width={size}
            height={size}
            className="rounded-am-sm"
            aria-label="Loading QR code"
          />
        ) : children ? (
          <div className={cn(isExpired && 'opacity-35')}>{children}</div>
        ) : imageSrc ? (
          <img
            src={imageSrc}
            alt={resolvedAlt}
            width={size}
            height={size}
            decoding="async"
            className={cn('block shrink-0 object-contain', isExpired && 'opacity-35')}
          />
        ) : (
          <svg
            role="img"
            aria-label={resolvedAlt}
            width={size}
            height={size}
            viewBox={`0 0 ${MATRIX_SIZE} ${MATRIX_SIZE}`}
            shapeRendering="crispEdges"
            className={cn('block shrink-0 text-[#111827]', isExpired && 'opacity-35')}
          >
            <rect width={MATRIX_SIZE} height={MATRIX_SIZE} fill="#ffffff" />
            <path d={matrixPath} fill="currentColor" />
          </svg>
        )}
      </div>

      {showValueText && !isLoading ? (
        <div className="w-full max-w-full">
          <span id={valueId} className="sr-only">
            {valueLabel}
          </span>
          <code
            aria-labelledby={valueId}
            className="block w-full overflow-x-auto rounded-am-md border border-am-border bg-am-surface-muted px-3 py-2 text-center font-am-mono text-xs text-am-foreground select-all"
          >
            {value}
          </code>
        </div>
      ) : null}

      <div className="flex w-full flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          disabled={isLoading || isExpired || !value}
          onClick={() => void copy(value)}
          className={cn(
            'inline-flex min-h-10 min-w-32 cursor-pointer items-center justify-center gap-2 rounded-am-md border px-4 py-2 text-sm font-semibold transition-colors',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
            'disabled:cursor-not-allowed disabled:opacity-55',
            copied
              ? 'border-am-success bg-am-success-surface text-am-success'
              : 'border-am-border bg-am-secondary text-am-secondary-fg hover:bg-am-secondary-hover',
          )}
        >
          {copied ? (
            <CheckIcon aria-hidden="true" className="size-4 shrink-0" />
          ) : (
            <CopyIcon aria-hidden="true" className="size-4 shrink-0" />
          )}
          <span>{copied ? copiedLabel : copyLabel}</span>
        </button>

        {onRefresh ? (
          <button
            type="button"
            disabled={isLoading}
            onClick={onRefresh}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-am-md border border-am-border bg-am-surface px-4 py-2 text-sm font-semibold text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:opacity-55"
          >
            <RefreshCwIcon aria-hidden="true" className="size-4 shrink-0" />
            <span>{refreshLabel}</span>
          </button>
        ) : null}

        {actions}
      </div>

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {copied ? `${copiedLabel}: ${valueLabel}` : ''}
      </VisuallyHidden>
    </section>
  )
}
