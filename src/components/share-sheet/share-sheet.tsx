import { useId, useMemo, useState, type ReactNode } from 'react'
import { useClipboard } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  LinkIcon,
  MailIcon,
  ShareIcon,
  WhatsAppIcon,
} from '../icon'

export interface ShareChannel {
  /** Unique identifier for the share channel. */
  id: string
  /** Human-readable channel name (used as visible label and accessible name). */
  label: string
  /** Destination URL for link-based sharing channels. */
  href?: string
  /** Optional icon rendered alongside the channel label. */
  icon?: ReactNode
  /** Optional action handler for button-based sharing channels. */
  onClick?: () => void
  /** Opens link channels in a new tab with `rel="noreferrer noopener"`. */
  external?: boolean
  /** Disables interaction with this channel. */
  disabled?: boolean
}

export interface ShareSheetProps {
  /** Canonical URL to share and copy. */
  url: string
  /** Panel heading text. */
  title?: string
  /** Optional supporting description shown below the heading. */
  description?: string
  /** Message text prefilled by default share channels when `channels` is omitted. */
  shareText?: string
  /** Custom share channels. Defaults to Email and WhatsApp links built from `url`. */
  channels?: readonly ShareChannel[]
  /** Enables a native Web Share API button when `navigator.share` or `onNativeShare` is available. */
  showNativeShare?: boolean
  /** Optional custom handler for native sharing. */
  onNativeShare?: (payload: { url: string; title?: string; text?: string }) => void | Promise<void>
  /** Accessible label for the read-only URL input. */
  urlLabel?: string
  /** Copy button label before copying. */
  copyLabel?: string
  /** Copy button label after copying. */
  copiedLabel?: string
  /** Screen reader announcement emitted when the URL is copied. */
  copiedAnnouncement?: string
  /** Native share button label. */
  nativeShareLabel?: string
  /** Callback fired after the URL is copied. */
  onCopy?: (url: string) => void
  /** Callback fired whenever a channel is clicked. */
  onChannelClick?: (channel: ShareChannel) => void
  /** Duration in milliseconds before resetting the copied indicator. */
  resetDelay?: number
  /** Additional CSS classes for the root section element. */
  className?: string
}

/**
 * Accessible share links and copy-URL panel with live-region feedback and zero-CLS button sizing.
 */
