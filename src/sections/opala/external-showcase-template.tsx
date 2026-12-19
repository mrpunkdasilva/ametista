import { CheckCircle2, ExternalLink, MessageCircle, ShieldCheck, Truck } from 'lucide-react'
import { Badge } from '../../components/badge/badge'
import { Card } from '../../components/card/card'
import { Link } from '../../components/link/link'
import { Rating } from '../../components/rating/rating'
import { cn } from '../../lib/cn'
import {
  Article,
  Box,
  Grid,
  Heading,
  Inline,
  List,
  ListItem,
  Region,
  Span,
  Stack,
  Text,
} from '../../primitives'

export interface VerifiedReview {
  id: string
  author: string
  city?: string
  rating: number
  comment: string
  verifiedLabel?: string
}

export interface ShippingRule {
  id: string
  title: string
  description: string
}

export interface ExternalShowcaseTemplateProps {
  /** Product title rendered as primary heading. */
  title: string
  /** Short SEO-friendly subtitle or value proposition. */
  subtitle: string
  /** Product category or campaign badge. */
  category?: string
  /** Current formatted price. */
  price: string
  /** Optional original price before discount. */
  originalPrice?: string
  /** Optional installment or Pix note (e.g., "ou 6x de R$ 33,16 sem juros"). */
  paymentNote?: string
  /** Discount or highlight badge label. */
  badgeLabel?: string
  /** Product image URL. */
  imageSrc?: string
  /** Key product benefits/highlights. */
  highlights: readonly string[]
  /** Average rating from 1 to 5. */
  ratingValue: number
  /** Total verified reviews count. */
  reviewCount: number
  /** Verified customer reviews. */
  reviews: readonly VerifiedReview[]
  /** Clear shipping and warranty rules. */
  shippingRules: readonly ShippingRule[]
  /** External checkout URL (e.g. ggCheckout, payment link). */
  checkoutUrl: string
  /** External checkout CTA label. */
  checkoutLabel?: string
  /** Optional WhatsApp support or order URL. */
  whatsappUrl?: string
  /** Optional WhatsApp CTA label. */
  whatsappLabel?: string
  /** Optional warranty or trust seal text. */
  guaranteeText?: string
  className?: string
}

/**
 * SEO-ready product showcase with verified social proof, transparent shipping rules,
 * and direct CTAs to external checkout or WhatsApp.
 */
