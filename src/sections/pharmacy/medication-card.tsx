import { Pill, ShoppingBag } from 'lucide-react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { cn } from '../../lib/cn'
import { Box, Heading, Text, Span, Stack } from '../../primitives'
import { PrescriptionBadge, type PrescriptionType } from './prescription-badge'

export type MedicationCategory = 'Genérico' | 'Similar' | 'Referência' | 'Manipulado'

export interface MedicationCardProps {
  /** Commercial or generic name of the medication. */
  name: string
  /** Active pharmaceutical ingredient. */
  activeIngredient?: string
  /** Dosage and presentation details (e.g. "500mg • 20 comprimidos"). */
  dosage?: string
  /** Regulatory medication category. */
  category?: MedicationCategory
  /** Prescription requirement type. */
  prescription?: PrescriptionType
  /** Current formatted price. */
  price: string
  /** Optional original formatted price before discount. */
  originalPrice?: string
  /** Optional discount badge label (e.g. "-25%"). */
  discountLabel?: string
  /** Optional product image URL. */
  imageSrc?: string
  /** Callback invoked when adding the medication to cart. */
  onAddToCart?: () => void
  className?: string
}

/**
 * Pharmacy product card for medications with prescription and pricing metadata.
 */
export function MedicationCard({
  name,
  activeIngredient,
  dosage,
  category,
  prescription,
  price,
  originalPrice,
  discountLabel,
  imageSrc,
  onAddToCart,
  className,
}: MedicationCardProps) {
  return (
    <Card className={cn('h-full min-w-0 justify-between', className)}>
      <Card.MediaFrame
        topLeft={category ? <Badge tone="neutral">{category}</Badge> : undefined}
        topRight={
          discountLabel ? (
            <Badge tone="success" appearance="solid">
              {discountLabel}
            </Badge>
          ) : undefined
        }
        className="flex h-48 items-center justify-center bg-am-surface-muted"
      >
        {imageSrc ? (
          <Card.Media src={imageSrc} alt={name} aspectRatio="auto" className="h-full w-full" />
        ) : (
          <Stack space={2} align="center" justify="center" className="text-am-muted">
            <Pill aria-hidden="true" className="size-10" />
          </Stack>
        )}
      </Card.MediaFrame>

      <Card.Content className="flex flex-1 flex-col justify-between gap-5 p-5">
        <Stack space={2.5}>
          {prescription ? (
            <Box>
              <PrescriptionBadge type={prescription} />
            </Box>
          ) : null}

          <Stack space={1}>
            <Heading level={3} className="text-base leading-snug font-semibold text-am-foreground">
              {name}
            </Heading>
            {activeIngredient ? (
              <Text variant="caption">
                {activeIngredient}
              </Text>
            ) : null}
            {dosage ? (
              <Text variant="caption" className="font-medium">
                {dosage}
              </Text>
            ) : null}
          </Stack>
        </Stack>

        <Box className="flex flex-wrap items-end justify-between gap-3 border-t border-am-border pt-4">
          <Stack space={0} className="min-w-0">
            {originalPrice ? (
              <Span className="whitespace-nowrap text-xs leading-4 text-am-muted line-through">
                {originalPrice}
              </Span>
            ) : null}
            <Span className="whitespace-nowrap text-lg font-bold text-am-foreground">
              {price}
            </Span>
          </Stack>

          <Button
            size="md"
            onClick={onAddToCart}
            className="shrink-0"
            startIcon={<ShoppingBag aria-hidden="true" className="size-4" />}
          >
            Adicionar
          </Button>
        </Box>
      </Card.Content>
    </Card>
  )
}