export function ShareSheet({
  url,
  title = 'Share',
  description,
  shareText,
  channels,
  showNativeShare = false,
  onNativeShare,
  urlLabel = 'Shareable link',
  copyLabel = 'Copy link',
  copiedLabel = 'Copied',
  copiedAnnouncement = 'Link copied to clipboard.',
  nativeShareLabel = 'More sharing options',
  onCopy,
  onChannelClick,
  resetDelay = 2000,
  className,
}: ShareSheetProps) {
  const headingId = useId()
  const descriptionId = useId()
  const urlInputId = useId()
  const [statusMessage, setStatusMessage] = useState('')

  const { copied, copy } = useClipboard({
    resetAfterMs: resetDelay,
    onCopy: (copiedUrl) => {
      onCopy?.(copiedUrl)
    },
  })

  const resolvedChannels = useMemo<readonly ShareChannel[]>(() => {
    if (channels !== undefined) return channels

    const message = shareText ? `${shareText} ${url}` : url
    const encodedMessage = encodeURIComponent(message)
    const encodedSubject = encodeURIComponent(title)

    return [
      {
        id: 'email',
        label: 'Email',
        href: `mailto:?subject=${encodedSubject}&body=${encodedMessage}`,
        icon: <MailIcon aria-hidden="true" className="size-4 shrink-0" />,
        external: false,
      },
      {
        id: 'whatsapp',
        label: 'WhatsApp',
        href: `https://wa.me/?text=${encodedMessage}`,
        icon: <WhatsAppIcon aria-hidden="true" className="size-4 shrink-0" />,
        external: true,
      },
    ]
  }, [channels, shareText, title, url])

  const canUseNativeShare =
    showNativeShare &&
    (Boolean(onNativeShare) ||
      (typeof navigator !== 'undefined' && typeof navigator.share === 'function'))

  const handleCopy = async () => {
    const success = await copy(url)
    if (success) {
      setStatusMessage(copiedAnnouncement)
    }
  }

  const handleNativeShare = async () => {
    const payload = { url, title, text: shareText }
    try {
      if (onNativeShare) {
        await onNativeShare(payload)
      } else if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share(payload)
      }
      setStatusMessage('Share dialog opened.')
    } catch {
      // User cancellation or unsupported context should fail silently without disrupting focus.
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        'flex w-full flex-col gap-4 rounded-am-lg border border-am-border bg-am-surface p-4 text-am-foreground shadow-am-sm',
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden="true"
          className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-am-md bg-am-secondary text-am-secondary-fg"
        >
          <ShareIcon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={headingId} className="m-0 text-base font-semibold text-am-foreground">
            {title}
          </h2>
          {description ? (
            <p id={descriptionId} className="mt-1 mb-0 text-sm text-am-muted">
              {description}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={urlInputId} className="text-xs font-medium text-am-muted">
          {urlLabel}
        </label>
        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
          <div className="relative flex min-w-0 flex-1 items-center">
            <LinkIcon
              aria-hidden="true"
              className="pointer-events-none absolute left-3 size-4 text-am-muted"
            />
            <input
              id={urlInputId}
              type="url"
              readOnly
              value={url}
              onFocus={(event) => event.currentTarget.select()}
              className="h-10 w-full min-w-0 rounded-am-md border border-am-border bg-am-surface-muted pr-3 pl-9 font-am-mono text-xs text-am-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
            />
          </div>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className={cn(
              'inline-flex min-h-10 min-w-28 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-am-md border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
              copied
                ? 'border-am-success/40 bg-am-success-surface text-am-success'
                : 'border-am-border bg-am-primary text-am-primary-fg hover:bg-am-primary-hover',
            )}
          >
            {copied ? (
              <CheckIcon aria-hidden="true" className="size-4 shrink-0" />
            ) : (
              <CopyIcon aria-hidden="true" className="size-4 shrink-0" />
            )}
            <span>{copied ? copiedLabel : copyLabel}</span>
          </button>
        </div>
      </div>

      {resolvedChannels.length > 0 || canUseNativeShare ? (
        <ul
          aria-label="Share channels"
          className="m-0 flex list-none flex-wrap items-center gap-2 p-0"
        >
          {resolvedChannels.map((channel) => {
            const isExternal =
              channel.external ?? (channel.href ? /^https?:\/\//i.test(channel.href) : false)
            const sharedClasses = cn(
              'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-am-md border border-am-border bg-am-surface px-3.5 py-2 text-sm font-medium text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
              channel.disabled && 'pointer-events-none opacity-50',
            )

            return (
              <li key={channel.id}>
                {channel.href && !channel.disabled ? (
                  <a
                    href={channel.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noreferrer noopener' : undefined}
                    onClick={() => {
                      channel.onClick?.()
                      onChannelClick?.(channel)
                    }}
                    className={sharedClasses}
                  >
                    {channel.icon}
                    <span>{channel.label}</span>
                    {isExternal ? (
                      <ExternalLinkIcon
                        aria-hidden="true"
                        className="size-3.5 shrink-0 text-am-muted"
                      />
                    ) : null}
                  </a>
                ) : channel.href ? (
                  <span aria-disabled="true" className={sharedClasses}>
                    {channel.icon}
                    <span>{channel.label}</span>
                    {isExternal ? (
                      <ExternalLinkIcon
                        aria-hidden="true"
                        className="size-3.5 shrink-0 text-am-muted"
                      />
                    ) : null}
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={channel.disabled}
                    onClick={() => {
                      channel.onClick?.()
                      onChannelClick?.(channel)
                    }}
                    className={sharedClasses}
                  >
                    {channel.icon}
                    <span>{channel.label}</span>
                  </button>
                )}
              </li>
            )
          })}

          {canUseNativeShare ? (
            <li>
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-am-md border border-am-border bg-am-secondary px-3.5 py-2 text-sm font-medium text-am-secondary-fg transition-colors hover:bg-am-secondary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
              >
                <ShareIcon aria-hidden="true" className="size-4 shrink-0" />
                <span>{nativeShareLabel}</span>
              </button>
            </li>
          ) : null}
        </ul>
      ) : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {copied ? statusMessage : statusMessage === 'Share dialog opened.' ? statusMessage : ''}
      </VisuallyHidden>
    </section>
  )
}
