import { forwardRef, type HTMLAttributes } from 'react'
import { surfaceClassName, type SurfaceStyleProps } from '../surface'

export interface DescriptionTermProps extends HTMLAttributes<HTMLElement>, SurfaceStyleProps {}

/** Semantic `<dt>` primitive for description list terms. */
export const DescriptionTerm = forwardRef<HTMLElement, DescriptionTermProps>(
  function DescriptionTerm(
    { padding, paddingX, paddingY, background, radius, border, className, children, ...props },
    ref,
  ) {
    return (
      <dt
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
      </dt>
    )
  },
)
