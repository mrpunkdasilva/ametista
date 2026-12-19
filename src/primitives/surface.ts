import type { CSSProperties } from 'react'
import { cn } from '../lib/cn'
import { spacing, type ResponsiveValue } from '../lib/responsive'

export const surfaceBackgrounds = {
  none: '',
  surface: 'bg-am-surface',
  muted: 'bg-am-surface-muted',
  primary: 'bg-am-primary text-am-primary-fg',
} as const

export const surfaceRadii = {
  none: '',
  sm: 'rounded-am-sm',
  md: 'rounded-am-md',
  lg: 'rounded-am-lg',
  full: 'rounded-am-full',
} as const

export const surfaceOverlays = {
  none: '',
  subtle: 'bg-black/30',
  medium: 'bg-black/55',
  strong: 'bg-black/75',
  gradient: 'bg-gradient-to-r from-black/80 via-black/50 to-black/20',
  'gradient-bottom': 'bg-gradient-to-t from-black/85 via-black/45 to-black/15',
} as const

export const surfaceBackgroundPositions = {
  center: 'center',
  top: 'top',
  bottom: 'bottom',
  left: 'left',
  right: 'right',
} as const

export const surfaceBackgroundSizes = {
  cover: 'cover',
  contain: 'contain',
} as const

export type SurfaceOverlay = keyof typeof surfaceOverlays
export type SurfaceBackgroundPosition = keyof typeof surfaceBackgroundPositions
export type SurfaceBackgroundSize = keyof typeof surfaceBackgroundSizes

export interface SurfaceStyleProps {
  padding?: ResponsiveValue<number>
  paddingX?: ResponsiveValue<number>
  paddingY?: ResponsiveValue<number>
  background?: keyof typeof surfaceBackgrounds
  backgroundImage?: string
  backgroundOverlay?: SurfaceOverlay
  backgroundPosition?: SurfaceBackgroundPosition
  backgroundSize?: SurfaceBackgroundSize
  radius?: keyof typeof surfaceRadii
  border?: boolean
}

export function surfaceClassName({
  padding,
  paddingX,
  paddingY,
  background = 'none',
  backgroundImage,
  backgroundOverlay = 'none',
  radius = 'none',
  border = false,
  className,
}: SurfaceStyleProps & { className?: string }) {
  const hasOverlay = backgroundOverlay !== 'none'
  return cn(
    padding && spacing(padding, 'p'),
    paddingX && spacing(paddingX, 'px'),
    paddingY && spacing(paddingY, 'py'),
    surfaceBackgrounds[background],
    surfaceRadii[radius],
    border && 'border border-am-border',
    (backgroundImage || hasOverlay) && 'relative overflow-hidden',
    hasOverlay && '[&>*:not([data-am-overlay])]:relative [&>*:not([data-am-overlay])]:z-10',
    className,
  )
}

export function resolveSurfaceProps({
  padding,
  paddingX,
  paddingY,
  background,
  backgroundImage,
  backgroundOverlay = 'none',
  backgroundPosition = 'center',
  backgroundSize = 'cover',
  radius,
  border,
  className,
  style,
}: SurfaceStyleProps & { className?: string; style?: CSSProperties }): {
  className: string
  style: CSSProperties | undefined
  overlayClassName: string | null
} {
  const resolvedStyle: CSSProperties | undefined = backgroundImage
    ? {
        backgroundImage: `url(${backgroundImage})`,
        backgroundPosition: surfaceBackgroundPositions[backgroundPosition],
        backgroundSize: surfaceBackgroundSizes[backgroundSize],
        backgroundRepeat: 'no-repeat',
        ...style,
      }
    : style

  const overlayClass = surfaceOverlays[backgroundOverlay]

  return {
    className: surfaceClassName({
      padding,
      paddingX,
      paddingY,
      background,
      backgroundImage,
      backgroundOverlay,
      radius,
      border,
      className,
    }),
    style: resolvedStyle,
    overlayClassName: overlayClass
      ? cn('pointer-events-none absolute inset-0', overlayClass)
      : null,
  }
}
