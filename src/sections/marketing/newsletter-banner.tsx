import { useState, type FormEvent } from 'react'
import { Button } from '../../components/button/button'
import { Checkbox } from '../../components/checkbox/checkbox'
import { Input } from '../../components/input/input'
import { cn } from '../../lib/cn'
import { Box, Heading, Text, Region, Stack } from '../../primitives'

export interface NewsletterBannerProps {
  /** Banner heading. */
  title: string
  /** Optional supporting copy. */
  description?: string
  /** Optional consent checkbox label. When provided, consent is required before submitting. */
  consentLabel?: string
  /** Submit button label. */
  submitLabel?: string
  /** Email input placeholder. */
  placeholder?: string
  /** Callback invoked with the submitted email address. */
  onSubmit?: (email: string) => void
  /** Optional class name for the outer section. */
  className?: string
}

/**
 * Newsletter subscription banner with email validation, optional consent checkbox,
 * and accessible submission feedback.
 */
export function NewsletterBanner({
  title,
  description,
  consentLabel,
  submitLabel = 'Inscrever-se',
  placeholder = 'seu@email.com',
  onSubmit,
  className,
}: NewsletterBannerProps) {
  const [email, setEmail] = useState('')
  const [consented, setConsented] = useState(false)
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null)
  const [error, setError] = useState<string | undefined>(undefined)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || !trimmed.includes('@')) {
      setError('Informe um e-mail válido.')
      return
    }
    if (consentLabel && !consented) {
      setError('Confirme o consentimento para continuar.')
      return
    }

    setError(undefined)
    onSubmit?.(trimmed)
    setSubmittedEmail(trimmed)
    setEmail('')
  }

  return (
    <Region className={cn('w-full py-10', className)}>
      <Box className="mx-auto max-w-5xl px-4 sm:px-6">
        <Box
          background="muted"
          radius="lg"
          border
          className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between"
        >
          <Stack space={2} className="max-w-lg">
            <Heading level={2} className="text-2xl font-bold tracking-tight text-am-foreground">
              {title}
            </Heading>
            {description ? (
              <Text variant="body-small" color="muted">
                {description}
              </Text>
            ) : null}
          </Stack>

          <form onSubmit={handleSubmit} className="flex w-full max-w-md flex-col gap-3">
            <Stack space={2} className="sm:flex-row sm:items-start">
              <Input
                label="E-mail"
                hideLabel
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (error) setError(undefined)
                }}
                placeholder={placeholder}
                error={error}
                containerClassName="flex-1"
                required
              />
              <Button type="submit" variant="primary" className="shrink-0">
                {submitLabel}
              </Button>
            </Stack>

            {consentLabel ? (
              <Checkbox
                label={consentLabel}
                checked={consented}
                onChange={(event) => {
                  setConsented(event.target.checked)
                  if (error) setError(undefined)
                }}
                required
              />
            ) : null}

            {submittedEmail ? (
              <Text role="status" color="success" className="text-xs font-medium">
                Inscrição confirmada para {submittedEmail}.
              </Text>
            ) : null}
          </form>
        </Box>
      </Box>
    </Region>
  )
}
