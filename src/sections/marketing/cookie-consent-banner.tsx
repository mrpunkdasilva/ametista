import { useState } from 'react'
import { Button } from '../../components/button/button'
import { Switch } from '../../components/switch/switch'
import { cn } from '../../lib/cn'
import { Box, Heading, Inline, Text, Region, Stack } from '../../primitives'

export interface CookiePreferences {
  analytics: boolean
  marketing: boolean
}

export interface CookieConsentBannerProps {
  /** Optional banner heading. */
  title?: string
  /** Explanation of how cookies are used. */
  description: string
  /** Callback invoked when the user accepts all cookies. */
  onAcceptAll?: () => void
  /** Callback invoked when the user rejects optional cookies. */
  onRejectOptional?: () => void
  /** Callback invoked when the user saves custom preferences. */
  onSavePreferences?: (prefs: CookiePreferences) => void
  /** Optional class name for the outer container. */
  className?: string
}

/**
 * Cookie consent banner with quick accept/reject actions and expandable
 * granular preference switches.
 */
export function CookieConsentBanner({
  title = 'Preferências de cookies',
  description,
  onAcceptAll,
  onRejectOptional,
  onSavePreferences,
  className,
}: CookieConsentBannerProps) {
  const [customizing, setCustomizing] = useState(false)
  const [analytics, setAnalytics] = useState(true)
  const [marketing, setMarketing] = useState(false)

  return (
    <Region
      aria-label={title}
      padding={6}
      background="surface"
      radius="lg"
      border
      className={cn('w-full text-am-foreground shadow-am-md', className)}
    >
      <Stack space={4} className="lg:flex-row lg:items-center lg:justify-between">
        <Stack space={1.5} className="max-w-2xl">
          <Heading level={2} className="text-base font-bold text-am-foreground">
            {title}
          </Heading>
          <Text variant="body-small" color="muted">
            {description}
          </Text>
        </Stack>

        <Inline space={2.5}>
          <Button
            variant="tertiary"
            size="sm"
            aria-expanded={customizing}
            onClick={() => setCustomizing((prev) => !prev)}
          >
            Personalizar
          </Button>
          <Button variant="secondary" size="sm" onClick={onRejectOptional}>
            Rejeitar opcionais
          </Button>
          <Button variant="primary" size="sm" onClick={onAcceptAll}>
            Aceitar todos
          </Button>
        </Inline>
      </Stack>

      {customizing ? (
        <Stack space={4} className="mt-5 border-t border-am-border pt-4">
          <Box className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Switch
              label="Cookies essenciais"
              hint="Necessários para o funcionamento básico."
              checked
              disabled
              onChange={() => {}}
            />
            <Switch
              label="Cookies de analytics"
              hint="Ajudam a entender o uso da plataforma."
              checked={analytics}
              onChange={(event) => setAnalytics(event.target.checked)}
            />
            <Switch
              label="Cookies de marketing"
              hint="Utilizados para comunicações relevantes."
              checked={marketing}
              onChange={(event) => setMarketing(event.target.checked)}
            />
          </Box>

          <Stack direction="row" justify="end">
            <Button
              variant="primary"
              size="sm"
              onClick={() => onSavePreferences?.({ analytics, marketing })}
            >
              Salvar preferências
            </Button>
          </Stack>
        </Stack>
      ) : null}
    </Region>
  )
}
