import { Camera, Trash2 } from 'lucide-react'
import { type ChangeEvent, type ReactNode, useRef } from 'react'
import { Avatar } from '../../components/avatar/avatar'
import { Button } from '../../components/button/button'
import { cn } from '../../lib/cn'
import {
  Box,
  Heading,
  Inline,
  LandmarkHeader,
  List,
  ListItem,
  Main,
  Nav,
  Text,
  Span,
  Stack,
} from '../../primitives'

export interface SettingsSectionItem {
  id: string
  label: string
  icon?: ReactNode
}

export interface SettingsAvatarConfig {
  name: string
  src?: string
  initials?: string
  hint?: string
  onFileSelect?: (file: File, previewUrl: string) => void
  onRemove?: () => void
}

export interface SettingsLayoutProps {
  title: string
  description?: string
  sections: readonly SettingsSectionItem[]
  activeSection?: string
  onSelectSection?: (id: string) => void
  avatar?: SettingsAvatarConfig
  saveBar?: ReactNode
  children: ReactNode
  className?: string
}

/**
 * Interactive profile avatar uploader for SettingsLayout.
 */
export function SettingsAvatarPicker({
  name,
  src,
  initials,
  hint = 'JPG, PNG or WebP up to 2MB.',
  onFileSelect,
  onRemove,
}: SettingsAvatarConfig) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const previewUrl =
      typeof URL !== 'undefined' && URL.createObjectURL ? URL.createObjectURL(file) : ''
    onFileSelect?.(file, previewUrl)
    event.target.value = ''
  }

  return (
    <Box className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-am-border pb-6">
      <Inline space={4} wrap={false}>
        <Avatar src={src} alt={name} initials={initials} size="lg" className="size-16 text-lg" />
        <Stack space={1}>
          <Text variant="body-small" color="foreground" className="font-semibold">
            Profile photo
          </Text>
          <Text variant="caption" color="muted">
            {hint}
          </Text>
        </Stack>
      </Inline>

      <Inline space={2}>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          aria-label={`Upload profile photo for ${name}`}
          onChange={handleFileChange}
          className="sr-only"
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => inputRef.current?.click()}
          startIcon={<Camera aria-hidden="true" className="size-4" />}
        >
          Change photo
        </Button>
        {src && onRemove ? (
          <Button
            type="button"
            variant="tertiary"
            size="sm"
            onClick={onRemove}
            startIcon={<Trash2 aria-hidden="true" className="size-4" />}
          >
            Remove
          </Button>
        ) : null}
      </Inline>
    </Box>
  )
}

/**
 * Settings layout with responsive section navigation, optional avatar photo picker, main configuration panel, and save bar.
 */
export function SettingsLayout({
  title,
  description,
  sections,
  activeSection,
  onSelectSection,
  avatar,
  saveBar,
  children,
  className,
}: SettingsLayoutProps) {
  const currentId = activeSection ?? sections[0]?.id

  return (
    <Box className={cn('mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:py-8', className)}>
      <LandmarkHeader className="border-b border-am-border pb-5">
        <Heading
          level={1}
          variant="title-2"
          color="foreground"
          className="text-2xl font-bold tracking-tight sm:text-3xl"
        >
          {title}
        </Heading>
        {description ? (
          <Text variant="body-small" color="muted" className="mt-1.5">
            {description}
          </Text>
        ) : null}
      </LandmarkHeader>

      <Box className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <Nav aria-label="Settings sections" className="w-full shrink-0 lg:w-60">
          <List className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {sections.map((section) => {
              const isActive = section.id === currentId
              return (
                <ListItem key={section.id} className="shrink-0">
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onSelectSection?.(section.id)}
                    className={cn(
                      'flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-am-md px-3 py-2 text-left text-sm font-medium whitespace-nowrap transition-colors',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                      isActive
                        ? 'bg-am-secondary font-semibold text-am-secondary-fg'
                        : 'text-am-muted hover:bg-am-surface-muted hover:text-am-foreground',
                    )}
                  >
                    {section.icon ? (
                      <Span aria-hidden="true" className="shrink-0">
                        {section.icon}
                      </Span>
                    ) : null}
                    <Span>{section.label}</Span>
                  </button>
                </ListItem>
              )
            })}
          </List>
        </Nav>

        <Main className="min-w-0 flex-1 space-y-6">
          <Box className="rounded-am-lg border border-am-border bg-am-surface p-6 shadow-am-sm sm:p-8">
            {avatar ? <SettingsAvatarPicker {...avatar} /> : null}
            {children}
          </Box>

          {saveBar ? (
            <Box className="flex flex-wrap items-center justify-between gap-3 rounded-am-md border border-am-border bg-am-surface p-4 shadow-am-sm">
              {saveBar}
            </Box>
          ) : null}
        </Main>
      </Box>
    </Box>
  )
}
