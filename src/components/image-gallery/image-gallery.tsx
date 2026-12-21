import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { useCallback, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, ImageIcon, MaximizeIcon } from '../icon'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { IconButton } from '../icon-button/icon-button'

export interface ImageGalleryItem {
  /** Unique identifier for the image item. */
  id: string
  /** Full-resolution image source URL. */
  src: string
  /** Accessible alternative text describing the image. */
  alt: string
  /** Optional lower-resolution thumbnail URL for the grid. */
  thumbnailSrc?: string
  /** Optional caption rendered below the tile and inside the lightbox. */
  caption?: string
  /** Intrinsic image width in pixels for aspect-ratio reservation. */
  width?: number
  /** Intrinsic image height in pixels for aspect-ratio reservation. */
  height?: number
}

export interface ImageGalleryProps {
  /** Collection of images to display in the responsive grid and lightbox. */
  images: readonly ImageGalleryItem[]
  /** Number of columns at large viewports. */
  columns?: 1 | 2 | 3 | 4
  /** Fixed aspect ratio applied to every thumbnail frame to guarantee zero CLS. */
  aspectRatio?: '16/9' | '4/3' | '3/2' | '1/1'
  /** Grid spacing token. */
  gap?: 'sm' | 'md' | 'lg'
  /** Displays each item's `caption` below the thumbnail frame. */
  showCaptions?: boolean
  /** Marks the first image as high-priority (`fetchPriority="high"`, eager loading). */
  priorityFirst?: boolean
  /** Accessible label for the gallery region. */
  ariaLabel?: string
  /** Initial image index when opening the lightbox directly via `defaultOpen`. */
  defaultIndex?: number
  /** Whether the lightbox starts open (primarily for stories/testing). */
  defaultOpen?: boolean
  /** Callback fired when the active image changes. */
  onSelect?: (index: number, image: ImageGalleryItem) => void
  /** Callback fired when the lightbox opens or closes. */
  onOpenChange?: (open: boolean) => void
  className?: string
}

const columnClasses = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
} as const

const gapClasses = {
  sm: 'gap-2.5',
  md: 'gap-4',
  lg: 'gap-6',
} as const

const aspectClasses = {
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '3/2': 'aspect-[3/2]',
  '1/1': 'aspect-square',
} as const

const defaultDimensions = {
  '16/9': { width: 1280, height: 720 },
  '4/3': { width: 1200, height: 900 },
  '3/2': { width: 1200, height: 800 },
  '1/1': { width: 1000, height: 1000 },
} as const

/**
 * CLS-safe responsive image gallery with intrinsic aspect-ratio reservation,
 * lazy off-LCP decoding, error fallback, and a WCAG 2.2 AA keyboard-accessible lightbox.
 */
