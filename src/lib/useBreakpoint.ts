import { useEffect, useState } from 'react'
import type { Breakpoint } from './responsive'

function currentBreakpoint(): Breakpoint {
  if (typeof window === 'undefined') return 'mobile'
  if (window.matchMedia('(min-width: 1024px)').matches) return 'desktop'
  if (window.matchMedia('(min-width: 768px)').matches) return 'tablet'
  return 'mobile'
}

export function useBreakpoint(): Breakpoint {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>(currentBreakpoint)

  useEffect(() => {
    const queries = [
      window.matchMedia('(min-width: 768px)'),
      window.matchMedia('(min-width: 1024px)'),
    ]

    const update = () => setBreakpoint(currentBreakpoint())
    queries.forEach((query) => query.addEventListener('change', update))
    update()

    return () => {
      queries.forEach((query) => query.removeEventListener('change', update))
    }
  }, [])

  return breakpoint
}
