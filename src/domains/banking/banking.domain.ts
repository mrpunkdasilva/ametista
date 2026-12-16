export type BankCardBrand = 'Visa' | 'Mastercard' | 'Elo' | 'Amex'
export type BankCardStatus = 'active' | 'blocked' | 'temporary'
export type PixKeyType = 'CPF' | 'E-mail' | 'Telefone' | 'Aleatória'
export type TransactionStatus = 'approved' | 'pending' | 'refunded'

export const bankCardStatusMeta: Record<
  BankCardStatus,
  { label: string; tone: 'success' | 'danger' | 'warning' }
> = {
  active: { label: 'Ativo', tone: 'success' },
  blocked: { label: 'Bloqueado', tone: 'danger' },
  temporary: { label: 'Temporário', tone: 'warning' },
}

/** Masks all but the last 4 digits of a card number unless `revealed` is true. */
export function maskCardNumber(cardNumber: string, revealed: boolean): string {
  if (revealed) return cardNumber
  const last4 = cardNumber.replace(/\s+/g, '').slice(-4)
  return `•••• •••• •••• ${last4}`
}

/** Resolves displayed card number from `last4` and optional `fullNumber`. */
export function maskCardDisplay(
  last4: string,
  fullNumber: string | undefined,
  revealed: boolean,
): string {
  return revealed && fullNumber ? fullNumber : `•••• •••• •••• ${last4}`
}

/** Masks a card CVV unless `revealed` is true. */
export function maskCardCvv(cvv: string, revealed: boolean): string {
  return revealed ? cvv : '•••'
}

/** Masks sensitive currency amounts when banking privacy mode is enabled. */
export function maskCurrencyValue(formattedValue: string, hidden: boolean): string {
  return hidden ? 'R$ •••••' : formattedValue
}

export * from '../../sections/banking'
