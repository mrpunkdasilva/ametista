import { BedDouble, Clock, Moon, Sun, Sunset } from 'lucide-react'
import { Checkbox } from '../../components/checkbox/checkbox'
import { cn } from '../../lib/cn'
import { Box, Heading, Inline, List, ListItem, Text, Region, Span, Stack } from '../../primitives'

export type DosagePeriod = 'Manhã' | 'Tarde' | 'Noite' | 'Ao deitar'

export interface DosageScheduleItem {
  period: DosagePeriod
  time: string
  dose: string
  taken?: boolean
}

export interface DosageScheduleProps {
  /** Medication title for the schedule. */
  medicationName: string
  /** Scheduled dosage intervals. */
  items: readonly DosageScheduleItem[]
  /** Callback invoked when a dose check state is toggled. */
  onToggleTaken?: (index: number) => void
  className?: string
}

const periodIcons: Record<DosagePeriod, typeof Sun> = {
  Manhã: Sun,
  Tarde: Sunset,
  Noite: Moon,
  'Ao deitar': BedDouble,
}

/**
 * Daily medication dosage timeline with completion toggles.
 */
export function DosageSchedule({
  medicationName,
  items,
  onToggleTaken,
  className,
}: DosageScheduleProps) {
  return (
    <Region
      aria-label={`Posologia de ${medicationName}`}
      padding={5}
      background="surface"
      radius="lg"
      border
      className={cn('flex flex-col gap-4 text-am-foreground shadow-am-sm', className)}
    >
      <Stack direction="row" align="center" justify="between" space={2}>
        <Heading level={3} className="text-base font-semibold text-am-foreground">
          {medicationName}
        </Heading>
        <Span className="inline-flex items-center gap-1 text-xs text-am-muted">
          <Clock aria-hidden="true" className="size-3.5" />
          Posologia diária
        </Span>
      </Stack>

      <List className="divide-y divide-am-border">
        {items.map((item, index) => {
          const PeriodIcon = periodIcons[item.period]

          return (
            <ListItem
              key={`${item.period}-${item.time}-${index}`}
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <Inline space={3} wrap={false}>
                <Span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-am-full bg-am-secondary text-am-secondary-fg"
                >
                  <PeriodIcon className="size-4" />
                </Span>
                <Box>
                  <Text variant="body-small" className="font-semibold text-am-foreground">
                    {item.period} • {item.time}
                  </Text>
                  <Text variant="caption">
                    {item.dose}
                  </Text>
                </Box>
              </Inline>

              <Box>
                <Checkbox
                  label={item.taken ? 'Tomado' : 'Marcar'}
                  checked={Boolean(item.taken)}
                  onChange={() => onToggleTaken?.(index)}
                />
              </Box>
            </ListItem>
          )
        })}
      </List>
    </Region>
  )
}
