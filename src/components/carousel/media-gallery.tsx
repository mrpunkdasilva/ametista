import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  DownloadIcon,
  MaximizeIcon,
  RotateCcwIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from '../icon'
import { type KeyboardEvent, type PointerEvent, useState } from 'react'
import { cn } from '../../lib/cn'
import { Box, Inline, Region, Span } from '../../primitives'
import { IconButton } from '../icon-button/icon-button'

export interface MediaGalleryImage {
  id: string
  src: string
  alt: string
  caption?: string
}

export interface MediaGalleryProps {
  /** Images to display in the main preview and thumbnail strip. */
  images: readonly MediaGalleryImage[]
  /** Initial selected image index. */
  defaultIndex?: number
  /** Accessible label for the gallery region. */
  ariaLabel?: string
  /** Enables interactive zoom controls and pointer pan. */
  enableZoom?: boolean
  /** Enables fullscreen lightbox dialog. */
  enableLightbox?: boolean
  /** Enables image download action in the toolbar. */
  allowDownload?: boolean
  /** Aspect ratio of the main preview frame. */
  aspectRatio?: '16/9' | '4/3' | '1/1'
  /** Callback fired when the active image changes. */
  onSelect?: (index: number, image: MediaGalleryImage) => void
  /** Optional class name for the outer container. */
  className?: string
}

const aspectClasses = {
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '1/1': 'aspect-square',
} as const

/**
 * Product and media gallery with zoom, pointer pan, fullscreen lightbox, caption,
 * keyboard navigation, and clickable thumbnail buttons.
 */
