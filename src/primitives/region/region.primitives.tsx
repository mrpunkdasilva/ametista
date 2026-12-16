import { forwardRef, type HTMLAttributes } from 'react'
import { resolveSurfaceProps, type SurfaceStyleProps } from '../surface'

export interface RegionProps extends HTMLAttributes<HTMLElement>, SurfaceStyleProps {}

/** Semantic `<section>` landmark primitive for grouping thematic content. */
export const Region = forwardRef<HTMLElement, RegionProps>(function Region(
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
    <section ref={ref} className={surface.className} style={surface.style} {...props}>
      {surface.overlayClassName ? (
        <span aria-hidden="true" data-am-overlay="" className={surface.overlayClassName} />
      ) : null}
      {children}
    </section>
  )
})
