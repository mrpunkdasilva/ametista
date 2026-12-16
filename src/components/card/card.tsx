import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes, ImgHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

export const cardVariants = cva('group overflow-hidden text-am-foreground', {
  variants: {
    variant: {
      elevated: 'border border-am-border bg-am-surface shadow-am-sm',
      outlined: 'border border-am-border bg-am-surface',
      filled: 'border border-transparent bg-am-surface-muted',
      interactive:
        'relative border border-am-border bg-am-surface shadow-am-sm transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-am-primary hover:shadow-am-md focus-within:border-am-primary',
    },
    shape: {
      square: 'rounded-none',
      sm: 'rounded-am-sm',
      md: 'rounded-am-md',
      lg: 'rounded-am-lg',
    },
    orientation: {
      vertical: 'flex flex-col',
      horizontal: 'flex flex-col sm:flex-row',
    },
  },
  defaultVariants: {
    variant: 'elevated',
    shape: 'lg',
    orientation: 'vertical',
  },
})

export interface CardProps extends HTMLAttributes<HTMLElement>, VariantProps<typeof cardVariants> {
  /** Semantic container element for the card. */
  as?: 'article' | 'section' | 'div'
}

function CardRoot({
  as: Component = 'article',
  variant,
  shape,
  orientation,
  className,
  ...props
}: CardProps) {
  return (
    <Component
      className={cn(cardVariants({ variant, shape, orientation }), className)}
      {...props}
    />
  )
}

export interface CardMediaFrameProps extends HTMLAttributes<HTMLDivElement> {
  /** Optional top-left or top-right overlay (e.g. status badge or quick action). */
  topLeft?: ReactNode
  topRight?: ReactNode
}

function CardMediaFrame({ topLeft, topRight, className, children, ...props }: CardMediaFrameProps) {
  return (
    <div
      className={cn('relative shrink-0 overflow-hidden bg-am-surface-muted', className)}
      {...props}
    >
      {children}
      {topLeft ? <div className="absolute top-3 left-3 z-10">{topLeft}</div> : null}
      {topRight ? <div className="absolute top-3 right-3 z-10">{topRight}</div> : null}
    </div>
  )
}

export interface CardMediaProps extends ImgHTMLAttributes<HTMLImageElement> {
  alt: string
  aspectRatio?: '16/9' | '4/3' | '1/1' | 'auto'
}

const aspectClasses = {
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '1/1': 'aspect-square',
  auto: '',
} as const

function CardMedia({
  alt,
  aspectRatio = '16/9',
  loading = 'lazy',
  decoding = 'async',
  className,
  ...props
}: CardMediaProps) {
  return (
    <img
      alt={alt}
      loading={loading}
      decoding={decoding}
      className={cn(
        'w-full shrink-0 object-cover transition-transform duration-300 group-hover:scale-[1.03]',
        aspectClasses[aspectRatio],
        className,
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1.5 p-4 sm:p-5', className)} {...props} />
}

function CardEyebrow({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn('text-xs font-semibold tracking-wide text-am-muted uppercase', className)}
      {...props}
    />
  )
}

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: 'h2' | 'h3' | 'h4'
}

function CardTitle({ as: Heading = 'h3', className, children, ...props }: CardTitleProps) {
  return (
    <Heading className={cn('text-lg leading-snug font-semibold', className)} {...props}>
      {children}
    </Heading>
  )
}

function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm text-am-muted', className)} {...props} />
}

function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex-1 px-4 pb-4 sm:px-5 sm:pb-5', className)} {...props} />
}

function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <footer
      className={cn(
        'flex flex-col gap-2 border-t border-am-border p-4 sm:flex-row sm:items-center sm:p-5',
        className,
      )}
      {...props}
    />
  )
}

export const Card = Object.assign(CardRoot, {
  MediaFrame: CardMediaFrame,
  Media: CardMedia,
  Header: CardHeader,
  Eyebrow: CardEyebrow,
  Title: CardTitle,
  Description: CardDescription,
  Content: CardContent,
  Footer: CardFooter,
})

export {
  CardContent,
  CardDescription,
  CardEyebrow,
  CardFooter,
  CardHeader,
  CardMedia,
  CardMediaFrame,
  CardTitle,
}
