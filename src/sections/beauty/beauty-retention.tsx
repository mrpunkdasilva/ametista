import { Award, Check, Gift, MessageSquare, ShoppingBag, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { Input } from '../../components/input/input'
import { Progress } from '../../components/progress/progress'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Rating } from '../../components/rating/rating'
import { Select, type SelectOption } from '../../components/select/select'
import { Switch } from '../../components/switch/switch'
import { Textarea } from '../../components/textarea/textarea'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, List, ListItem, Region, Span, Stack, Text } from '../../primitives'

export interface SubscriptionClubPlan {
  id: string
  name: string
  priceLabel: string
  creditsLabel: string
  benefits: readonly string[]
  highlighted?: boolean
}

export interface HomeCareProduct {
  id: string
  name: string
  recommendedFor: string
  priceLabel: string
}

export interface BeautyReview {
  id: string
  author: string
  serviceName: string
  punctuality: number
  hygiene: number
  result: number
  service: number
  comment: string
  studioReply?: string
  hasPhoto?: boolean
}

export interface BeautyRetentionProps {
  /** Subscription club plans for comparison. */
  plans: readonly SubscriptionClubPlan[]
  /** Current loyalty visits completed. */
  loyaltyCompleted?: number
  /** Target visits for loyalty reward. */
  loyaltyTotal?: number
  /** Loyalty reward description. */
  loyaltyRewardLabel?: string
  /** Recommended home-care products. */
  homeCareProducts: readonly HomeCareProduct[]
  /** Verified multi-criteria reviews. */
  reviews: readonly BeautyReview[]
  /** Callback when a subscription plan is chosen. */
  onSelectPlan?: (planId: string) => void
  /** Callback when a home-care product is added. */
  onAddHomeCare?: (productId: string, pickupOnVisit: boolean) => void
  /** Callback when a new multi-criteria review is submitted. */
  onSubmitReview?: (review: Omit<BeautyReview, 'id' | 'author' | 'serviceName'>) => void
  className?: string
}

const GIFT_PRESETS: readonly SelectOption[] = [
  { label: '$50 Digital Gift Card', value: '50' },
  { label: '$100 Digital Gift Card', value: '100' },
  { label: 'Day Spa Experience ($180)', value: 'day-spa' },
  { label: 'Beard & Craft Beer Combo ($65)', value: 'beard-combo' },
]

/**
 * Beauty retention suite featuring a Digital Gift Card generator with CopyButton,
 * subscription club comparison + loyalty progress card, Home Care cross-sell,
 * and verified multi-criteria reviews.
 */
