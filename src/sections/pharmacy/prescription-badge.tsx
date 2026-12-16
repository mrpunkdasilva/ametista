import { CalendarClock, CheckCircle2, FileText, ShieldAlert } from 'lucide-react'
import { Badge, type BadgeProps } from '../../components/badge/badge'
import { Span } from '../../primitives'

export type PrescriptionType = 'none' | 'simple' | 'controlled' | 'continuous'

export interface PrescriptionBadgeProps {
  /** Prescription requirement classification. */
  type: PrescriptionType
  className?: string
}

const prescriptionMap: Record<
  PrescriptionType,
  { label: string; tone: BadgeProps['tone']; Icon: typeof CheckCircle2 }
> = {
  none: {
    label: 'Venda livre',
    tone: 'success',
    Icon: CheckCircle2,
  },
  simple: {
    label: 'Receita simples',
    tone: 'primary',
    Icon: FileText,
  },
  controlled: {
    label: 'Receita controlada',
    tone: 'danger',
    Icon: ShieldAlert,
  },
  continuous: {
    label: 'Uso contínuo',
    tone: 'warning',
    Icon: CalendarClock,
  },
}

/**
 * Semantic badge indicating the prescription requirement of a medication.
 */
export function PrescriptionBadge({ type, className }: PrescriptionBadgeProps) {
  const { label, tone, Icon } = prescriptionMap[type]

  return (
    <Badge tone={tone} className={className}>
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      <Span>{label}</Span>
    </Badge>
  )
}
