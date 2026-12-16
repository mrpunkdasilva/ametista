import { forwardRef, type HTMLAttributes } from 'react'
import { surfaceClassName, type SurfaceStyleProps } from '../surface'

export interface ArticleProps extends HTMLAttributes<HTMLElement>, SurfaceStyleProps {}

/** Semantic `<article>` primitive for self-contained compositions. */
export const Article = forwardRef<HTMLElement, ArticleProps>(function Article(
  { padding, paddingX, paddingY, background, radius, border, className, children, ...props },
  ref,
) {
  return (
    <article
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
    </article>
  )
})