export function BeautyRetention({
  plans,
  loyaltyCompleted = 9,
  loyaltyTotal = 10,
  loyaltyRewardLabel = 'Next visit: Complimentary Hydration Treatment',
  homeCareProducts,
  reviews,
  onSelectPlan,
  onAddHomeCare,
  onSubmitReview,
  className,
}: BeautyRetentionProps) {
  // Gift Card state
  const [giftPreset, setGiftPreset] = useState('100')
  const [recipientName, setRecipientName] = useState('')
  const [dedication, setDedication] = useState('')
  const [giftGenerated, setGiftGenerated] = useState(false)

  // Home Care state
  const [pickupOnVisit, setPickupOnVisit] = useState(true)
  const [addedProducts, setAddedProducts] = useState<string[]>([])

  // Review state
  const [punctuality, setPunctuality] = useState(5)
  const [hygiene, setHygiene] = useState(5)
  const [result, setResult] = useState(5)
  const [service, setService] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewSubmitted, setReviewSubmitted] = useState(false)

  const generatedGiftCode = `AMETISTA-${giftPreset.toUpperCase()}-2026`

  return (
    <Region aria-label="Gift cards, loyalty, home care, and reviews" className={cn('w-full', className)}>
      <Stack space={8}>
        {/* Gift Card & Loyalty */}
        <Grid columns={{ mobile: 1, desktop: 2 }} space={6}>
          <Card variant="elevated">
            <Card.Content className="p-5 sm:p-6">
              <Stack space={4}>
                <Inline space={2} align="center">
                  <Gift aria-hidden="true" className="size-5 text-am-primary" />
                  <Heading level={2} className="text-lg font-semibold text-am-foreground">
                    Digital Gift Card Generator
                  </Heading>
                </Inline>

                <Select
                  label="Gift value or experience"
                  options={GIFT_PRESETS}
                  value={giftPreset}
                  onValueChange={(val) => setGiftPreset(val ?? '100')}
                />

                <Input
                  label="Recipient name"
                  placeholder="e.g. Camila Rocha"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                />

                <Textarea
                  label="Dedication message"
                  placeholder="Enjoy a relaxing self-care day!"
                  value={dedication}
                  onChange={(e) => setDedication(e.target.value)}
                />

                <Button
                  variant="primary"
                  onClick={() => setGiftGenerated(true)}
                  startIcon={<Sparkles aria-hidden="true" className="size-4" />}
                >
                  Generate Gift Card
                </Button>

                {giftGenerated ? (
                  <Box className="rounded-am-md border border-am-primary/30 bg-am-surface-muted p-4">
                    <Stack space={2}>
                      <Inline space={2} align="center" wrap className="w-full justify-between">
                        <Text variant="body-small" className="font-semibold text-am-foreground">
                          For: {recipientName || 'Special Guest'}
                        </Text>
                        <Badge tone="success" appearance="solid">
                          Ready to send
                        </Badge>
                      </Inline>
                      {dedication ? (
                        <Text variant="caption" color="muted">
                          &ldquo;{dedication}&rdquo;
                        </Text>
                      ) : null}
                      <Inline space={2} align="center" wrap className="w-full justify-between">
                        <Span className="font-mono text-sm font-bold text-am-primary">
                          {generatedGiftCode}
                        </Span>
                        <CopyButton value={generatedGiftCode} label="Copy gift code" />
                      </Inline>
                    </Stack>
                  </Box>
                ) : null}
              </Stack>
            </Card.Content>
          </Card>

          <Card variant="elevated">
            <Card.Content className="p-5 sm:p-6">
              <Stack space={4}>
                <Inline space={2} align="center" className="w-full justify-between">
                  <Inline space={2} align="center">
                    <Award aria-hidden="true" className="size-5 text-am-primary" />
                    <Heading level={2} className="text-lg font-semibold text-am-foreground">
                      Loyalty Card
                    </Heading>
                  </Inline>
                  <Badge tone="primary">
                    {loyaltyCompleted} of {loyaltyTotal} visits
                  </Badge>
                </Inline>

                <Progress
                  label="Loyalty visits progress"
                  value={loyaltyCompleted}
                  max={loyaltyTotal}
                  showValue
                />

                <Text variant="body-small" color="muted">
                  {loyaltyRewardLabel}
                </Text>

                <Inline space={2} wrap>
                  {Array.from({ length: loyaltyTotal }, (_, index) => {
                    const stamped = index < loyaltyCompleted
                    return (
                      <Badge
                        key={index}
                        tone={stamped ? 'success' : 'neutral'}
                        appearance={stamped ? 'solid' : 'soft'}
                      >
                        {stamped ? `#${index + 1} ✓` : `#${index + 1}`}
                      </Badge>
                    )
                  })}
                </Inline>
              </Stack>
            </Card.Content>
          </Card>
        </Grid>

        {/* Subscription Clubs */}
        <Stack space={3}>
          <Heading level={2} className="text-lg font-semibold text-am-foreground">
            Subscription Clubs Comparison
          </Heading>
          <Grid columns={{ mobile: 1, desktop: 3 }} space={4}>
            {plans.map((plan) => (
              <Card
                key={plan.id}
                variant={plan.highlighted ? 'outlined' : 'elevated'}
                className={cn(
                  'justify-between',
                  plan.highlighted && 'border-am-primary ring-1 ring-am-primary/20',
                )}
              >
                <Card.Content className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <Stack space={3}>
                    <Inline space={2} align="center" className="w-full justify-between">
                      <Heading level={3} className="text-base font-semibold text-am-foreground">
                        {plan.name}
                      </Heading>
                      {plan.highlighted ? (
                        <Badge tone="primary" appearance="solid">
                          Popular
                        </Badge>
                      ) : null}
                    </Inline>
                    <Text className="text-2xl font-bold text-am-foreground">
                      {plan.priceLabel}
                    </Text>
                    <Badge tone="neutral">{plan.creditsLabel}</Badge>
                    <List className="space-y-1.5 text-sm">
                      {plan.benefits.map((benefit) => (
                        <ListItem key={benefit} className="flex items-start gap-2">
                          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-am-success" />
                          <Span className="text-am-muted">{benefit}</Span>
                        </ListItem>
                      ))}
                    </List>
                  </Stack>

                  <Button
                    variant={plan.highlighted ? 'primary' : 'secondary'}
                    className="w-full"
                    onClick={() => onSelectPlan?.(plan.id)}
                  >
                    Join {plan.name}
                  </Button>
                </Card.Content>
              </Card>
            ))}
          </Grid>
        </Stack>

        {/* Home Care Cross-sell */}
        <Card variant="elevated">
          <Card.Content className="p-5 sm:p-6">
            <Stack space={4}>
              <Box className="flex flex-wrap items-center justify-between gap-3">
                <Inline space={2} align="center">
                  <ShoppingBag aria-hidden="true" className="size-5 text-am-primary" />
                  <Heading level={2} className="text-lg font-semibold text-am-foreground">
                    Recommended Home Care
                  </Heading>
                </Inline>

                <Switch
                  label="Pick up on appointment day (free)"
                  checked={pickupOnVisit}
                  onChange={(e) => setPickupOnVisit(e.target.checked)}
                />
              </Box>

              <Grid columns={{ mobile: 1, desktop: 3 }} space={4}>
                {homeCareProducts.map((product) => {
                  const isAdded = addedProducts.includes(product.id)
                  return (
                    <Card key={product.id} variant="outlined" className="justify-between">
                      <Card.Content className="flex flex-1 flex-col justify-between gap-3 p-4">
                        <Stack space={1}>
                          <Heading level={3} className="text-sm font-semibold text-am-foreground">
                            {product.name}
                          </Heading>
                          <Text variant="caption" color="muted">
                            {product.recommendedFor}
                          </Text>
                        </Stack>

                        <Box className="flex items-center justify-between gap-2 border-t border-am-border pt-3">
                          <Span className="font-bold text-am-foreground">
                            {product.priceLabel}
                          </Span>
                          <Button
                            size="sm"
                            variant={isAdded ? 'secondary' : 'primary'}
                            aria-pressed={isAdded}
                            onClick={() => {
                              setAddedProducts((prev) =>
                                prev.includes(product.id) ? prev : [...prev, product.id],
                              )
                              onAddHomeCare?.(product.id, pickupOnVisit)
                            }}
                          >
                            {isAdded ? 'Added' : 'Add to booking'}
                          </Button>
                        </Box>
                      </Card.Content>
                    </Card>
                  )
                })}
              </Grid>
            </Stack>
          </Card.Content>
        </Card>

        {/* Verified Multi-Criteria Reviews */}
        <Card variant="elevated">
          <Card.Content className="p-5 sm:p-6">
            <Stack space={5}>
              <Inline space={2} align="center">
                <MessageSquare aria-hidden="true" className="size-5 text-am-primary" />
                <Heading level={2} className="text-lg font-semibold text-am-foreground">
                  Verified Multi-Criteria Reviews
                </Heading>
              </Inline>

              <Grid columns={{ mobile: 1, desktop: 2 }} space={6}>
                <Stack space={3}>
                  {reviews.map((review) => (
                    <Card key={review.id} variant="outlined">
                      <Card.Content className="p-4">
                        <Stack space={2.5}>
                          <Inline space={2} align="center" wrap className="w-full justify-between">
                            <Stack space={0}>
                              <Span className="text-sm font-semibold text-am-foreground">
                                {review.author}
                              </Span>
                              <Span className="text-xs text-am-muted">
                                {review.serviceName}
                              </Span>
                            </Stack>
                            <Inline space={1.5}>
                              <Badge tone="success" appearance="soft">
                                Verified Visit
                              </Badge>
                              {review.hasPhoto ? (
                                <Badge tone="neutral">Result Photo</Badge>
                              ) : null}
                            </Inline>
                          </Inline>

                          <Grid columns={{ mobile: 2, tablet: 4 }} space={2} className="text-xs">
                            <Span className="text-am-muted">Punctuality: {review.punctuality}/5</Span>
                            <Span className="text-am-muted">Hygiene: {review.hygiene}/5</Span>
                            <Span className="text-am-muted">Result: {review.result}/5</Span>
                            <Span className="text-am-muted">Service: {review.service}/5</Span>
                          </Grid>

                          <Text variant="body-small">{review.comment}</Text>

                          {review.studioReply ? (
                            <Box className="rounded-am-sm bg-am-surface-muted p-2.5">
                              <Text variant="caption" color="muted">
                                Studio reply: {review.studioReply}
                              </Text>
                            </Box>
                          ) : null}
                        </Stack>
                      </Card.Content>
                    </Card>
                  ))}
                </Stack>

                <Card variant="filled">
                  <Card.Content className="p-4">
                    <Stack space={3}>
                      <Heading level={3} className="text-base font-semibold text-am-foreground">
                        Leave Post-Session Feedback
                      </Heading>

                      <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
                        <Rating label="Punctuality" value={punctuality} onChange={setPunctuality} />
                        <Rating label="Hygiene" value={hygiene} onChange={setHygiene} />
                        <Rating label="Result" value={result} onChange={setResult} />
                        <Rating label="Service" value={service} onChange={setService} />
                      </Grid>

                      <Textarea
                        label="Your experience"
                        placeholder="Share how your session went..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                      />

                      <RadioGroup
                        label="Delivery preference for review badge"
                        orientation="horizontal"
                        defaultValue="public"
                        options={[
                          { label: 'Show my name', value: 'public' },
                          { label: 'Initials only', value: 'initials' },
                        ]}
                      />

                      <Button
                        variant="primary"
                        disabled={!reviewComment.trim()}
                        onClick={() => {
                          onSubmitReview?.({
                            punctuality,
                            hygiene,
                            result,
                            service,
                            comment: reviewComment,
                          })
                          setReviewSubmitted(true)
                        }}
                      >
                        Submit Verified Review
                      </Button>

                      {reviewSubmitted ? (
                        <Alert
                          tone="success"
                          title="Thank you for your feedback"
                        >
                          Your multi-criteria review has been recorded.
                        </Alert>
                      ) : null}
                    </Stack>
                  </Card.Content>
                </Card>
              </Grid>
            </Stack>
          </Card.Content>
        </Card>
      </Stack>
    </Region>
  )
}
