import { cva, type VariantProps } from 'class-variance-authority'
import { useId, useState, type ReactNode } from 'react'
import { useClipboard } from '../../hooks'
import { cn } from '../../lib/cn'
import {
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  VisuallyHidden,
} from '../../primitives'
import { CheckIcon, ChevronDownIcon, CopyIcon, InfoIcon } from '../icon'

export interface PropertyPanelItem {
  /** Optional unique identifier for the property row. */
  id?: string
  /** Property key or label shown in the term column. */
  label: string
  /** Formatted property value rendered in the details slot. */
  value: ReactNode
  /** Optional raw text copied to the clipboard via an inline copy button. */
  copyValue?: string
  /** Optional helper text explaining the property. */
  description?: string
  /** Renders the value using the monospace font token (useful for IDs and hashes). */
  monospace?: boolean
  /** Column span in grid layout. */
  span?: 1 | 2
}

export interface PropertyPanelSection {
  /** Unique identifier for the section. */
  id: string
  /** Section heading label. */
  title: string
  /** Property entries grouped inside this section. */
  items: readonly PropertyPanelItem[]
  /** Initial expanded state when sections are collapsible. */
  defaultOpen?: boolean
}

const propertyPanelVariants = cva(
  'rounded-am-lg border border-am-border bg-am-surface text-am-foreground shadow-am-sm',
  {
    variants: {
      density: {
        comfortable: 'p-4 sm:p-5',
        compact: 'p-3 sm:p-3.5',
      },
    },
    defaultVariants: {
      density: 'comfortable',
    },
  },
)

const propertyListVariants = cva('m-0 grid gap-3', {
  variants: {
    layout: {
      horizontal: 'grid-cols-1',
      stacked: 'grid-cols-1',
      grid: 'grid-cols-1 sm:grid-cols-2',
    },
    density: {
      comfortable: 'gap-3',
      compact: 'gap-2',
    },
  },
  defaultVariants: {
    layout: 'horizontal',
    density: 'comfortable',
  },
})

export interface PropertyPanelProps extends VariantProps<typeof propertyPanelVariants> {
  /** Panel heading rendered in the inspector header. */
  title?: ReactNode
  /** Optional subtitle or context summary under the title. */
  description?: ReactNode
  /** Optional trailing action element rendered in the panel header. */
  headerAction?: ReactNode
  /** Flat list of key-value property items. */
  items?: readonly PropertyPanelItem[]
  /** Grouped sections of key-value property items. */
  sections?: readonly PropertyPanelSection[]
  /** Arrangement of property keys and values. */
  layout?: 'horizontal' | 'stacked' | 'grid'
  /** Allows sections to expand and collapse with disclosure controls. */
  collapsible?: boolean
  /** Fallback text displayed when no items or sections are available. */
  emptyMessage?: string
  /** Accessible prefix for inline copy buttons. */
  copyLabel?: string
  /** Accessible confirmation prefix after copying a property value. */
  copiedLabel?: string
  /** Accessible label for the panel region when `title` is omitted. */
  label?: string
  /** Semantic heading level used for `title`. */
  headingLevel?: 'h2' | 'h3' | 'h4'
  className?: string
}

interface PropertyRowsProps {
  items: readonly PropertyPanelItem[]
  layout: 'horizontal' | 'stacked' | 'grid'
  density: 'comfortable' | 'compact'
  copiedKey: string | null
  copyLabel: string
  copiedLabel: string
  onCopyItem: (key: string, label: string, value: string) => void
}

function PropertyRows({
  items,
  layout,
  density,
  copiedKey,
  copyLabel,
  copiedLabel,
  onCopyItem,
}: PropertyRowsProps) {
  const isHorizontal = layout === 'horizontal'
  const isGrid = layout === 'grid'
  const isCompact = density === 'compact'

  return (
    <DescriptionList className={propertyListVariants({ layout, density })}>
      {items.map((item, index) => {
        const itemKey = item.id ?? `${item.label}-${index}`
        const isCopied = copiedKey === itemKey

        return (
          <div
            key={itemKey}
            className={cn(
              'border-b border-am-border/60 last:border-b-0',
              isCompact ? 'pb-2 last:pb-0' : 'pb-3 last:pb-0',
              isHorizontal &&
                'flex flex-col gap-1 sm:grid sm:grid-cols-[minmax(8rem,38%)_1fr] sm:items-baseline sm:gap-3',
              !isHorizontal && 'flex flex-col gap-1',
              isGrid && 'sm:border-b-0 sm:pb-0',
              isGrid && item.span === 2 && 'sm:col-span-2',
            )}
          >
            <DescriptionTerm className="text-xs font-medium text-am-muted">
              {item.label}
              {item.description ? (
                <span className="mt-0.5 block font-normal text-am-muted/85">
                  {item.description}
                </span>
              ) : null}
            </DescriptionTerm>

            <DescriptionDetails
              className={cn(
                'flex min-w-0 items-center justify-between gap-2 text-sm font-medium text-am-foreground',
                isHorizontal && 'sm:justify-end sm:text-right',
                item.monospace && 'font-am-mono text-xs',
              )}
            >
              <span className="min-w-0 break-words">{item.value}</span>
              {item.copyValue ? (
                <button
                  type="button"
                  onClick={() => onCopyItem(itemKey, item.label, item.copyValue!)}
                  aria-label={
                    isCopied ? `${copiedLabel}: ${item.label}` : `${copyLabel}: ${item.label}`
                  }
                  className={cn(
                    'inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-am-sm border border-transparent text-am-muted transition-colors',
                    'hover:border-am-border hover:bg-am-surface-muted hover:text-am-foreground',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                    isCopied && 'text-am-success',
                  )}
                >
                  {isCopied ? (
                    <CheckIcon aria-hidden="true" className="size-3.5" />
                  ) : (
                    <CopyIcon aria-hidden="true" className="size-3.5" />
                  )}
                </button>
              ) : null}
            </DescriptionDetails>
          </div>
        )
      })}
    </DescriptionList>
  )
}

