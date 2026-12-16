import { forwardRef, type HTMLAttributes } from 'react'
import { surfaceClassName, type SurfaceStyleProps } from '../surface'

export interface DescriptionDetailsProps extends HTMLAttributes<HTMLElement>, SurfaceStyleProps {}

/** Semantic `<dd>` primitive for description list values. */
export const DescriptionDetails = forwardRef<HTMLElement, DescriptionDetailsProps>(
  function DescriptionDetails(
    { padding, paddingX, paddingY, background, radius, border, className, children, ...props },
    ref,
  ) {
    return (
      <dd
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
      </dd>
    )
  },
)