export function ImageGallery({
  images,
  columns = 3,
  aspectRatio = '4/3',
  gap = 'md',
  showCaptions = false,
  priorityFirst = false,
  ariaLabel = 'Image gallery',
  defaultIndex = 0,
  defaultOpen = false,
  onSelect,
  onOpenChange,
  className,
}: ImageGalleryProps) {
  const safeDefault = images.length > 0 ? Math.max(0, Math.min(defaultIndex, images.length - 1)) : 0

  const [isOpen, setIsOpen] = useState(defaultOpen && images.length > 0)
  const [activeIndex, setActiveIndex] = useState(safeDefault)
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({})

  const lastTriggerRef = useRef<HTMLButtonElement | null>(null)
  const popupRef = useRef<HTMLDivElement | null>(null)

  const selectIndex = useCallback(
    (nextIndex: number) => {
      if (images.length === 0) return
      const clamped = Math.max(0, Math.min(nextIndex, images.length - 1))
      setActiveIndex(clamped)
      const selected = images[clamped]
      if (selected) {
        onSelect?.(clamped, selected)
      }
    },
    [images, onSelect],
  )

  const openAt = (index: number, event: MouseEvent<HTMLButtonElement>) => {
    lastTriggerRef.current = event.currentTarget
    selectIndex(index)
    setIsOpen(true)
    onOpenChange?.(true)
  }

  const handleOpenChange = (nextOpen: boolean) => {
    setIsOpen(nextOpen)
    onOpenChange?.(nextOpen)
    if (!nextOpen) {
      queueMicrotask(() => {
        lastTriggerRef.current?.focus()
      })
    }
  }

  const handleLightboxKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (images.length <= 1) return

    if (event.key === 'ArrowRight') {
      event.preventDefault()
      selectIndex(activeIndex + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      selectIndex(activeIndex - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      selectIndex(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      selectIndex(images.length - 1)
    }
  }

  const markFailed = (id: string) => {
    setFailedIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }))
  }

  if (images.length === 0) {
    return null
  }

  const currentIndex = Math.max(0, Math.min(activeIndex, images.length - 1))
  const activeImage = images[currentIndex]
  const fallbackDims = defaultDimensions[aspectRatio]

  return (
    <section aria-label={ariaLabel} className={cn('w-full', className)}>
      <ul className={cn('m-0 grid list-none p-0', columnClasses[columns], gapClasses[gap])}>
        {images.map((item, index) => {
          const isFailed = Boolean(failedIds[item.id])
          const isPriority = priorityFirst && index === 0
          const width = item.width ?? fallbackDims.width
          const height = item.height ?? fallbackDims.height

          return (
            <li key={item.id} className="min-w-0">
              <figure className="m-0 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={(event) => openAt(index, event)}
                  aria-label={`Open image ${index + 1} of ${images.length}: ${item.alt}`}
                  className={cn(
                    'group relative block w-full cursor-pointer overflow-hidden rounded-am-lg border border-am-border bg-am-surface-muted p-0 text-left transition-colors hover:border-am-primary',
                    aspectClasses[aspectRatio],
                  )}
                >
                  {isFailed ? (
                    <span className="flex size-full flex-col items-center justify-center gap-1.5 p-3 text-xs text-am-muted">
                      <ImageIcon aria-hidden="true" className="size-6 opacity-70" />
                      <span className="line-clamp-2 text-center">{item.alt}</span>
                    </span>
                  ) : (
                    <img
                      src={item.thumbnailSrc ?? item.src}
                      alt={item.alt}
                      width={width}
                      height={height}
                      loading={isPriority ? 'eager' : 'lazy'}
                      decoding="async"
                      fetchPriority={isPriority ? 'high' : undefined}
                      onError={() => markFailed(item.id)}
                      className="size-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                    />
                  )}

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex size-8 items-center justify-center rounded-am-md border border-am-border bg-am-surface/90 text-am-foreground opacity-0 shadow-am-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    <MaximizeIcon className="size-4" />
                  </span>
                </button>

                {showCaptions && item.caption ? (
                  <figcaption className="text-xs text-am-muted">{item.caption}</figcaption>
                ) : null}
              </figure>
            </li>
          )
        })}
      </ul>

      <DialogPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-am-backdrop transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
          <DialogPrimitive.Popup
            ref={popupRef}
            onKeyDown={handleLightboxKeyDown}
            className={cn(
              'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100vh-2rem)] w-[min(56rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 rounded-am-lg border border-am-border bg-am-surface p-4 text-am-foreground shadow-am-md transition-[opacity,transform] sm:p-5',
              'data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded-am-full bg-am-surface-muted px-2.5 py-0.5 text-xs font-semibold text-am-foreground">
                    {currentIndex + 1} / {images.length}
                  </span>
                  <DialogPrimitive.Title className="truncate text-base font-semibold text-am-foreground">
                    {activeImage.alt}
                  </DialogPrimitive.Title>
                </div>
                {activeImage.caption ? (
                  <DialogPrimitive.Description className="mt-1 text-xs text-am-muted">
                    {activeImage.caption}
                  </DialogPrimitive.Description>
                ) : (
                  <DialogPrimitive.Description className="sr-only">
                    Use Left and Right arrow keys to browse images, or Escape to close.
                  </DialogPrimitive.Description>
                )}
              </div>

              <DialogPrimitive.Close
                aria-label="Close lightbox"
                className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface text-am-foreground transition-colors hover:bg-am-surface-muted"
              >
                <CloseIcon aria-hidden="true" className="size-4" />
              </DialogPrimitive.Close>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-am-md border border-am-border bg-am-surface-muted">
              {failedIds[activeImage.id] ? (
                <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 p-6 text-sm text-am-muted">
                  <ImageIcon aria-hidden="true" className="size-8 opacity-70" />
                  <span>{activeImage.alt}</span>
                </div>
              ) : (
                <img
                  src={activeImage.src}
                  alt={activeImage.alt}
                  width={activeImage.width ?? fallbackDims.width}
                  height={activeImage.height ?? fallbackDims.height}
                  decoding="async"
                  onError={() => markFailed(activeImage.id)}
                  className="max-h-[65vh] w-full object-contain"
                />
              )}

              {images.length > 1 ? (
                <>
                  <IconButton
                    label="Previous image"
                    variant="secondary"
                    size="md"
                    disabled={currentIndex === 0}
                    onClick={() => selectIndex(currentIndex - 1)}
                    className="absolute top-1/2 left-3 -translate-y-1/2 shadow-am-sm"
                    icon={<ChevronLeftIcon aria-hidden="true" className="size-4" />}
                  />
                  <IconButton
                    label="Next image"
                    variant="secondary"
                    size="md"
                    disabled={currentIndex === images.length - 1}
                    onClick={() => selectIndex(currentIndex + 1)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 shadow-am-sm"
                    icon={<ChevronRightIcon aria-hidden="true" className="size-4" />}
                  />
                </>
              ) : null}
            </div>

            {images.length > 1 ? (
              <div
                role="group"
                aria-label="Gallery thumbnails"
                className="flex gap-2 overflow-x-auto pb-1"
              >
                {images.map((item, index) => {
                  const isActive = index === currentIndex
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`View image ${index + 1}: ${item.alt}`}
                      aria-current={isActive ? 'true' : undefined}
                      onClick={() => selectIndex(index)}
                      className={cn(
                        'relative h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-am-sm border-2 bg-am-surface-muted p-0 transition-opacity',
                        isActive
                          ? 'border-am-primary opacity-100'
                          : 'border-transparent opacity-65 hover:opacity-100',
                      )}
                    >
                      <img
                        src={item.thumbnailSrc ?? item.src}
                        alt=""
                        width={80}
                        height={56}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                      />
                    </button>
                  )
                })}
              </div>
            ) : null}

            <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
              {isOpen ? `Image ${currentIndex + 1} of ${images.length}: ${activeImage.alt}` : ''}
            </VisuallyHidden>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </section>
  )
}
