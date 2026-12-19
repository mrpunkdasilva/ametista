import type { ReactNode } from 'react'
import { Avatar } from '../../components/avatar/avatar'
import { Tabs, type TabItem } from '../../components/tabs/tabs'
import { cn } from '../../lib/cn'
import {
  Box,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Heading,
  Inline,
  Text,
  Region,
} from '../../primitives'

export interface ProfileStat {
  label: string
  value: string
}

export interface ProfileTab {
  value: string
  label: string
  content: ReactNode
}

export interface ProfileLayoutProps {
  name: string
  subtitle?: string
  bio?: string
  avatarSrc?: string
  initials?: string
  coverClassName?: string
  stats?: readonly ProfileStat[]
  actions?: ReactNode
  tabs?: readonly ProfileTab[]
  children?: ReactNode
  className?: string
}

/**
 * User or organization profile layout with cover banner, overlapping avatar, action bar, stats, and tabbed content.
 */
export function ProfileLayout({
  name,
  subtitle,
  bio,
  avatarSrc,
  initials,
  coverClassName,
  stats,
  actions,
  tabs,
  children,
  className,
}: ProfileLayoutProps) {
  const tabItems: TabItem[] | undefined = tabs?.map((tab) => ({
    value: tab.value,
    label: tab.label,
    content: tab.content,
  }))

  return (
    <Box className={cn('mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:py-8', className)}>
      <Region className="overflow-hidden rounded-am-lg border border-am-border bg-am-surface shadow-am-sm">
        <Box
          aria-hidden="true"
          className={cn(
            'h-36 w-full bg-gradient-to-r from-am-primary/20 via-am-secondary to-am-surface-muted sm:h-48',
            coverClassName,
          )}
        />

        <Box className="px-6 pb-6 sm:px-8 sm:pb-8">
          <Box className="flex flex-wrap items-end justify-between gap-4">
            <Avatar
              src={avatarSrc}
              alt={name}
              initials={initials}
              size="lg"
              className="-mt-12 size-24 border-4 border-am-surface shadow-am-sm text-2xl sm:-mt-14 sm:size-28"
            />
            {actions ? (
              <Inline space={2} className="pt-3">
                {actions}
              </Inline>
            ) : null}
          </Box>

          <Box className="mt-4 space-y-1.5">
            <Heading
              level={1}
              variant="title-2"
              color="foreground"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              {name}
            </Heading>
            {subtitle ? (
              <Text variant="body-small" color="muted" className="font-medium">
                {subtitle}
              </Text>
            ) : null}
            {bio ? (
              <Text
                variant="body-small"
                className="max-w-2xl pt-1 leading-relaxed text-am-foreground/85"
              >
                {bio}
              </Text>
            ) : null}
          </Box>

          {stats && stats.length > 0 ? (
            <DescriptionList className="mt-6 grid grid-cols-2 gap-6 border-t border-am-border pt-6 sm:grid-cols-4">
              {stats.map((stat) => (
                <Box key={stat.label} className="space-y-0.5">
                  <DescriptionTerm className="text-xs font-medium text-am-muted">
                    {stat.label}
                  </DescriptionTerm>
                  <DescriptionDetails className="text-xl font-bold tracking-tight text-am-foreground">
                    {stat.value}
                  </DescriptionDetails>
                </Box>
              ))}
            </DescriptionList>
          ) : null}
        </Box>
      </Region>

      {tabItems && tabItems.length > 0 ? (
        <Box className="rounded-am-lg border border-am-border bg-am-surface p-6 shadow-am-sm sm:p-8">
          <Tabs items={tabItems} label={`Profile sections for ${name}`} />
        </Box>
      ) : null}

      {children ? <Box>{children}</Box> : null}
    </Box>
  )
}
