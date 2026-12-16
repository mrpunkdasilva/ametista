import { forwardRef, type HTMLAttributes } from 'react'
import { surfaceClassName, type SurfaceStyleProps } from '../surface'

export interface MainProps extends HTMLAttributes<HTMLElement>, SurfaceStyleProps {}

/** Semantic `<main>` landmark primitive for primary page content. */
export const Main = forwardRef<HTMLElement, MainProps>(function Main(
  { padding, paddingX, paddingY, background, radius, border, className, children, ...props },
  ref,
) {
  return (
    <main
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
    </main>
  )
})
