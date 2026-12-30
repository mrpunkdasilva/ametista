import { FileWarning, Snowflake, Stethoscope, TriangleAlert } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Box, Text, Stack } from '../../primitives'

export type PharmacyAlertType = 'allergy' | 'refrigerated' | 'prescription' | 'pharmacist'

export interface PharmacyAlertProps {
  /** Clinical or operational alert category. */
  type: PharmacyAlertType
  /** Short alert headline. */
  title: string
  /** Detailed guidance or warning message. */
  description: string
  className?: string
}

const alertStyles: Record<
  PharmacyAlertType,
  { wrapper: string; Icon: typeof TriangleAlert; role: 'alert' | 'status' }
> = {
  allergy: {
    wrapper: 'border-am-danger bg-am-danger-surface text-am-danger',
    Icon: TriangleAlert,
    role: 'alert',
  },
  refrigerated: {
    wrapper: 'border-am-border bg-am-surface-muted text-am-foreground',
    Icon: Snowflake,
    role: 'status',
  },
  prescription: {
    wrapper: 'border-am-warning bg-am-warning-surface text-am-warning',
    Icon: FileWarning,
    role: 'status',
  },
  pharmacist: {
    wrapper: 'border-am-surface-selected-border bg-am-surface-selected text-am-surface-selected-fg',
    Icon: Stethoscope,
    role: 'status',
  },
}

/**
 * Domain-specific clinical alert for allergies, cold-chain storage, prescriptions, or pharmacist guidance.
 */
export function PharmacyAlert({ type, title, description, className }: PharmacyAlertProps) {
  const { wrapper, Icon, role } = alertStyles[type]

  return (
    <Box
      role={role}
      padding={4}
      radius="md"
      border
      className={cn('flex w-full items-start gap-3 text-sm', wrapper, className)}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <Stack space={1}>
        <Text variant="body-small" className="font-semibold text-inherit">
          {title}
        </Text>
        <Text className="text-xs leading-relaxed text-inherit opacity-90">{description}</Text>
      </Stack>
    </Box>
  )
}
