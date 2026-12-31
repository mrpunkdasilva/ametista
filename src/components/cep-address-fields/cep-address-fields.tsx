import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import { useControllableState } from '../../hooks/use-controllable-state'
import { Box, Grid, Inline, Span, Stack, Text } from '../../primitives'
import { Button } from '../button/button'
import { Input } from '../input/input'
import { MaskedInput } from '../masked-input/masked-input'

export interface CepAddressValue {
  cep: string
  street: string
  number: string
  complement: string
  neighborhood: string
  city: string
  state: string
}

export interface CepAddressResult {
  street: string
  neighborhood: string
  city: string
  state: string
  complement?: string
}

export type CepLookupFn = (
  cepDigits: string,
  signal: AbortSignal,
) => Promise<CepAddressResult | null>

export interface ViaCepLookupOptions {
  timeoutMs?: number
}

interface ViaCepPayload {
  erro?: boolean
  logradouro?: string
  bairro?: string
  localidade?: string
  uf?: string
  complemento?: string
}

/**
 * Optional ViaCEP lookup adapter following ADR-004 (injectable, timeout-safe, zero persistence).
 */
export function createViaCepLookup({ timeoutMs = 6000 }: ViaCepLookupOptions = {}): CepLookupFn {
  return async (cepDigits: string, signal: AbortSignal) => {
    const digits = cepDigits.replace(/\D/g, '')
    if (digits.length !== 8) {
      return null
    }

    const controller = new AbortController()
    if (signal.aborted) {
      controller.abort()
      throw new Error('CEP lookup aborted')
    }
    const onAbort = () => controller.abort()
    signal.addEventListener('abort', onAbort, { once: true })
    const timer = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
        signal: controller.signal,
      })
      if (!response.ok) {
        throw new Error(`ViaCEP HTTP ${response.status}`)
      }
      const data = (await response.json()) as ViaCepPayload
      if (data.erro) {
        return null
      }
      return {
        street: data.logradouro ?? '',
        neighborhood: data.bairro ?? '',
        city: data.localidade ?? '',
        state: data.uf ?? '',
        complement: data.complemento || undefined,
      }
    } finally {
      clearTimeout(timer)
      signal.removeEventListener('abort', onAbort)
    }
  }
}

export const lookupViaCep: CepLookupFn = createViaCepLookup()

export const EMPTY_CEP_ADDRESS: CepAddressValue = {
  cep: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
}

export interface CepAddressFieldsProps {
  /** Controlled address value. */
  value?: CepAddressValue
  /** Initial address value for uncontrolled usage. */
  defaultValue?: CepAddressValue
  /** Called whenever any address field changes. */
  onChange?: (next: CepAddressValue) => void
  /** Injectable CEP lookup strategy (e.g. `lookupViaCep` or a custom BFF call). */
  onLookupCep?: CepLookupFn
  /** Shows a compact summary with an "Alterar" toggle when street or city is already filled. */
  compact?: boolean
  /** Disables all address inputs. */
  disabled?: boolean
  /** Marks core fields as required. */
  required?: boolean
  className?: string
}

/**
 * Brazilian address field group with masked CEP input, injectable lookup (e.g. ViaCEP),
 * accessible fallback messages on failure, and optional compact editable summary mode.
 */
