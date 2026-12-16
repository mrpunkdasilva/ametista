import { cva, type VariantProps } from 'class-variance-authority'
import { Check, Copy, Eye, EyeOff, RotateCw } from 'lucide-react'
import { type PointerEvent, useState } from 'react'
import { prefersReducedMotion } from '../../components/motion/presets'
import { cn } from '../../lib/cn'
import { Box, Inline, Text, Span, Stack } from '../../primitives'
import type { BankCardBrand, BankCardStatus, BankCardType } from './bank-card'

const bankCard3dVariants = cva(
  'relative h-56 w-full max-w-sm rounded-am-lg border p-6 shadow-am-md transition-[transform,box-shadow] duration-200 ease-out [transform-style:preserve-3d]',
  {
    variants: {
      variant: {
        primary: 'border-am-primary-active bg-am-primary text-am-primary-fg',
        dark: 'border-am-border bg-am-foreground text-am-background',
        gradient:
          'border-am-primary bg-gradient-to-br from-am-primary via-am-primary-hover to-am-foreground text-am-primary-fg',
        platinum:
          'border-am-border bg-gradient-to-br from-am-surface-muted via-am-surface to-am-secondary text-am-foreground',
      },
    },
    defaultVariants: {
      variant: 'gradient',
    },
  },
)

const brandLabels: Record<BankCardBrand, string> = {
  visa: 'VISA',
  mastercard: 'Mastercard',
  elo: 'elo',
}

export interface BankCard3DProps extends VariantProps<typeof bankCard3dVariants> {
  holderName: string
  last4: string
  fullNumber?: string
  expiry: string
  cvv?: string
  brand?: BankCardBrand
  type?: BankCardType
  status?: BankCardStatus
  onCopy?: (value: string) => void
  className?: string
}

/**
 * Interactive 3D perspective bank card with pointer tilt, glare sheen, and front/back flip for CVV.
 */
export function BankCard3D({
  holderName,
  last4,
  fullNumber,
  expiry,
  cvv = '321',
  brand = 'visa',
  type = 'Virtual',
  status = 'active',
  variant = 'gradient',
  onCopy,
  className,
}: BankCard3DProps) {
  const [revealed, setRevealed] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const [copied, setCopied] = useState(false)
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 })

  const maskedNumber = `•••• •••• •••• ${last4}`
  const displayNumber = revealed && fullNumber ? fullNumber : maskedNumber
  const isBlocked = status === 'blocked'

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion() || flipped) return
    const rect = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    const rotateY = (px - 0.5) * 18
    const rotateX = (0.5 - py) * 14
    setTilt({
      rotateX,
      rotateY,
      glareX: Math.round(px * 100),
      glareY: Math.round(py * 100),
    })
  }

  const handlePointerLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 })
  }

  const handleCopy = () => {
    const value = fullNumber ?? last4
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(value)
    }
    onCopy?.(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const controlButtonClass =
    'inline-flex size-8 cursor-pointer items-center justify-center rounded-am-sm transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus'

  return (
    <Box
      className={cn('w-full max-w-sm [perspective:1000px]', className)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <Box
        style={{
          transform: flipped
            ? 'rotateY(180deg)'
            : `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        }}
        className={cn(
          bankCard3dVariants({ variant }),
          isBlocked && 'opacity-75',
        )}
      >
        {/* Front Face */}
        <Box
          aria-hidden={flipped}
          className={cn(
            'absolute inset-0 flex flex-col justify-between p-6 [backface-visibility:hidden]',
            flipped && 'pointer-events-none',
          )}
        >
          <Box
            aria-hidden="true"
            style={{
              background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgb(255 255 255 / 22%), transparent 60%)`,
            }}
            className="pointer-events-none absolute inset-0 rounded-am-lg"
          />

          <Stack direction="row" align="start" justify="between" space={2} className="relative">
            <Inline space={2} wrap={false}>
              <Span className="rounded-am-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
                {type}
              </Span>
              {isBlocked ? (
                <Span className="rounded-am-full bg-am-danger px-2.5 py-0.5 text-xs font-semibold text-white">
                  Bloqueado
                </Span>
              ) : null}
            </Inline>
            <Span className="text-sm font-bold tracking-wider text-inherit">
              {brandLabels[brand]}
            </Span>
          </Stack>

          <Stack direction="row" align="center" justify="between" space={3} className="relative">
            <Text className="font-mono text-base font-semibold tracking-widest text-inherit sm:text-lg">
              {displayNumber}
            </Text>
            <Inline space={1} wrap={false}>
              <button
                type="button"
                aria-label={revealed ? 'Ocultar dados do cartão' : 'Exibir dados do cartão'}
                onClick={() => setRevealed((prev) => !prev)}
                className={controlButtonClass}
              >
                {revealed ? (
                  <EyeOff aria-hidden="true" className="size-4" />
                ) : (
                  <Eye aria-hidden="true" className="size-4" />
                )}
              </button>
              <button
                type="button"
                aria-label="Copiar número do cartão"
                onClick={handleCopy}
                className={controlButtonClass}
              >
                {copied ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : (
                  <Copy aria-hidden="true" className="size-4" />
                )}
              </button>
            </Inline>
          </Stack>

          <Stack direction="row" align="end" justify="between" space={4} className="relative text-xs">
            <Box className="min-w-0">
              <Text className="text-xs uppercase text-inherit opacity-70">
                Titular
              </Text>
              <Text truncate className="text-sm font-semibold text-inherit">
                {holderName}
              </Text>
            </Box>
            <Box>
              <Text className="text-xs uppercase text-inherit opacity-70">
                Validade
              </Text>
              <Text className="text-sm font-semibold text-inherit">
                {expiry}
              </Text>
            </Box>
            <button
              type="button"
              aria-label="Virar cartão para ver CVV"
              onClick={() => setFlipped(true)}
              className={controlButtonClass}
            >
              <RotateCw aria-hidden="true" className="size-4" />
            </button>
          </Stack>
        </Box>

        {/* Back Face */}
        <Box
          aria-hidden={!flipped}
          className={cn(
            'absolute inset-0 flex flex-col justify-between p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]',
            !flipped && 'pointer-events-none',
          )}
        >
          <Box className="-mx-6 mt-2 h-10 bg-black/50" />

          <Stack
            direction="row"
            align="center"
            justify="between"
            space={3}
            className="rounded-am-sm bg-white/15 px-3 py-2"
          >
            <Span className="text-xs uppercase text-inherit opacity-80">
              Código de segurança (CVV)
            </Span>
            <Span className="font-mono text-sm font-bold tracking-widest text-inherit">
              {revealed ? cvv : '•••'}
            </Span>
          </Stack>

          <Stack direction="row" align="center" justify="between" className="text-xs">
            <Span className="text-xs text-inherit opacity-75">
              {brandLabels[brand]} • {type}
            </Span>
            <button
              type="button"
              aria-label="Voltar para a frente do cartão"
              onClick={() => setFlipped(false)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-am-sm px-2.5 py-1.5 font-medium transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
            >
              <RotateCw aria-hidden="true" className="size-3.5" />
              <Span className="text-xs font-medium text-inherit">
                Frente
              </Span>
            </button>
          </Stack>
        </Box>
      </Box>
    </Box>
  )
}
