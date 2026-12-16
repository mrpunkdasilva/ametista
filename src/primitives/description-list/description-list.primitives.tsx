import { forwardRef, type HTMLAttributes } from 'react'
import { surfaceClassName, type SurfaceStyleProps } from '../surface'

export interface DescriptionListProps extends HTMLAttributes<HTMLDListElement>, SurfaceStyleProps {}

/** Semantic `<dl>` primitive for term-description lists. */
export const DescriptionList = forwardRef<HTMLDListElement, DescriptionListProps>(
  function DescriptionList(
    { padding, paddingX, paddingY, background, radius, border, className, children, ...props },
    ref,
  ) {
    return (
      <dl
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
      </dl>
    )
  },
)
