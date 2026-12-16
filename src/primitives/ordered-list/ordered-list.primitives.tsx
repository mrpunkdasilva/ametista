import { forwardRef, type HTMLAttributes } from 'react'
import { surfaceClassName, type SurfaceStyleProps } from '../surface'

export interface OrderedListProps extends HTMLAttributes<HTMLOListElement>, SurfaceStyleProps {}

/** Semantic `<ol>` primitive for ordered lists. */
export const OrderedList = forwardRef<HTMLOListElement, OrderedListProps>(function OrderedList(
  { padding, paddingX, paddingY, background, radius, border, className, children, ...props },
  ref,
) {
  return (
    <ol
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
    </ol>
  )
})
