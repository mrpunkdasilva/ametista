import { forwardRef, type HTMLAttributes } from 'react'
import { surfaceClassName, type SurfaceStyleProps } from '../surface'

export interface ListProps extends HTMLAttributes<HTMLUListElement>, SurfaceStyleProps {}

/** Semantic `<ul>` primitive for unordered lists. */
export const List = forwardRef<HTMLUListElement, ListProps>(function List(
  { padding, paddingX, paddingY, background, radius, border, className, children, ...props },
  ref,
) {
  return (
    <ul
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
    </ul>
  )
})
