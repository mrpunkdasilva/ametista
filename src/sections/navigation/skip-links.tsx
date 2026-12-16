import { cn } from '../../lib/cn'
import { Nav } from '../../primitives'

export interface SkipLinkItem {
  href: string
  label: string
}

export interface SkipLinksProps {
  links?: readonly SkipLinkItem[]
  /** Always renders visible for documentation/preview purposes. */
  alwaysVisible?: boolean
  className?: string
}

const defaultSkipLinks: readonly SkipLinkItem[] = [
  { href: '#conteudo-principal', label: 'Pular para o conteúdo principal' },
  { href: '#navegacao', label: 'Pular para a navegação' },
]

/**
 * WCAG 2.2 accessible skip links revealed on keyboard focus.
 */
export function SkipLinks({
  links = defaultSkipLinks,
  alwaysVisible = false,
  className,
}: SkipLinksProps) {
  return (
    <Nav aria-label="Links de salto rápido" className={cn('flex flex-wrap gap-2', className)}>
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className={cn(
            'rounded-am-md bg-am-primary px-3.5 py-2 text-xs font-semibold text-am-primary-fg shadow-am-md focus:outline-2 focus:outline-offset-2 focus:outline-am-focus',
            !alwaysVisible &&
              'sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50',
          )}
        >
          {link.label}
        </a>
      ))}
    </Nav>
  )
}