/**
 * Inspector and details key-value property panel with semantic definition lists,
 * optional collapsible sections, layout modes, and accessible clipboard copy actions.
 */
export function PropertyPanel({
  title,
  description,
  headerAction,
  items,
  sections,
  layout = 'horizontal',
  density = 'comfortable',
  collapsible = false,
  emptyMessage = 'No properties available.',
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  label = 'Property inspector',
  headingLevel = 'h3',
  className,
}: PropertyPanelProps) {
  const titleId = useId()
  const baseSectionId = useId()
  const Heading = headingLevel
  const resolvedDensity = density ?? 'comfortable'

  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [liveAnnouncement, setLiveAnnouncement] = useState('')
  const { copy } = useClipboard({
    resetAfterMs: 2000,
    onCopy: () => {},
  })

  const [openMap, setOpenMap] = useState<Record<string, boolean>>(() => {
    if (!sections) return {}
    return Object.fromEntries(sections.map((section) => [section.id, section.defaultOpen ?? true]))
  })

  const handleCopyItem = (key: string, itemLabel: string, value: string) => {
    void copy(value).then((ok) => {
      if (!ok) return
      setCopiedKey(key)
      setLiveAnnouncement(`${copiedLabel}: ${itemLabel}`)
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current))
      }, 2000)
    })
  }

  const toggleSection = (sectionId: string) => {
    setOpenMap((prev) => ({
      ...prev,
      [sectionId]: !(prev[sectionId] ?? true),
    }))
  }

  const hasItems = Boolean(items && items.length > 0)
  const hasSections = Boolean(sections && sections.length > 0)
  const isEmpty = !hasItems && !hasSections

  return (
    <section
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : label}
      className={cn(propertyPanelVariants({ density }), className)}
    >
      {title || description || headerAction ? (
        <header
          className={cn(
            'flex flex-wrap items-start justify-between gap-3 border-b border-am-border',
            resolvedDensity === 'compact' ? 'mb-3 pb-2.5' : 'mb-4 pb-3',
          )}
        >
          <div className="min-w-0 flex-1">
            {title ? (
              <Heading id={titleId} className="m-0 text-sm font-semibold text-am-foreground">
                {title}
              </Heading>
            ) : null}
            {description ? <p className="mt-1 mb-0 text-xs text-am-muted">{description}</p> : null}
          </div>
          {headerAction ? <div className="shrink-0">{headerAction}</div> : null}
        </header>
      ) : null}

      {isEmpty ? (
        <div className="flex items-center gap-2 rounded-am-md bg-am-surface-muted px-3 py-4 text-xs text-am-muted">
          <InfoIcon aria-hidden="true" className="size-4 shrink-0" />
          <span>{emptyMessage}</span>
        </div>
      ) : null}

      {hasItems && items ? (
        <PropertyRows
          items={items}
          layout={layout}
          density={resolvedDensity}
          copiedKey={copiedKey}
          copyLabel={copyLabel}
          copiedLabel={copiedLabel}
          onCopyItem={handleCopyItem}
        />
      ) : null}

      {hasSections && sections ? (
        <div className="flex flex-col gap-4">
          {sections.map((section) => {
            const isOpen = collapsible ? (openMap[section.id] ?? true) : true
            const contentId = `${baseSectionId}-${section.id}`

            return (
              <div
                key={section.id}
                className="border-t border-am-border/70 pt-3 first:border-t-0 first:pt-0"
              >
                {collapsible ? (
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={contentId}
                    onClick={() => toggleSection(section.id)}
                    className="mb-2 flex min-h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-am-sm px-1 text-left text-xs font-semibold tracking-wide text-am-muted uppercase transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                  >
                    <span>{section.title}</span>
                    <ChevronDownIcon
                      aria-hidden="true"
                      className={cn(
                        'size-4 shrink-0 transition-transform duration-200',
                        isOpen && 'rotate-180',
                      )}
                    />
                  </button>
                ) : (
                  <h4 className="mt-0 mb-2 text-xs font-semibold tracking-wide text-am-muted uppercase">
                    {section.title}
                  </h4>
                )}

                {isOpen ? (
                  <div id={contentId}>
                    <PropertyRows
                      items={section.items}
                      layout={layout}
                      density={resolvedDensity}
                      copiedKey={copiedKey}
                      copyLabel={copyLabel}
                      copiedLabel={copiedLabel}
                      onCopyItem={handleCopyItem}
                    />
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      ) : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </VisuallyHidden>
    </section>
  )
}
