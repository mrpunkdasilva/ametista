import { Clock, CreditCard, Info, MapPin, ShieldAlert, Sparkles } from 'lucide-react'
import { Avatar } from '../../components/avatar/avatar'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Dialog } from '../../components/dialog/dialog'
import { Divider } from '../../components/divider/divider'
import { Rating } from '../../components/rating/rating'
import { Select, type SelectOption } from '../../components/select/select'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, List, ListItem, Region, Span, Stack, Text } from '../../primitives'

export interface SalonOpeningHour {
  day: string
  hours: string
}

export interface SalonBranch {
  id: string
  name: string
  address: string
  neighborhood?: string
  isOpen?: boolean
  nextSlotLabel?: string
  openingHours?: readonly SalonOpeningHour[]
  latenessPolicy?: string
  cancellationPolicy?: string
  paymentMethods?: readonly string[]
}

export interface SalonHeaderProps {
  /** Salon or clinic brand name. */
  name: string
  /** Optional short tagline or specialty summary. */
  tagline?: string
  /** Cover image URL rendered at 16:9 aspect ratio. */
  coverImageSrc?: string
  /** Logo image URL or fallback initials. */
  logoSrc?: string
  logoInitials?: string
  /** Average rating (0 to 5). */
  rating: number
  /** Total verified review count. */
  reviewCount: number
  /** Profile badges (e.g. Unisex, Parking, Accessible, Vegan Products). */
  badges?: readonly string[]
  /** Available branches for multi-unit networks. */
  branches: readonly SalonBranch[]
  /** Currently selected branch ID. */
  selectedBranchId?: string
  /** Callback invoked when the user switches branches. */
  onBranchChange?: (branchId: string) => void
  className?: string
}

/**
 * Hero header for beauty salons, aesthetic clinics, and barbershops with multi-branch selection,
 * real-time next-slot availability, profile badges, and a unit policy modal.
 */
