import { forwardRef, type HTMLAttributes } from 'react'
import { resolveSurfaceProps, type SurfaceStyleProps } from '../surface'

export interface BoxProps extends HTMLAttributes<HTMLDivElement>, SurfaceStyleProps {}

/** Generic layout container primitive rendering a `<div>`. */
export const Box = forwardRef<HTMLDivElement, BoxProps>(function Box(
  {
    padding,
    paddingX,
    paddingY,
    background,
    backgroundImage,
    backgroundOverlay,
    backgroundPosition,
    backgroundSize,
    radius,
    border,
    className,
    style,
    children,
    ...props
  },
  ref,
) {
  const surface = resolveSurfaceProps({
    padding,
    paddingX,
    paddingY,
    background,
    backgroundImage,
    backgroundOverlay,
    backgroundPosition,
    backgroundSize,
    radius,
    border,
    className,
    style,
  })

  return (
    <div ref={ref} className={surface.className} style={surface.style} {...props}>
      {surface.overlayClassName ? (
        <span aria-hidden="true" data-am-overlay="" className={surface.overlayClassName} />
      ) : null}
      {children}
    </div>
  )
})
