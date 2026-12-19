import { CheckIcon, CopyIcon } from '../icon'
import { useClipboard } from '../../hooks'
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
  const { copied, copy } = useClipboard({ resetAfterMs: resetDelay })

  return (
    <Span className="inline-flex items-center">
      <Button
        variant={variant}
        size={size}
        onClick={() => void copy(value)}
        className={className}
        startIcon={
          copied ? (
            <CheckIcon
              aria-hidden="true"
              className={variant === 'primary' ? 'size-4' : 'size-4 text-am-success'}
            />
          ) : (
            <CopyIcon aria-hidden="true" className="size-4" />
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
