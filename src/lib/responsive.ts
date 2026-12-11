export type Breakpoint = 'mobile' | 'tablet' | 'desktop'

export type ResponsiveValue<T> = T | Partial<Record<Breakpoint, T>>

const breakpointPrefix: Record<Exclude<Breakpoint, 'mobile'>, string> = {
  tablet: 'md',
  desktop: 'lg',
}

export function responsive<T>(value: ResponsiveValue<T>, toClass: (value: T) => string): string {
  if (typeof value !== 'object' || value === null) {
    return toClass(value)
  }

  return (Object.entries(value) as Array<[Breakpoint, T | undefined]>)
    .filter((entry): entry is [Breakpoint, T] => entry[1] !== undefined)
    .map(([breakpoint, item]) =>
      breakpoint === 'mobile' ? toClass(item) : `${breakpointPrefix[breakpoint]}:${toClass(item)}`,
    )
    .join(' ')
}

export function spacing<T extends string>(value: ResponsiveValue<number>, utility: T): string {
  return responsive(value, (amount) => `${utility}-${amount}`)
}
