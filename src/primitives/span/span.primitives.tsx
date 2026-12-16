import { forwardRef, type HTMLAttributes } from 'react'
import { surfaceClassName, type SurfaceStyleProps } from '../surface'

export interface SpanProps extends HTMLAttributes<HTMLSpanElement>, SurfaceStyleProps {}

/** Semantic `<span>` primitive for inline phrasing content. */
export const Span = forwardRef<HTMLSpanElement, SpanProps>(function Span(
  { padding, paddingX, paddingY, background, radius, border, className, children, ...props },
  ref,
) {
  return (
    <span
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
    </span>
  )
})
