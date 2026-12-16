import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface ButtonLayoutProps {
  primary: ReactNode
  secondary?: ReactNode
  link?: ReactNode
  className?: string
}

export function ButtonLayout({ primary, secondary, link, className }: ButtonLayoutProps) {
  return (
    <div
      className={cn(
        'flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center',
        '[&>*]:w-full sm:[&>*]:w-auto',
        className,
      )}
    >
      {secondary ? <div className="order-2 sm:order-1">{secondary}</div> : null}
      <div className="order-1 sm:order-2">{primary}</div>
      {link ? <div className="order-3">{link}</div> : null}
    </div>
  )
}
