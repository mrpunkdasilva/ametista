import { forwardRef, type HTMLAttributes } from 'react'
import { surfaceClassName, type SurfaceStyleProps } from '../surface'

export interface LandmarkHeaderProps extends HTMLAttributes<HTMLElement>, SurfaceStyleProps {}

/** Semantic `<header>` landmark primitive for introductory or bar content. */
export const LandmarkHeader = forwardRef<HTMLElement, LandmarkHeaderProps>(
  function LandmarkHeader(
    { padding, paddingX, paddingY, background, radius, border, className, children, ...props },
    ref,
  ) {
    return (
      <header
        ref={ref}
        className={surfaceClassName({
          padding,
          paddingX,
          paddingY,
          background,
          radius,
          border,
          className,
        })}
        {...props}
      >
        {children}
      </header>
    )
  },
)
