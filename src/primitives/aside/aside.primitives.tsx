import { forwardRef, type HTMLAttributes } from 'react'
import { surfaceClassName, type SurfaceStyleProps } from '../surface'

export interface AsideProps extends HTMLAttributes<HTMLElement>, SurfaceStyleProps {}

/** Semantic `<aside>` landmark primitive for complementary content. */
export const Aside = forwardRef<HTMLElement, AsideProps>(function Aside(
  { padding, paddingX, paddingY, background, radius, border, className, children, ...props },
  ref,
) {
  return (
    <aside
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
    </aside>
  )
})
