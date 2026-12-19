import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentType, ReactNode, SVGProps } from 'react'
import { cn } from '../../lib/cn'

export const iconVariants = cva('inline-block shrink-0 align-middle', {
  variants: {
    size: {
      xs: 'size-3.5',
      sm: 'size-4',
      md: 'size-5',
      lg: 'size-6',
      xl: 'size-8',
    },
    tone: {
      inherit: 'text-current',
      default: 'text-am-foreground',
      muted: 'text-am-muted',
      primary: 'text-am-primary',
      success: 'text-am-success',
      warning: 'text-am-warning',
      danger: 'text-am-danger',
    },
  },
  defaultVariants: {
    size: 'md',
    tone: 'inherit',
  },
})

export type IconComponentProps = SVGProps<SVGSVGElement> & {
  size?: number | string
  strokeWidth?: number | string
}

export type IconComponent = ComponentType<IconComponentProps>

export interface IconProps
  extends Omit<SVGProps<SVGSVGElement>, 'children'>, VariantProps<typeof iconVariants> {
  /** Icon component from Ametista (`PixIcon`, etc.) or `lucide-react`. */
  icon: IconComponent
  /** Accessible label for standalone semantic icons. Omit for decorative icons. */
  label?: string
  strokeWidth?: number | string
}

/**
 * Hybrid icon wrapper that standardizes sizing, theme tones, and WCAG 2.2 AA
 * semantics across both custom Ametista icons and external `lucide-react` icons.
 */
export function Icon({
  icon: IconAsset,
  size = 'md',
  tone = 'inherit',
  label,
  strokeWidth = 1.75,
  className,
  ...props
}: IconProps) {
  const isSemantic = Boolean(label)

  return (
    <IconAsset
      strokeWidth={strokeWidth}
      className={cn(iconVariants({ size, tone }), className)}
      aria-hidden={isSemantic ? undefined : true}
      role={isSemantic ? 'img' : undefined}
      aria-label={label}
      focusable={false}
      {...props}
    />
  )
}

export interface CreateAmetistaIconOptions {
  viewBox?: string
  defaultFilled?: boolean
}

/**
 * Factory for lightweight, tree-shakeable Ametista SVG icons on a 24x24 grid.
 */
export function createAmetistaIcon(
  displayName: string,
  renderPaths: () => ReactNode,
  options: CreateAmetistaIconOptions = {},
): IconComponent {
  const { viewBox = '0 0 24 24', defaultFilled = false } = options

  function AmetistaSvgIcon({
    className,
    strokeWidth = 1.75,
    ...props
  }: IconComponentProps) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={viewBox}
        fill={defaultFilled ? 'currentColor' : 'none'}
        stroke={defaultFilled ? 'none' : 'currentColor'}
        strokeWidth={defaultFilled ? undefined : strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable={false}
        className={cn('size-5 shrink-0', className)}
        {...props}
      >
        {renderPaths()}
      </svg>
    )
  }

  AmetistaSvgIcon.displayName = displayName
  return AmetistaSvgIcon
}
