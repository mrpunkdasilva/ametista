import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Box } from '../../primitives'

export interface SplitLayoutProps extends HTMLAttributes<HTMLDivElement> {
  primary: ReactNode
  secondary: ReactNode
  ratio?: '50-50' | '60-40' | '40-60' | '70-30' | '30-70'
  gap?: 'sm' | 'md' | 'lg'
  align?: 'start' | 'center' | 'stretch'
  reverseOnMobile?: boolean
}

const ratioPrimaryClasses = {
  '50-50': 'lg:col-span-6',
  '60-40': 'lg:col-span-7',
  '40-60': 'lg:col-span-5',
  '70-30': 'lg:col-span-8',
  '30-70': 'lg:col-span-4',
} as const

const ratioSecondaryClasses = {
  '50-50': 'lg:col-span-6',
  '60-40': 'lg:col-span-5',
  '40-60': 'lg:col-span-7',
  '70-30': 'lg:col-span-4',
  '30-70': 'lg:col-span-8',
} as const

const gapClasses = {
  sm: 'gap-4 lg:gap-6',
  md: 'gap-6 lg:gap-10',
  lg: 'gap-8 lg:gap-14',
} as const

const alignClasses = {
  start: 'items-start',
  center: 'items-center',
  stretch: 'items-stretch',
} as const

/**
 * Responsive two-column layout with configurable proportions and alignment.
 */
export function SplitLayout({
  primary,
  secondary,
  ratio = '50-50',
  gap = 'md',
  align = 'center',
  reverseOnMobile = false,
  className,
  ...props
}: SplitLayoutProps) {
  return (
    <Box
      className={cn(
        'grid grid-cols-1 lg:grid-cols-12',
        gapClasses[gap],
        alignClasses[align],
        className,
      )}
      {...props}
    >
      <Box className={cn(ratioPrimaryClasses[ratio], reverseOnMobile && 'order-2 lg:order-1')}>
        {primary}
      </Box>
      <Box className={cn(ratioSecondaryClasses[ratio], reverseOnMobile && 'order-1 lg:order-2')}>
        {secondary}
      </Box>
    </Box>
  )
}
