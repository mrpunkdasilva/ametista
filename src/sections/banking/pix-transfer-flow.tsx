import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { CopyButton } from '../../components/copy-button/copy-button'
import { Input } from '../../components/input/input'
import { CurrencyInput } from '../../components/masked-input'
import { OtpInput } from '../../components/otp-input/otp-input'
import { Stepper, type StepperStep } from '../../components/stepper/stepper'
import { maskCurrencyValue, type PixKeyType } from '../../domains/banking/banking.domain'
import { cn } from '../../lib/cn'
import {
  Article,
  Box,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Heading,
  Inline,
  List,
  ListItem,
  Region,
  Span,
  Stack,
  Text,
  Time,
} from '../../primitives'
import { useBankingPrivacy } from '../../providers'

export interface PixTransferRecipient {
  /** Unique identifier for the recipient. */
  id: string
  /** Display name of the recipient. */
  name: string
  /** Optional bank or institution name. */
  bank?: string
  /** Type of Pix key. */
  keyType: PixKeyType
  /** Pix key value. */
  keyValue: string
}

export interface PixTransferReceipt {
  /** Unique transaction identifier. */
  transactionId: string
  /** ISO 8601 timestamp string for semantic `<time>` element. */
  timestamp: string
  /** Human-readable formatted timestamp. */
  formattedTimestamp?: string
  /** Recipient that received the transfer. */
  recipient: PixTransferRecipient
  /** Numeric transfer amount in BRL. */
  amount: number
  /** Formatted currency string (e.g. `R$ 150,00`). */
  formattedAmount: string
  /** Optional transfer description. */
  description?: string
  /** Copyable receipt code or end-to-end identifier. */
  receiptCode: string
}

export interface PixTransferFlowProps {
  /** Saved Pix recipients shown for quick selection in step 1. */
  recipients?: readonly PixTransferRecipient[]
  /** Optional available account balance displayed during amount input. */
  availableBalance?: string
  /** Number of digits for the OTP confirmation step. */
  otpLength?: number
  /** Accessible label for the transfer flow region. */
  ariaLabel?: string
  /** Optional callback invoked when the transfer is confirmed with OTP. */
  onConfirm?: (payload: {
    recipient: PixTransferRecipient
    amount: number
    description?: string
    otp: string
  }) => PixTransferReceipt | void | Promise<PixTransferReceipt | void>
  /** Optional callback invoked when starting a new transfer from the receipt screen. */
  onReset?: () => void
  className?: string
}

const PIX_STEPS: readonly StepperStep[] = [
  { id: 'recipient', title: 'Chave Pix' },
  { id: 'amount', title: 'Valor' },
  { id: 'confirm', title: 'Confirmação' },
  { id: 'receipt', title: 'Comprovante' },
]

const PIX_KEY_TYPES: readonly PixKeyType[] = ['CPF', 'E-mail', 'Telefone', 'Aleatória']