export function SalonHeader({
  name,
  tagline,
  coverImageSrc,
  logoSrc,
  logoInitials,
  rating,
  reviewCount,
  badges = [],
  branches,
  selectedBranchId,
  onBranchChange,
  className,
}: SalonHeaderProps) {
  const activeBranch =
    branches.find((branch) => branch.id === selectedBranchId) ?? branches[0]

  const branchOptions: SelectOption[] = branches.map((branch) => ({
    label: branch.neighborhood ? `${branch.name} — ${branch.neighborhood}` : branch.name,
    value: branch.id,
  }))

  return (
    <Region aria-label={`${name} header`} className={cn('w-full', className)}>
      <Card variant="elevated" className="overflow-hidden">
        <Card.MediaFrame
          className="h-48 w-full bg-am-surface-muted sm:h-64"
          topLeft={
            activeBranch ? (
              <Badge
                tone={activeBranch.isOpen ? 'success' : 'neutral'}
                appearance="solid"
              >
                {activeBranch.isOpen ? 'Open now' : 'Closed'}
                {activeBranch.nextSlotLabel ? ` • ${activeBranch.nextSlotLabel}` : ''}
              </Badge>
            ) : undefined
          }
        >
          {coverImageSrc ? (
            <Card.Media
              src={coverImageSrc}
              alt={`${name} studio interior`}
              aspectRatio="16/9"
              className="h-full w-full object-cover"
            />
          ) : (
            <Stack
              space={2}
              align="center"
              justify="center"
              className="h-full w-full text-am-muted"
            >
              <Sparkles aria-hidden="true" className="size-10" />
              <Text variant="caption" color="muted">
                {name}
              </Text>
            </Stack>
          )}
        </Card.MediaFrame>

        <Card.Content className="p-5 sm:p-6">
          <Stack space={5}>
            <Box className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <Inline space={4} align="start" className="min-w-0">
                <Avatar
                  src={logoSrc}
                  alt={`${name} logo`}
                  initials={logoInitials ?? name.slice(0, 2).toUpperCase()}
                  size="lg"
                />
                <Stack space={1.5} className="min-w-0">
                  <Heading level={1} className="text-2xl font-bold text-am-foreground">
                    {name}
                  </Heading>
                  {tagline ? (
                    <Text variant="body-small" color="muted">
                      {tagline}
                    </Text>
                  ) : null}
                  <Inline space={2} align="center" wrap>
                    <Rating
                      label={`Average rating ${rating.toFixed(1)} out of 5`}
                      hideLabel
                      value={Math.round(rating)}
                      readOnly
                    />
                    <Span className="text-sm font-semibold text-am-foreground">
                      {rating.toFixed(1)}
                    </Span>
                    <Span className="text-sm text-am-muted">
                      ({reviewCount} reviews)
                    </Span>
                  </Inline>
                  {activeBranch ? (
                    <Inline space={1.5} align="center" className="text-sm text-am-muted">
                      <MapPin aria-hidden="true" className="size-4 shrink-0" />
                      <Span>{activeBranch.address}</Span>
                    </Inline>
                  ) : null}
                </Stack>
              </Inline>

              <Stack space={3} className="w-full shrink-0 lg:w-72">
                {branches.length > 1 ? (
                  <Select
                    label="Select branch"
                    options={branchOptions}
                    value={activeBranch?.id ?? null}
                    onValueChange={(value) => {
                      if (value && onBranchChange) {
                        onBranchChange(value)
                      }
                    }}
                  />
                ) : null}

                {activeBranch ? (
                  <Dialog
                    title={`${activeBranch.name} — Unit Info`}
                    description={activeBranch.address}
                    size="md"
                    trigger={
                      <Button
                        variant="secondary"
                        size="md"
                        className="w-full"
                        startIcon={<Info aria-hidden="true" className="size-4" />}
                      >
                        Unit &amp; Policy Info
                      </Button>
                    }
                  >
                    <Stack space={4}>
                      {activeBranch.openingHours && activeBranch.openingHours.length > 0 ? (
                        <Stack space={2}>
                          <Inline space={2} align="center">
                            <Clock aria-hidden="true" className="size-4 text-am-primary" />
                            <Heading level={3} className="text-sm font-semibold">
                              Opening Hours
                            </Heading>
                          </Inline>
                          <List className="space-y-1 text-sm">
                            {activeBranch.openingHours.map((item) => (
                              <ListItem
                                key={item.day}
                                className="flex items-center justify-between border-b border-am-border/60 py-1 last:border-none"
                              >
                                <Span className="font-medium text-am-foreground">{item.day}</Span>
                                <Span className="text-am-muted">{item.hours}</Span>
                              </ListItem>
                            ))}
                          </List>
                        </Stack>
                      ) : null}

                      <Divider />

                      <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                        {activeBranch.latenessPolicy ? (
                          <Stack space={1}>
                            <Inline space={1.5} align="center">
                              <Clock aria-hidden="true" className="size-4 text-am-warning" />
                              <Heading level={3} className="text-sm font-semibold">
                                Lateness Tolerance
                              </Heading>
                            </Inline>
                            <Text variant="caption" color="muted">
                              {activeBranch.latenessPolicy}
                            </Text>
                          </Stack>
                        ) : null}

                        {activeBranch.cancellationPolicy ? (
                          <Stack space={1}>
                            <Inline space={1.5} align="center">
                              <ShieldAlert aria-hidden="true" className="size-4 text-am-danger" />
                              <Heading level={3} className="text-sm font-semibold">
                                Cancellation Policy
                              </Heading>
                            </Inline>
                            <Text variant="caption" color="muted">
                              {activeBranch.cancellationPolicy}
                            </Text>
                          </Stack>
                        ) : null}
                      </Grid>

                      {activeBranch.paymentMethods && activeBranch.paymentMethods.length > 0 ? (
                        <Stack space={2}>
                          <Inline space={1.5} align="center">
                            <CreditCard aria-hidden="true" className="size-4 text-am-primary" />
                            <Heading level={3} className="text-sm font-semibold">
                              Accepted Payment Methods
                            </Heading>
                          </Inline>
                          <Inline space={2} wrap>
                            {activeBranch.paymentMethods.map((method) => (
                              <Badge key={method} tone="neutral">
                                {method}
                              </Badge>
                            ))}
                          </Inline>
                        </Stack>
                      ) : null}
                    </Stack>
                  </Dialog>
                ) : null}
              </Stack>
            </Box>

            {badges.length > 0 ? (
              <Inline space={2} wrap>
                {badges.map((badge) => (
                  <Badge key={badge} tone="primary" appearance="soft">
                    {badge}
                  </Badge>
                ))}
              </Inline>
            ) : null}
          </Stack>
        </Card.Content>
      </Card>
    </Region>
  )
}