export function CepAddressFields({
  value,
  defaultValue = EMPTY_CEP_ADDRESS,
  onChange,
  onLookupCep,
  compact = false,
  disabled = false,
  required = false,
  className,
}: CepAddressFieldsProps) {
  const [address, setAddress] = useControllableState<CepAddressValue>({
    value,
    defaultValue,
    onChange,
  })
  const [status, setStatus] = useState<'idle' | 'loading' | 'not-found' | 'error'>('idle')
  const [editing, setEditing] = useState(
    () =>
      !compact || (!defaultValue.street && !defaultValue.city && !value?.street && !value?.city),
  )
  const abortRef = useRef<AbortController | null>(null)
  const lastLookedUpRef = useRef<string>('')
  const addressRef = useRef(address)
  addressRef.current = address

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  const updateField = <K extends keyof CepAddressValue>(
    field: K,
    fieldValue: CepAddressValue[K],
  ) => {
    setAddress({ ...addressRef.current, [field]: fieldValue })
  }

  const handleCepChange = (masked: string, raw: string) => {
    const digits = raw.replace(/\D/g, '')
    const next = { ...addressRef.current, cep: masked }
    setAddress(next)

    if (!onLookupCep || digits.length < 8) {
      abortRef.current?.abort()
      lastLookedUpRef.current = ''
      if (status !== 'idle') {
        setStatus('idle')
      }
      return
    }

    if (digits === lastLookedUpRef.current) {
      return
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    lastLookedUpRef.current = digits
    setStatus('loading')

    onLookupCep(digits, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return
        if (!result) {
          setStatus('not-found')
          return
        }
        setAddress({
          ...addressRef.current,
          cep: masked,
          street: result.street,
          neighborhood: result.neighborhood,
          city: result.city,
          state: result.state,
          complement: result.complement ?? addressRef.current.complement,
        })
        setStatus('idle')
      })
      .catch(() => {
        if (controller.signal.aborted) return
        lastLookedUpRef.current = ''
        setStatus('error')
      })
  }

  const hasSummary = Boolean(address.street || address.city)

  if (compact && !editing && hasSummary) {
    const line1 = [address.street, address.number].filter(Boolean).join(', ')
    const line2 = [
      address.neighborhood,
      address.city && address.state ? `${address.city} - ${address.state}` : address.city,
      address.cep,
    ]
      .filter(Boolean)
      .join(' • ')

    return (
      <Box
        data-testid="cep-address-compact"
        className={cn('rounded-am-md border border-am-border bg-am-surface p-3.5', className)}
      >
        <Inline justify="between" align="start" wrap={false} className="gap-3">
          <Stack space={0.5} className="min-w-0">
            <Text variant="body-small" className="font-semibold text-am-foreground">
              {line1 || address.cep}
            </Text>
            {line2 ? (
              <Text variant="caption" color="muted">
                {line2}
              </Text>
            ) : null}
          </Stack>
          <Button
            type="button"
            variant="tertiary"
            size="sm"
            disabled={disabled}
            onClick={() => setEditing(true)}
            className="shrink-0"
          >
            Alterar
          </Button>
        </Inline>
      </Box>
    )
  }

  return (
    <Stack space={3} className={className}>
      <Box className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MaskedInput
          mask="cep"
          label="CEP"
          placeholder="00000-000"
          value={address.cep}
          disabled={disabled}
          required={required}
          onValueChange={handleCepChange}
        />
        <Box className="sm:col-span-2 flex items-end pb-1">
          <Span aria-live="polite" className="text-xs text-am-muted">
            {status === 'loading' ? 'Buscando endereço...' : null}
            {status === 'not-found' ? 'CEP não encontrado. Preencha o endereço manualmente.' : null}
            {status === 'error'
              ? 'Não foi possível consultar o CEP agora. Preencha manualmente.'
              : null}
          </Span>
        </Box>
      </Box>

      <Grid className="grid-cols-1 gap-3 sm:grid-cols-4">
        <Box className="sm:col-span-3">
          <Input
            label="Logradouro"
            value={address.street}
            disabled={disabled}
            required={required}
            onChange={(event) => updateField('street', event.target.value)}
          />
        </Box>
        <Input
          label="Número"
          value={address.number}
          disabled={disabled}
          required={required}
          onChange={(event) => updateField('number', event.target.value)}
        />
      </Grid>

      <Grid className="grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          label="Complemento"
          value={address.complement}
          disabled={disabled}
          onChange={(event) => updateField('complement', event.target.value)}
        />
        <Input
          label="Bairro"
          value={address.neighborhood}
          disabled={disabled}
          required={required}
          onChange={(event) => updateField('neighborhood', event.target.value)}
        />
      </Grid>

      <Grid className="grid-cols-1 gap-3 sm:grid-cols-4">
        <Box className="sm:col-span-3">
          <Input
            label="Cidade"
            value={address.city}
            disabled={disabled}
            required={required}
            onChange={(event) => updateField('city', event.target.value)}
          />
        </Box>
        <Input
          label="UF"
          maxLength={2}
          value={address.state}
          disabled={disabled}
          required={required}
          onChange={(event) => updateField('state', event.target.value.toUpperCase())}
        />
      </Grid>

      {compact && hasSummary ? (
        <Inline justify="end">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled}
            onClick={() => setEditing(false)}
          >
            Concluir edição
          </Button>
        </Inline>
      ) : null}
    </Stack>
  )
}