function formatBrl(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

function buildDefaultReceipt(
  recipient: PixTransferRecipient,
  amount: number,
  description?: string,
): PixTransferReceipt {
  const now = new Date()
  const transactionId = `E${now.getTime().toString().slice(-10)}`
  const formattedTimestamp = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(now)
  const formattedAmount = formatBrl(amount)

  return {
    transactionId,
    timestamp: now.toISOString(),
    formattedTimestamp,
    recipient,
    amount,
    formattedAmount,
    description,
    receiptCode: `PIX-${transactionId}-${recipient.keyValue}`,
  }
}

/**
 * Guided 4-step Pix transfer flow with recipient/key selection, currency input,
 * OTP confirmation, and copyable transaction receipt.
 */
export function PixTransferFlow({
  recipients = [],
  availableBalance,
  otpLength = 6,
  ariaLabel = 'Transferência Pix',
  onConfirm,
  onReset,
  className,
}: PixTransferFlowProps) {
  const privacy = useBankingPrivacy()
  const isHidden = privacy?.hidden ?? false

  const [step, setStep] = useState(0)
  const [selectedRecipientId, setSelectedRecipientId] = useState<string | null>(
    recipients[0]?.id ?? null,
  )
  const [manualKeyType, setManualKeyType] = useState<PixKeyType>('CPF')
  const [manualKeyValue, setManualKeyValue] = useState('')
  const [manualRecipientName, setManualRecipientName] = useState('')
  const [recipientError, setRecipientError] = useState<string | undefined>()

  const [amountMasked, setAmountMasked] = useState('')
  const [amountNumeric, setAmountNumeric] = useState(0)
  const [description, setDescription] = useState('')
  const [amountError, setAmountError] = useState<string | undefined>()

  const [otp, setOtp] = useState('')
  const [otpError, setOtpError] = useState<string | undefined>()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [receipt, setReceipt] = useState<PixTransferReceipt | null>(null)

  const activeRecipient: PixTransferRecipient | null = (() => {
    if (selectedRecipientId) {
      return recipients.find((item) => item.id === selectedRecipientId) ?? null
    }
    const trimmedKey = manualKeyValue.trim()
    if (!trimmedKey) return null
    return {
      id: 'manual',
      name: manualRecipientName.trim() || 'Destinatário Pix',
      keyType: manualKeyType,
      keyValue: trimmedKey,
    }
  })()

  const handleSelectSavedRecipient = (id: string) => {
    setSelectedRecipientId(id)
    setManualKeyValue('')
    setManualRecipientName('')
    setRecipientError(undefined)
  }

  const handleManualKeyChange = (value: string) => {
    setManualKeyValue(value)
    if (value.trim().length > 0) {
      setSelectedRecipientId(null)
    }
    if (recipientError) {
      setRecipientError(undefined)
    }
  }

  const handleRecipientNext = () => {
    if (!activeRecipient) {
      setRecipientError('Selecione um contato salvo ou informe uma chave Pix.')
      return
    }
    setRecipientError(undefined)
    setStep(1)
  }

  const handleAmountNext = () => {
    if (!Number.isFinite(amountNumeric) || amountNumeric <= 0) {
      setAmountError('Informe um valor maior que zero.')
      return
    }
    setAmountError(undefined)
    setStep(2)
  }

  const handleConfirmTransfer = async () => {
    if (!activeRecipient) return
    if (otp.trim().length !== otpLength) {
      setOtpError(`Informe os ${otpLength} dígitos do código de confirmação.`)
      return
    }

    setOtpError(undefined)
    setIsSubmitting(true)
    try {
      const cleanDescription = description.trim() || undefined
      const result = await onConfirm?.({
        recipient: activeRecipient,
        amount: amountNumeric,
        description: cleanDescription,
        otp,
      })

      const resolvedReceipt =
        result ?? buildDefaultReceipt(activeRecipient, amountNumeric, cleanDescription)
      setReceipt(resolvedReceipt)
      setStep(3)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResetFlow = () => {
    setStep(0)
    setSelectedRecipientId(recipients[0]?.id ?? null)
    setManualKeyValue('')
    setManualRecipientName('')
    setRecipientError(undefined)
    setAmountMasked('')
    setAmountNumeric(0)
    setDescription('')
    setAmountError(undefined)
    setOtp('')
    setOtpError(undefined)
    setReceipt(null)
    onReset?.()
  }

  const formattedAmount = formatBrl(amountNumeric)

  return (
    <Region
      aria-label={ariaLabel}
      padding={5}
      background="surface"
      radius="lg"
      border
      className={cn('flex flex-col gap-6 text-am-foreground shadow-am-sm', className)}
    >
      <Stack space={4}>
        <Stack direction="row" justify="between" align="center" space={3}>
          <Heading level={2} variant="title-3">
            Transferência Pix
          </Heading>
          <Badge tone="primary">Pix</Badge>
        </Stack>
        <Stepper steps={PIX_STEPS} currentStep={step} ariaLabel="Etapas da transferência Pix" />
      </Stack>

      {step === 0 ? (
        <Stack space={5}>
          {recipients.length > 0 ? (
            <Stack space={2.5}>
              <Heading level={3} variant="body-small" color="muted" className="font-medium">
                Contatos salvos
              </Heading>
              <List className="grid gap-2.5 sm:grid-cols-2">
                {recipients.map((recipient) => {
                  const isSelected = selectedRecipientId === recipient.id
                  return (
                    <ListItem key={recipient.id}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectSavedRecipient(recipient.id)}
                        className={cn(
                          'flex w-full items-start justify-between gap-3 rounded-am-md border p-3.5 text-left transition-colors',
                          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                          isSelected
                            ? 'border-am-primary bg-am-surface-muted'
                            : 'border-am-border bg-am-surface hover:bg-am-surface-muted',
                        )}
                      >
                        <Stack space={1} className="min-w-0">
                          <Text variant="body-small" className="font-semibold" truncate>
                            {recipient.name}
                          </Text>
                          {recipient.bank ? (
                            <Text variant="caption" color="muted" truncate>
                              {recipient.bank}
                            </Text>
                          ) : null}
                          <Text variant="caption" color="muted" className="font-mono" truncate>
                            {recipient.keyValue}
                          </Text>
                        </Stack>
                        <Badge tone={isSelected ? 'primary' : 'neutral'}>{recipient.keyType}</Badge>
                      </button>
                    </ListItem>
                  )
                })}
              </List>
            </Stack>
          ) : null}

          <Stack space={3} className="border-t border-am-border pt-4">
            <Inline space={2} align="center">
              <KeyRound aria-hidden="true" className="size-4 text-am-primary" />
              <Heading level={3} variant="body-small" className="font-semibold">
                Ou informe uma nova chave Pix
              </Heading>
            </Inline>

            <Inline space={2} role="group" aria-label="Tipo de chave Pix">
              {PIX_KEY_TYPES.map((type) => {
                const isActive = !selectedRecipientId && manualKeyType === type
                return (
                  <Button
                    key={type}
                    variant={isActive ? 'primary' : 'secondary'}
                    size="sm"
                    aria-pressed={isActive}
                    onClick={() => {
                      setManualKeyType(type)
                      setSelectedRecipientId(null)
                    }}
                  >
                    {type}
                  </Button>
                )
              })}
            </Inline>

            <Stack space={3}>
              <Input
                label="Chave Pix"
                placeholder={`Digite a chave (${manualKeyType})`}
                value={manualKeyValue}
                onChange={(event) => handleManualKeyChange(event.target.value)}
                error={recipientError}
              />
              <Input
                label="Nome do destinatário (opcional)"
                placeholder="Ex: Ana Costa"
                value={manualRecipientName}
                onChange={(event) => {
                  setManualRecipientName(event.target.value)
                  if (selectedRecipientId) setSelectedRecipientId(null)
                }}
              />
            </Stack>
          </Stack>

          <Stack direction="row" justify="end">
            <Button
              variant="primary"
              endIcon={<ArrowRight aria-hidden="true" className="size-4" />}
              onClick={handleRecipientNext}
            >
              Continuar
            </Button>
          </Stack>
        </Stack>
      ) : null}

      {step === 1 && activeRecipient ? (
        <Stack space={5}>
          <Article
            padding={3.5}
            background="muted"
            radius="md"
            border
            aria-label="Destinatário selecionado"
          >
            <Stack direction="row" justify="between" align="center" space={3}>
              <Stack space={0.5} className="min-w-0">
                <Text variant="body-small" className="font-semibold" truncate>
                  {activeRecipient.name}
                </Text>
                <Text variant="caption" color="muted" className="font-mono" truncate>
                  {activeRecipient.keyValue}
                </Text>
              </Stack>
              <Badge tone="primary">{activeRecipient.keyType}</Badge>
            </Stack>
          </Article>

          <Stack space={3}>
            <CurrencyInput
              label="Valor da transferência"
              placeholder="R$ 0,00"
              value={amountMasked}
              onValueChange={(masked) => {
                setAmountMasked(masked)
                if (amountError) setAmountError(undefined)
              }}
              onNumericChange={(numeric) => setAmountNumeric(numeric)}
              error={amountError}
              hint={
                availableBalance
                  ? `Saldo disponível: ${maskCurrencyValue(availableBalance, isHidden)}`
                  : undefined
              }
              required
            />

            <Input
              label="Descrição (opcional)"
              placeholder="Ex: Aluguel, jantar..."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </Stack>

          <Stack direction="row" justify="between" space={3}>
            <Button
              variant="secondary"
              startIcon={<ArrowLeft aria-hidden="true" className="size-4" />}
              onClick={() => setStep(0)}
            >
              Voltar
            </Button>
            <Button
              variant="primary"
              endIcon={<ArrowRight aria-hidden="true" className="size-4" />}
              onClick={handleAmountNext}
            >
              Continuar
            </Button>
          </Stack>
        </Stack>
      ) : null}

      {step === 2 && activeRecipient ? (
        <Stack space={5}>
          <Article
            padding={4}
            background="muted"
            radius="md"
            border
            aria-label="Resumo da transferência"
          >
            <Stack space={3}>
              <Inline space={2} align="center">
                <ShieldCheck aria-hidden="true" className="size-4 text-am-primary" />
                <Heading level={3} variant="body-small" className="font-semibold">
                  Revise os dados antes de confirmar
                </Heading>
              </Inline>

              <DescriptionList className="grid gap-2 sm:grid-cols-2">
                <Box>
                  <DescriptionTerm className="text-xs text-am-muted">Destinatário</DescriptionTerm>
                  <DescriptionDetails className="text-sm font-medium text-am-foreground">
                    {activeRecipient.name}
                  </DescriptionDetails>
                </Box>
                <Box>
                  <DescriptionTerm className="text-xs text-am-muted">Chave Pix</DescriptionTerm>
                  <DescriptionDetails className="font-mono text-sm text-am-foreground">
                    {activeRecipient.keyType} • {activeRecipient.keyValue}
                  </DescriptionDetails>
                </Box>
                <Box>
                  <DescriptionTerm className="text-xs text-am-muted">Valor</DescriptionTerm>
                  <DescriptionDetails className="text-base font-bold text-am-foreground">
                    {maskCurrencyValue(formattedAmount, isHidden)}
                  </DescriptionDetails>
                </Box>
                {description.trim() ? (
                  <Box>
                    <DescriptionTerm className="text-xs text-am-muted">Descrição</DescriptionTerm>
                    <DescriptionDetails className="text-sm text-am-foreground">
                      {description.trim()}
                    </DescriptionDetails>
                  </Box>
                ) : null}
              </DescriptionList>
            </Stack>
          </Article>

          <OtpInput
            length={otpLength}
            label="Código de confirmação"
            hint={`Digite o código de ${otpLength} dígitos para autorizar o Pix.`}
            value={otp}
            onChange={(value) => {
              setOtp(value)
              if (otpError) setOtpError(undefined)
            }}
            error={otpError}
          />

          <Stack direction="row" justify="between" space={3}>
            <Button
              variant="secondary"
              startIcon={<ArrowLeft aria-hidden="true" className="size-4" />}
              onClick={() => setStep(1)}
              disabled={isSubmitting}
            >
              Voltar
            </Button>
            <Button
              variant="primary"
              loading={isSubmitting}
              onClick={() => void handleConfirmTransfer()}
            >
              Confirmar Pix
            </Button>
          </Stack>
        </Stack>
      ) : null}

      {step === 3 && receipt ? (
        <Stack space={5}>
          <Article
            padding={4}
            background="muted"
            radius="md"
            border
            aria-label="Comprovante da transferência"
          >
            <Stack space={4}>
              <Stack direction="row" justify="between" align="center" space={3}>
                <Inline space={2} align="center">
                  <Span
                    aria-hidden="true"
                    className="flex size-8 items-center justify-center rounded-am-full bg-am-success-surface text-am-success"
                  >
                    <CheckCircle2 className="size-4" />
                  </Span>
                  <Heading level={3} variant="body" className="font-semibold">
                    Transferência realizada
                  </Heading>
                </Inline>
                <Badge tone="success">Concluída</Badge>
              </Stack>

              <DescriptionList className="grid gap-3 sm:grid-cols-2">
                <Box>
                  <DescriptionTerm className="text-xs text-am-muted">
                    ID da transação
                  </DescriptionTerm>
                  <DescriptionDetails className="font-mono text-sm font-medium text-am-foreground">
                    {receipt.transactionId}
                  </DescriptionDetails>
                </Box>
                <Box>
                  <DescriptionTerm className="text-xs text-am-muted">Data e hora</DescriptionTerm>
                  <DescriptionDetails className="text-sm text-am-foreground">
                    <Time dateTime={receipt.timestamp}>
                      {receipt.formattedTimestamp ?? receipt.timestamp}
                    </Time>
                  </DescriptionDetails>
                </Box>
                <Box>
                  <DescriptionTerm className="text-xs text-am-muted">Destinatário</DescriptionTerm>
                  <DescriptionDetails className="text-sm font-medium text-am-foreground">
                    {receipt.recipient.name}
                  </DescriptionDetails>
                </Box>
                <Box>
                  <DescriptionTerm className="text-xs text-am-muted">Valor</DescriptionTerm>
                  <DescriptionDetails className="text-base font-bold text-am-foreground">
                    {maskCurrencyValue(receipt.formattedAmount, isHidden)}
                  </DescriptionDetails>
                </Box>
                <Box className="sm:col-span-2">
                  <DescriptionTerm className="text-xs text-am-muted">Chave Pix</DescriptionTerm>
                  <DescriptionDetails className="font-mono text-sm text-am-foreground">
                    {receipt.recipient.keyType} • {receipt.recipient.keyValue}
                  </DescriptionDetails>
                </Box>
                {receipt.description ? (
                  <Box className="sm:col-span-2">
                    <DescriptionTerm className="text-xs text-am-muted">Descrição</DescriptionTerm>
                    <DescriptionDetails className="text-sm text-am-foreground">
                      {receipt.description}
                    </DescriptionDetails>
                  </Box>
                ) : null}
              </DescriptionList>
            </Stack>
          </Article>

          <Stack direction="row" justify="between" align="center" space={3}>
            <CopyButton
              value={receipt.receiptCode}
              label="Copiar comprovante"
              copiedLabel="Comprovante copiado"
              variant="secondary"
              size="md"
            />
            <Button variant="primary" onClick={handleResetFlow}>
              Nova transferência
            </Button>
          </Stack>
        </Stack>
      ) : null}
    </Region>
  )
}
