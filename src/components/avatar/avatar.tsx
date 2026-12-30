import { useState } from 'react'
import { cn } from '../../lib/cn'

export interface AvatarProps {
  src?: string
  alt: string
  initials?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizes = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-base',
} as const

const sizePx = {
  sm: 32,
  md: 40,
  lg: 56,
} as const

export function Avatar({ src, alt, initials, size = 'md', className }: AvatarProps) {
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(src) && !failed
  const dimension = sizePx[size]
  const safeAlt = alt ?? ''
  const fallbackText = (initials ?? safeAlt.trim().slice(0, 2)).toUpperCase()

  return (
    <span
      role={showImage ? undefined : 'img'}
      aria-label={showImage ? undefined : safeAlt || undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-am-full bg-am-secondary text-am-secondary-fg font-semibold',
        sizes[size],
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={safeAlt}
          width={dimension}
          height={dimension}
          decoding="async"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{fallbackText}</span>
      )}
    </span>
  )
}
