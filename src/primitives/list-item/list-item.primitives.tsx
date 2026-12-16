import { forwardRef, type HTMLAttributes } from 'react'
import { surfaceClassName, type SurfaceStyleProps } from '../surface'

export interface ListItemProps extends HTMLAttributes<HTMLLIElement>, SurfaceStyleProps {}

/** Semantic `<li>` primitive for list items. */
export const ListItem = forwardRef<HTMLLIElement, ListItemProps>(function ListItem(
  { padding, paddingX, paddingY, background, radius, border, className, children, ...props },
  ref,
) {
  return (
    <li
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
    </li>
  )
})
