import { forwardRef, type HTMLAttributes } from 'react'
import { surfaceClassName, type SurfaceStyleProps } from '../surface'

export interface LandmarkFooterProps extends HTMLAttributes<HTMLElement>, SurfaceStyleProps {}

/** Semantic `<footer>` landmark primitive for closing or metadata content. */
export const LandmarkFooter = forwardRef<HTMLElement, LandmarkFooterProps>(
  function LandmarkFooter(
    { padding, paddingX, paddingY, background, radius, border, className, children, ...props },
    ref,
  ) {
    return (
      <footer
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
      </footer>
    )
  },
)
