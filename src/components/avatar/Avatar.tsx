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

export function Avatar({ src, alt, initials, size = 'md', className }: AvatarProps) {
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(src) && !failed

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-am-full bg-am-secondary text-am-secondary-fg font-semibold',
        sizes[size],
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initials ?? alt.slice(0, 2).toUpperCase()}</span>
      )}
    </span>
  )
}