export function MediaGallery({
  images,
  defaultIndex = 0,
  ariaLabel = 'Galeria de mídia',
  enableZoom = true,
  enableLightbox = true,
  allowDownload = false,
  aspectRatio = '16/9',
  onSelect,
  className,
}: MediaGalleryProps) {
  const safeDefault = images.length > 0 ? Math.max(0, Math.min(defaultIndex, images.length - 1)) : 0
  const [activeIndex, setActiveIndex] = useState(safeDefault)
  const [zoom, setZoom] = useState(1)
  const [origin, setOrigin] = useState({ x: 50, y: 50 })
  const [lightboxOpen, setLightboxOpen] = useState(false)

  if (images.length === 0) {
    return null
  }

  const currentIndex = Math.max(0, Math.min(activeIndex, images.length - 1))
  const activeImage = images[currentIndex]

  const selectIndex = (nextIndex: number) => {
    const clamped = Math.max(0, Math.min(nextIndex, images.length - 1))
    setActiveIndex(clamped)
    setZoom(1)
    setOrigin({ x: 50, y: 50 })
    const img = images[clamped]
    if (img) {
      onSelect?.(clamped, img)
    }
  }

  const handleZoomIn = () => setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))))
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, Number((z - 0.5).toFixed(1)))
      if (next === 1) setOrigin({ x: 50, y: 50 })
      return next
    })
  }
  const handleResetZoom = () => {
    setZoom(1)
    setOrigin({ x: 50, y: 50 })
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100))
    const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100))
    setOrigin({ x, y })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight' && images.length > 1) {
      event.preventDefault()
      selectIndex(currentIndex + 1)
    } else if (event.key === 'ArrowLeft' && images.length > 1) {
      event.preventDefault()
      selectIndex(currentIndex - 1)
    } else if ((event.key === '+' || event.key === '=') && enableZoom) {
      event.preventDefault()
      handleZoomIn()
    } else if (event.key === '-' && enableZoom) {
      event.preventDefault()
      handleZoomOut()
    } else if (event.key === '0' && enableZoom) {
      event.preventDefault()
      handleResetZoom()
    }
  }

  return (
    <Region aria-label={ariaLabel} className={cn('flex w-full flex-col gap-3', className)}>
      <Box
        onKeyDown={handleKeyDown}
        onPointerMove={handlePointerMove}
        className={cn(
          'relative overflow-hidden rounded-am-lg border border-am-border bg-am-surface-muted',
          zoom > 1 && 'cursor-zoom-out',
        )}
      >
        <img
          src={activeImage.src}
          alt={activeImage.alt}
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: `${origin.x}% ${origin.y}%`,
          }}
          className={cn(
            'w-full object-cover transition-transform duration-200 ease-out',
            aspectClasses[aspectRatio],
          )}
        />

        {/* Top-right gallery toolbar */}
        {enableZoom || enableLightbox || allowDownload ? (
          <Box className="absolute top-3 right-3 z-10 flex items-center gap-1.5 rounded-am-md border border-am-border bg-am-surface/90 p-1 shadow-am-sm backdrop-blur-sm">
            {enableZoom ? (
              <>
                <IconButton
                  label="Diminuir zoom"
                  variant="tertiary"
                  size="sm"
                  disabled={zoom <= 1}
                  onClick={handleZoomOut}
                  icon={<ZoomOutIcon aria-hidden="true" className="size-4" />}
                />
                <Span className="min-w-10 text-center text-xs font-semibold text-am-foreground">
                  {Math.round(zoom * 100)}%
                </Span>
                <IconButton
                  label="Aumentar zoom"
                  variant="tertiary"
                  size="sm"
                  disabled={zoom >= 3}
                  onClick={handleZoomIn}
                  icon={<ZoomInIcon aria-hidden="true" className="size-4" />}
                />
                {zoom > 1 ? (
                  <IconButton
                    label="Redefinir zoom"
                    variant="tertiary"
                    size="sm"
                    onClick={handleResetZoom}
                    icon={<RotateCcwIcon aria-hidden="true" className="size-4" />}
                  />
                ) : null}
              </>
            ) : null}

            {allowDownload ? (
              <a
                href={activeImage.src}
                download={activeImage.alt}
                aria-label={`Baixar imagem: ${activeImage.alt}`}
                className="inline-flex size-8 items-center justify-center rounded-am-sm text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
              >
                <DownloadIcon aria-hidden="true" className="size-4" />
              </a>
            ) : null}

            {enableLightbox ? (
              <IconButton
                label="Ampliar em tela cheia"
                variant="tertiary"
                size="sm"
                onClick={() => setLightboxOpen(true)}
                icon={<MaximizeIcon aria-hidden="true" className="size-4" />}
              />
            ) : null}
          </Box>
        ) : null}

        {images.length > 1 ? (
          <>
            <IconButton
              label="Imagem anterior"
              variant="secondary"
              size="md"
              disabled={currentIndex === 0}
              onClick={() => selectIndex(currentIndex - 1)}
              className="absolute top-1/2 left-3 z-10 -translate-y-1/2 shadow-am-sm"
              icon={<ChevronLeftIcon aria-hidden="true" className="size-4" />}
            />
            <IconButton
              label="Próxima imagem"
              variant="secondary"
              size="md"
              disabled={currentIndex === images.length - 1}
              onClick={() => selectIndex(currentIndex + 1)}
              className="absolute top-1/2 right-3 z-10 -translate-y-1/2 shadow-am-sm"
              icon={<ChevronRightIcon aria-hidden="true" className="size-4" />}
            />
            <Span className="absolute right-3 bottom-3 rounded-am-full bg-am-surface/90 px-2.5 py-0.5 text-xs font-medium text-am-foreground shadow-am-sm">
              {currentIndex + 1} / {images.length}
            </Span>
          </>
        ) : null}

        {activeImage.caption ? (
          <Box className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pt-6 pb-3 pr-20 text-xs text-white">
            {activeImage.caption}
          </Box>
        ) : null}
      </Box>

      {images.length > 1 ? (
        <Box
          role="group"
          aria-label="Miniaturas da galeria"
          className="flex gap-3 overflow-x-auto pb-1"
        >
          {images.map((image, index) => {
            const isSelected = index === currentIndex
            return (
              <button
                key={image.id}
                type="button"
                aria-label={`Ver imagem: ${image.alt}`}
                aria-pressed={isSelected}
                onClick={() => selectIndex(index)}
                className={cn(
                  'relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-am-md border-2 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                  isSelected
                    ? 'border-am-primary ring-2 ring-am-primary/25'
                    : 'border-am-border opacity-75 hover:opacity-100',
                )}
              >
                <img
                  src={image.src}
                  alt=""
                  aria-hidden="true"
                  className="size-full object-cover"
                />
              </button>
            )
          })}
        </Box>
      ) : null}

      {enableLightbox ? (
        <DialogPrimitive.Root open={lightboxOpen} onOpenChange={setLightboxOpen}>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-am-backdrop backdrop-blur-sm" />
            <DialogPrimitive.Popup className="fixed inset-4 z-50 mx-auto flex max-w-5xl flex-col justify-between rounded-am-lg border border-am-border bg-am-surface p-4 text-am-foreground shadow-am-md sm:inset-8 sm:p-6">
              <Inline space={4} align="center" wrap={false} className="justify-between">
                <DialogPrimitive.Title className="truncate text-base font-semibold">
                  {activeImage.caption ?? activeImage.alt}
                </DialogPrimitive.Title>
                <Inline space={2} align="center" wrap={false}>
                  {enableZoom ? (
                    <>
                      <IconButton
                        label="Diminuir zoom na tela cheia"
                        variant="tertiary"
                        size="sm"
                        disabled={zoom <= 1}
                        onClick={handleZoomOut}
                        icon={<ZoomOutIcon aria-hidden="true" className="size-4" />}
                      />
                      <Span className="min-w-10 text-center text-xs font-semibold text-am-foreground">
                        {Math.round(zoom * 100)}%
                      </Span>
                      <IconButton
                        label="Aumentar zoom na tela cheia"
                        variant="tertiary"
                        size="sm"
                        disabled={zoom >= 3}
                        onClick={handleZoomIn}
                        icon={<ZoomInIcon aria-hidden="true" className="size-4" />}
                      />
                    </>
                  ) : null}
                  <DialogPrimitive.Close
                    aria-label="Fechar visualização ampliada"
                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-am-sm text-am-muted hover:bg-am-surface-muted hover:text-am-foreground"
                  >
                    <CloseIcon aria-hidden="true" className="size-5" />
                  </DialogPrimitive.Close>
                </Inline>
              </Inline>

              <Box
                onPointerMove={handlePointerMove}
                className="relative my-4 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-am-md bg-am-surface-muted"
              >
                <img
                  src={activeImage.src}
                  alt={activeImage.alt}
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: `${origin.x}% ${origin.y}%`,
                  }}
                  className="max-h-full max-w-full object-contain transition-transform duration-200"
                />
              </Box>

              {images.length > 1 ? (
                <Inline space={4} align="center" wrap={false} className="justify-between">
                  <IconButton
                    label="Imagem anterior na tela cheia"
                    variant="secondary"
                    size="md"
                    disabled={currentIndex === 0}
                    onClick={() => selectIndex(currentIndex - 1)}
                    icon={<ChevronLeftIcon aria-hidden="true" className="size-4" />}
                  />
                  <Span className="text-xs font-medium text-am-muted">
                    {currentIndex + 1} de {images.length}
                  </Span>
                  <IconButton
                    label="Próxima imagem na tela cheia"
                    variant="secondary"
                    size="md"
                    disabled={currentIndex === images.length - 1}
                    onClick={() => selectIndex(currentIndex + 1)}
                    icon={<ChevronRightIcon aria-hidden="true" className="size-4" />}
                  />
                </Inline>
              ) : null}
            </DialogPrimitive.Popup>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      ) : null}
    </Region>
  )
}
