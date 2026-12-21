import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

const priceTagVariants = cva('inline-flex flex-col gap-0.5 text-am-foreground', {
  variants: {
    size: {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg',
    },
  },
  defaultVariants: {
    size: 'md',
  },
})

const currentPriceVariants = cva('font-bold tracking-tight text-am-foreground tabular-nums', {
  variants: {
    size: {
      sm: 'text-base',
      md: 'text-xl',
      lg: 'text-2xl',
    },
  },
  defaultVariants: {
    size: 'md',
  },
})

const originalPriceVariants = cva('text-am-muted line-through tabular-nums', {
  variants: {
    size: {
      sm: 'text-xs',
      md: 'text-sm',
      lg: 'text-base',
    },
  },
  defaultVariants: {
    size: 'md',
  },
})

const discountBadgeVariants = cva(
  'inline-flex items-center rounded-am-full px-2 py-0.5 text-xs font-semibold tabular-nums',
  {
    variants: {
      tone: {
        success: 'bg-am-success-surface text-am-success',
        danger: 'bg-am-danger-surface text-am-danger',
        primary: 'bg-am-secondary text-am-secondary-fg',
      },
    },
    defaultVariants: {
      tone: 'success',
    },
  },
)

export interface FormatPriceOptions {
  /** BCP 47 locale tag (defaults to `'pt-BR'`). */
  locale?: string
  /** ISO 4217 currency code (defaults to `'BRL'`). */
  currency?: string
  /** Minimum fraction digits passed to `Intl.NumberFormat`. */
  minimumFractionDigits?: number
  /** Maximum fraction digits passed to `Intl.NumberFormat`. */
  maximumFractionDigits?: number
}

/** Formats a numeric monetary amount using `Intl.NumberFormat` with normalized spacing. */
export function formatPrice(
  amount: number,
  {
    locale = 'pt-BR',
    currency = 'BRL',
    minimumFractionDigits = 2,
    maximumFractionDigits = 2,
  }: FormatPriceOptions = {},
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits,
    maximumFractionDigits,
  })
    .format(amount)
    .replace(/\u00A0/g, ' ')
}

export interface PriceTagProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, VariantProps<typeof priceTagVariants> {
  /** Current (or promotional) numeric price. */
  price: number
  /** Optional original price displayed with strikethrough when greater than `price`. */
  originalPrice?: number
  /** BCP 47 locale tag used for formatting (defaults to `'pt-BR'`). */
  locale?: string
  /** ISO 4217 currency code (defaults to `'BRL'`). */
  currency?: string
  /** Minimum fraction digits passed to `Intl.NumberFormat`. */
  minimumFractionDigits?: number
  /** Maximum fraction digits passed to `Intl.NumberFormat`. */
  maximumFractionDigits?: number
  /** Shows an automatic or custom discount badge when `originalPrice > price`. */
  showDiscount?: boolean
  /** Custom discount badge label (overrides the calculated percentage). */
  discountLabel?: string
  /** Visual tone for the discount badge. */
  discountTone?: 'success' | 'danger' | 'primary'
  /** Layout arrangement between original price and current price. */
  orientation?: 'inline' | 'stacked'
  /** Optional leading qualifier (e.g. `'From'`). */
  prefix?: string
  /** Optional trailing unit/period qualifier (e.g. `'/month'`). */
  suffix?: string
  /** Optional secondary installment or billing note below the price. */
  installmentText?: string
  /** Optional label displayed instead of formatted zero when `price === 0`. */
  freeLabel?: string
  /** Screen-reader prefix announced before the strikethrough original price. */
  originalPriceSrPrefix?: string
  /** Screen-reader prefix announced before the current price when discounted. */
  currentPriceSrPrefix?: string
  /** Screen-reader prefix announced before the discount badge. */
  discountSrPrefix?: string
}

/**
 * Accessible price display supporting localized currency formatting, discount badges,
 * and explicit screen-reader semantics for strikethrough compare-at prices.
 */
export function PriceTag({
  price,
  originalPrice,
  locale = 'pt-BR',
  currency = 'BRL',
  minimumFractionDigits = 2,
  maximumFractionDigits = 2,
  showDiscount = true,
  discountLabel,
  discountTone = 'success',
  orientation = 'inline',
  size = 'md',
  prefix,
  suffix,
  installmentText,
  freeLabel,
  originalPriceSrPrefix = 'Original price:',
  currentPriceSrPrefix = 'Current price:',
  discountSrPrefix = 'Discount:',
  className,
  ...props
}: PriceTagProps) {
  const formatOptions: FormatPriceOptions = {
    locale,
    currency,
    minimumFractionDigits,
    maximumFractionDigits,
  }

  const hasDiscount = originalPrice !== undefined && originalPrice > price
  const computedPercentage = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0

  const resolvedDiscountText =
    discountLabel ?? (hasDiscount && computedPercentage > 0 ? `-${computedPercentage}%` : null)

  const formattedCurrent = price === 0 && freeLabel ? freeLabel : formatPrice(price, formatOptions)
  const formattedOriginal =
    hasDiscount && originalPrice !== undefined ? formatPrice(originalPrice, formatOptions) : null

  return (
    <div className={cn(priceTagVariants({ size }), className)} {...props}>
      <div
        className={cn(
          'flex flex-wrap gap-x-2 gap-y-1',
          orientation === 'stacked' ? 'flex-col items-start' : 'items-baseline',
        )}
      >
        {hasDiscount && formattedOriginal ? (
          <del className={originalPriceVariants({ size })}>
            <VisuallyHidden>{originalPriceSrPrefix} </VisuallyHidden>
            {formattedOriginal}
          </del>
        ) : null}

        <div className="inline-flex flex-wrap items-baseline gap-1.5">
          {prefix ? <span className="text-xs font-medium text-am-muted">{prefix}</span> : null}
          <span className={currentPriceVariants({ size })}>
            {hasDiscount ? <VisuallyHidden>{currentPriceSrPrefix} </VisuallyHidden> : null}
            {formattedCurrent}
          </span>
          {suffix ? <span className="text-xs font-medium text-am-muted">{suffix}</span> : null}

          {showDiscount && hasDiscount && resolvedDiscountText ? (
            <span className={discountBadgeVariants({ tone: discountTone })}>
              <VisuallyHidden>{discountSrPrefix} </VisuallyHidden>
              {resolvedDiscountText}
            </span>
          ) : null}
        </div>
      </div>

      {installmentText ? <p className="m-0 text-xs text-am-muted">{installmentText}</p> : null}
    </div>
  )
}
