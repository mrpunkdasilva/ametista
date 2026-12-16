import { forwardRef, type HTMLAttributes } from 'react'
import { surfaceClassName, type SurfaceStyleProps } from '../surface'

export interface NavProps extends HTMLAttributes<HTMLElement>, SurfaceStyleProps {}

/** Semantic `<nav>` landmark primitive for navigation links and controls. */
export const Nav = forwardRef<HTMLElement, NavProps>(function Nav(
  { padding, paddingX, paddingY, background, radius, border, className, children, ...props },
  ref,
) {
  return (
    <nav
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
    </nav>
  )
})