export function ExternalShowcaseTemplate({
  title,
  subtitle,
  category,
  price,
  originalPrice,
  paymentNote,
  badgeLabel,
  imageSrc,
  highlights,
  ratingValue,
  reviewCount,
  reviews,
  shippingRules,
  checkoutUrl,
  checkoutLabel = 'Comprar no checkout seguro',
  whatsappUrl,
  whatsappLabel = 'Tirar dúvidas no WhatsApp',
  guaranteeText = 'Compra protegida e garantia de 7 dias para troca ou devolução.',
  className,
}: ExternalShowcaseTemplateProps) {
  return (
    <Region aria-label={`Vitrine do produto ${title}`} className={cn('w-full', className)}>
      <Stack space={8}>
        {/* Main Product Showcase */}
        <Article className="rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm sm:p-6">
          <Grid columns={1} space={6} className="lg:grid-cols-12 lg:items-start">
            <Box className="lg:col-span-5">
              <Card className="overflow-hidden">
                <Card.MediaFrame
                  topLeft={category ? <Badge tone="neutral">{category}</Badge> : undefined}
                  topRight={
                    badgeLabel ? (
                      <Badge tone="success" appearance="solid">
                        {badgeLabel}
                      </Badge>
                    ) : undefined
                  }
                  className="flex h-72 items-center justify-center bg-am-surface-muted"
                >
                  {imageSrc ? (
                    <Card.Media
                      src={imageSrc}
                      alt={title}
                      aspectRatio="auto"
                      className="h-full w-full"
                    />
                  ) : (
                    <Stack
                      space={2}
                      align="center"
                      justify="center"
                      className="p-6 text-center text-am-muted"
                    >
                      <ShieldCheck aria-hidden="true" className="size-12 text-am-primary" />
                      <Text variant="caption">Oferta verificada</Text>
                    </Stack>
                  )}
                </Card.MediaFrame>
              </Card>
            </Box>

            <Stack space={5} className="lg:col-span-7">
              <Stack space={2}>
                <Inline space={2} align="center" wrap>
                  <Rating
                    label={`Avaliação média ${ratingValue} de 5`}
                    hideLabel
                    value={ratingValue}
                    readOnly
                  />
                  <Text variant="caption" className="font-medium text-am-muted">
                    {ratingValue.toFixed(1)} ({reviewCount} avaliações verificadas)
                  </Text>
                </Inline>

                <Heading level={1} className="text-2xl font-bold text-am-foreground sm:text-3xl">
                  {title}
                </Heading>
                <Text className="text-base text-am-muted">{subtitle}</Text>
              </Stack>

              <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-4">
                <Stack space={1}>
                  {originalPrice ? (
                    <Text variant="caption" className="line-through text-am-muted">
                      De {originalPrice}
                    </Text>
                  ) : null}
                  <Text className="text-3xl font-bold text-am-foreground">{price}</Text>
                  {paymentNote ? (
                    <Text variant="caption" className="text-am-muted">
                      {paymentNote}
                    </Text>
                  ) : null}
                </Stack>
              </Box>

              <List className="space-y-2">
                {highlights.map((item) => (
                  <ListItem
                    key={item}
                    className="flex items-start gap-2 text-sm text-am-foreground"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-am-success"
                    />
                    <Span>{item}</Span>
                  </ListItem>
                ))}
              </List>

              <Inline space={3} wrap>
                <Link
                  href={checkoutUrl}
                  external
                  showExternalIcon={false}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-am-md bg-am-primary px-5 py-2.5 text-sm font-semibold text-am-primary-fg no-underline hover:bg-am-primary-hover"
                >
                  <Span>{checkoutLabel}</Span>
                  <ExternalLink aria-hidden="true" className="size-4" />
                </Link>

                {whatsappUrl ? (
                  <Link
                    href={whatsappUrl}
                    external
                    showExternalIcon={false}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-am-md border border-am-border bg-am-surface px-4 py-2.5 text-sm font-semibold text-am-foreground no-underline hover:bg-am-surface-muted"
                  >
                    <MessageCircle aria-hidden="true" className="size-4 text-am-primary" />
                    <Span>{whatsappLabel}</Span>
                  </Link>
                ) : null}
              </Inline>

              <Inline space={2} align="center" className="text-xs text-am-muted">
                <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-am-success" />
                <Span>{guaranteeText}</Span>
              </Inline>
            </Stack>
          </Grid>
        </Article>

        {/* Shipping Rules & Verified Social Proof */}
        <Grid columns={1} space={6} className="lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <Card.Content className="p-5">
              <Stack space={4}>
                <Inline space={2} align="center">
                  <Truck aria-hidden="true" className="size-5 text-am-primary" />
                  <Heading level={2} className="text-lg font-semibold text-am-foreground">
                    Regras de Frete e Envio
                  </Heading>
                </Inline>
                <List className="space-y-3">
                  {shippingRules.map((rule) => (
                    <ListItem
                      key={rule.id}
                      className="rounded-am-md border border-am-border bg-am-surface-muted p-3"
                    >
                      <Stack space={0.5}>
                        <Text className="text-sm font-semibold text-am-foreground">
                          {rule.title}
                        </Text>
                        <Text variant="caption" className="text-am-muted">
                          {rule.description}
                        </Text>
                      </Stack>
                    </ListItem>
                  ))}
                </List>
              </Stack>
            </Card.Content>
          </Card>

          <Card className="lg:col-span-7">
            <Card.Content className="p-5">
              <Stack space={4}>
                <Inline space={2} align="center" className="w-full justify-between" wrap>
                  <Heading level={2} className="text-lg font-semibold text-am-foreground">
                    Prova Social Verificada
                  </Heading>
                  <Badge tone="success">Compradores reais</Badge>
                </Inline>

                <Grid columns={1} space={3} className="sm:grid-cols-2">
                  {reviews.map((review) => (
                    <Article
                      key={review.id}
                      className="rounded-am-md border border-am-border bg-am-surface-muted p-3.5"
                    >
                      <Stack space={2}>
                        <Inline space={2} align="center" className="w-full justify-between">
                          <Rating
                            label={`Nota ${review.rating} de 5 por ${review.author}`}
                            hideLabel
                            value={review.rating}
                            readOnly
                          />
                          <Badge tone="primary">
                            {review.verifiedLabel ?? 'Compra verificada'}
                          </Badge>
                        </Inline>
                        <Text className="text-sm text-am-foreground">“{review.comment}”</Text>
                        <Text variant="caption" className="font-medium text-am-muted">
                          {review.author}
                          {review.city ? ` • ${review.city}` : ''}
                        </Text>
                      </Stack>
                    </Article>
                  ))}
                </Grid>
              </Stack>
            </Card.Content>
          </Card>
        </Grid>
      </Stack>
    </Region>
  )
}
