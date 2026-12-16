import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Span, VisuallyHidden } from '../../primitives'
import { Button } from '../button/button'

export interface CopyButtonProps {
  /** Text value written to the clipboard when clicked. */
  value: string
  /** Button label shown before copying. */
  label?: string
  /** Button label shown temporarily after copying. */
  copiedLabel?: string
  /** Visual variant inherited from Button. */
  variant?: 'primary' | 'secondary' | 'tertiary'
  /** Size variant inherited from Button. */
  size?: 'sm' | 'md'
  /** Duration in milliseconds before resetting the copied state. */
  resetDelay?: number
  className?: string
}

export function CopyButton({
  value,
  label = 'Copiar',
  copiedLabel = 'Copiado',
  variant = 'secondary',
  size = 'sm',
  resetDelay = 2000,
  className,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(value)
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }

    setCopied(true)
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    timeoutRef.current = setTimeout(() => {
      setCopied(false)
    }, resetDelay)
  }

  return (
    <Span className="inline-flex items-center">
      <Button
        variant={variant}
        size={size}
        onClick={handleCopy}
        className={className}
        startIcon={
          copied ? (
            <Check
              aria-hidden="true"
              className={variant === 'primary' ? 'size-4' : 'size-4 text-am-success'}
            />
          ) : (
            <Copy aria-hidden="true" className="size-4" />
          )
        }
      >
        {copied ? copiedLabel : label}
      </Button>
      <VisuallyHidden role="status">
        {copied ? copiedLabel : ''}
      </VisuallyHidden>
    </Span>
  )
}
