import { CheckCircle2, FileText, PackageCheck, ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { EmptyState } from '../../components/empty-state/empty-state'
import { FileUpload, type UploadedFileItem } from '../../components/file-upload'
import { Switch } from '../../components/switch/switch'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'
import { useCart } from '../../providers'
import { OrderSummaryCard, type OrderSummaryItem } from './order-summary-card'
import {
  PickupVsDeliverySelector,
  type DeliveryInfo,
  type FulfillmentMethod,
  type PickupInfo,
} from './pickup-delivery-selector'

export interface PharmacyCheckoutItem {
  id: string
  name: string
  quantity: number
  price: number | string
}

export interface PharmacyCheckoutSubmission {
  items: OrderSummaryItem[]
  fulfillmentMethod: FulfillmentMethod
  requiresPrescription: boolean
  prescriptionFiles: UploadedFileItem[]
  orderNumber: string
}

export interface PharmacyCheckoutFlowProps {
  /** Fallback line items when rendered outside `CartProvider` or overriding cart items. */
  items?: readonly PharmacyCheckoutItem[]
  /** Controlled or default prescription requirement flag. */
  requiresPrescription?: boolean
  /** Initial prescription requirement flag when uncontrolled. */
  defaultRequiresPrescription?: boolean
  /** Callback fired when prescription requirement is toggled. */
  onRequiresPrescriptionChange?: (required: boolean) => void
  /** Shows a toggle allowing the user to enable/disable prescription upload. */
  allowPrescriptionToggle?: boolean
  /** Controlled prescription files list. */
  prescriptionFiles?: UploadedFileItem[]
  /** Initial prescription files when uncontrolled. */
  defaultPrescriptionFiles?: UploadedFileItem[]
  /** Callback fired when uploaded prescription files change. */
  onPrescriptionFilesChange?: (files: UploadedFileItem[]) => void
  /** Controlled fulfillment method (`pickup` or `delivery`). */
  fulfillmentMethod?: FulfillmentMethod
  /** Initial fulfillment method when uncontrolled. */
  defaultFulfillmentMethod?: FulfillmentMethod
  /** Callback fired when fulfillment method changes. */
  onFulfillmentMethodChange?: (method: FulfillmentMethod) => void
  /** Store pickup information passed to `PickupVsDeliverySelector`. */
  pickupInfo: PickupInfo
  /** Home delivery information passed to `PickupVsDeliverySelector`. */
  deliveryInfo: DeliveryInfo
  /** Controlled confirmation state. */
  confirmed?: boolean
  /** Initial confirmation state when uncontrolled. */
  defaultConfirmed?: boolean
  /** Callback fired when confirmation state changes. */
  onConfirmedChange?: (confirmed: boolean) => void
  /** Callback fired when item quantity changes (defaults to `CartProvider.updateQuantity`). */
  onQuantityChange?: (id: string, quantity: number) => void
  /** Callback fired when applying a coupon code. */
  onApplyCoupon?: (code: string) => void
  /** Callback fired when the order is confirmed. */
  onConfirmOrder?: (submission: PharmacyCheckoutSubmission) => void
  /** Callback fired when starting a new order from confirmation state. */
  onResetOrder?: () => void
  /** Pre-formatted subtotal override. */
  subtotal?: string
  /** Pre-formatted discount override. */
  discount?: string
  /** Pre-formatted shipping fee override. */
  shipping?: string
  /** Pre-formatted total override. */
  total?: string
  /** Shipping label used when pickup is selected. */
  pickupShippingLabel?: string
  /** Custom currency formatter for numeric prices and totals. */
  formatCurrency?: (value: number) => string
  /** Order number shown upon confirmation. */
  orderNumber?: string
  /** Accessible region label and main heading. */
  title?: string
  /** Supporting subtitle under the main heading. */
  subtitle?: string
  /** Heading for the prescription upload step. */
  prescriptionStepTitle?: string
  /** Visible label for `FileUpload`. */
  prescriptionLabel?: string
  /** Hint text for `FileUpload`. */
  prescriptionHint?: string
  /** Dropzone title for `FileUpload`. */
  prescriptionDropzoneTitle?: string
  /** Dropzone description for `FileUpload`. */
  prescriptionDropzoneDescription?: string
  /** Browse button label for `FileUpload`. */
  prescriptionBrowseLabel?: string
  /** Validation error shown when submitting without a required prescription. */
  prescriptionRequiredError?: string
  /** Label for the prescription requirement switch. */
  prescriptionToggleLabel?: string
  /** Heading for the fulfillment step. */
  deliveryStepTitle?: string
  /** Confirmation heading text. */
  confirmationTitle?: string
  /** Confirmation supporting text. */
  confirmationDescription?: string
  /** Label for the button that resets confirmation state. */
  newOrderLabel?: string
  /** Empty cart title when no items are present. */
  emptyTitle?: string
  /** Empty cart description when no items are present. */
  emptyDescription?: string
  className?: string
}

const defaultFormatCurrency = (value: number): string =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

/**
 * Guided pharmacy checkout flow combining prescription upload, pickup/delivery selection,
 * `CartProvider`-synced order summary, and order confirmation state.
 */
export function PharmacyCheckoutFlow({
  items: controlledItems,
  requiresPrescription,
  defaultRequiresPrescription = false,
  onRequiresPrescriptionChange,
  allowPrescriptionToggle = false,
  prescriptionFiles,
  defaultPrescriptionFiles = [],
  onPrescriptionFilesChange,
  fulfillmentMethod,
  defaultFulfillmentMethod = 'delivery',
  onFulfillmentMethodChange,
  pickupInfo,
  deliveryInfo,
  confirmed,
  defaultConfirmed = false,
  onConfirmedChange,
  onQuantityChange,
  onApplyCoupon,
  onConfirmOrder,
  onResetOrder,
  subtotal: subtotalOverride,
  discount,
  shipping: shippingOverride,
  total: totalOverride,
  pickupShippingLabel = 'Grátis',
  formatCurrency = defaultFormatCurrency,
  orderNumber = '#RX-2048',
  title = 'Finalização do pedido',
  subtitle = 'Revise sua receita, escolha a forma de recebimento e confirme o pedido.',
  prescriptionStepTitle = 'Receita médica',
  prescriptionLabel = 'Enviar receita médica',
  prescriptionHint = 'Formatos aceitos: PDF, JPG ou PNG (máx. 10 MB).',
  prescriptionDropzoneTitle = 'Arraste sua receita médica aqui',
  prescriptionDropzoneDescription = 'Foto legível ou PDF assinado digitalmente',
  prescriptionBrowseLabel = 'Selecionar arquivo',
  prescriptionRequiredError = 'Envie uma receita médica válida para finalizar o pedido.',
  prescriptionToggleLabel = 'Este pedido exige receita médica',
  deliveryStepTitle = 'Forma de recebimento',
  confirmationTitle = 'Pedido confirmado!',
  confirmationDescription = 'Recebemos seu pedido e já iniciamos a separação dos seus medicamentos.',
  newOrderLabel = 'Fazer novo pedido',
  emptyTitle = 'Nenhum item para finalizar',
  emptyDescription = 'Adicione itens à sacola antes de prosseguir com o checkout.',
  className,
}: PharmacyCheckoutFlowProps) {
  const cart = useCart()
  const [prescriptionError, setPrescriptionError] = useState<string | undefined>(undefined)

  const [isPrescriptionRequired, setIsPrescriptionRequired] = useControllableState<boolean>({
    value: requiresPrescription,
    defaultValue: defaultRequiresPrescription,
    onChange: onRequiresPrescriptionChange,
  })

  const [uploadedFiles, setUploadedFiles] = useControllableState<UploadedFileItem[]>({
    value: prescriptionFiles,
    defaultValue: defaultPrescriptionFiles,
    onChange: onPrescriptionFilesChange,
  })

  const [selectedMethod, setSelectedMethod] = useControllableState<FulfillmentMethod>({
    value: fulfillmentMethod,
    defaultValue: defaultFulfillmentMethod,
    onChange: onFulfillmentMethodChange,
  })

  const [isConfirmed, setIsConfirmed] = useControllableState<boolean>({
    value: confirmed,
    defaultValue: defaultConfirmed,
    onChange: onConfirmedChange,
  })

  const rawItems: readonly PharmacyCheckoutItem[] = controlledItems ?? cart?.items ?? []

  const summaryItems: OrderSummaryItem[] = rawItems.map((item) => ({
    id: item.id,
    name: item.name,
    quantity: item.quantity,
    price: typeof item.price === 'number' ? formatCurrency(item.price) : item.price,
  }))

  const numericSubtotal = rawItems.reduce((sum, item) => {
    if (typeof item.price === 'number') {
      return sum + item.price * item.quantity
    }
    return sum
  }, 0)

  const resolvedSubtotal =
    subtotalOverride ??
    (controlledItems === undefined && cart
      ? formatCurrency(cart.subtotal)
      : formatCurrency(numericSubtotal))

  const resolvedShipping =
    shippingOverride ?? (selectedMethod === 'pickup' ? pickupShippingLabel : deliveryInfo.fee)

  const resolvedTotal = totalOverride ?? resolvedSubtotal

  const handleQuantityChange =
    onQuantityChange ??
    (controlledItems === undefined && cart ? cart.updateQuantity : undefined)

  const handleFilesChange = (nextFiles: UploadedFileItem[]) => {
    setUploadedFiles(nextFiles)
    if (nextFiles.length > 0) {
      setPrescriptionError(undefined)
    }
  }

  const handleCheckout = () => {
    if (isPrescriptionRequired && uploadedFiles.length === 0) {
      setPrescriptionError(prescriptionRequiredError)
      return
    }

    setPrescriptionError(undefined)
    setIsConfirmed(true)
    onConfirmOrder?.({
      items: summaryItems,
      fulfillmentMethod: selectedMethod,
      requiresPrescription: isPrescriptionRequired,
      prescriptionFiles: uploadedFiles,
      orderNumber,
    })
  }

  const handleReset = () => {
    setIsConfirmed(false)
    setPrescriptionError(undefined)
    onResetOrder?.()
  }

  if (isConfirmed) {
    return (
      <Region
        aria-label={confirmationTitle}
        padding={6}
        background="surface"
        radius="lg"
        border
        className={cn('shadow-am-sm', className)}
      >
        <Stack space={4} align="center" className="mx-auto max-w-md py-4 text-center">
          <Box
            radius="full"
            className="flex size-14 items-center justify-center bg-am-success-surface text-am-success"
          >
            <CheckCircle2 aria-hidden="true" className="size-7" />
          </Box>

          <Stack space={1} align="center">
            <Badge tone="success">{orderNumber}</Badge>
            <Heading level={2} className="text-xl font-semibold text-am-foreground">
              {confirmationTitle}
            </Heading>
            <Text variant="body-small" color="muted">
              {confirmationDescription}
            </Text>
          </Stack>

          <Box
            padding={4}
            radius="md"
            border
            background="muted"
            className="w-full text-left"
          >
            <Stack space={2}>
              <Inline space={2} align="center" wrap={false}>
                <PackageCheck aria-hidden="true" className="size-4 shrink-0 text-am-primary" />
                <Text variant="body-small" className="font-medium text-am-foreground">
                  {selectedMethod === 'pickup'
                    ? `${pickupInfo.storeName} (${pickupInfo.readyIn})`
                    : deliveryInfo.eta}
                </Text>
              </Inline>

              {isPrescriptionRequired && uploadedFiles.length > 0 ? (
                <Inline space={2} align="center" wrap={false}>
                  <FileText aria-hidden="true" className="size-4 shrink-0 text-am-primary" />
                  <Text variant="caption" color="muted" truncate>
                    {uploadedFiles.map((file) => file.name).join(', ')}
                  </Text>
                </Inline>
              ) : null}
            </Stack>
          </Box>

          <Button variant="secondary" onClick={handleReset}>
            {newOrderLabel}
          </Button>
        </Stack>
      </Region>
    )
  }

  if (summaryItems.length === 0) {
    return (
      <Region aria-label={title} className={cn(className)}>
        <EmptyState
          icon={<ShoppingBag aria-hidden="true" className="size-6" />}
          title={emptyTitle}
          description={emptyDescription}
        />
      </Region>
    )
  }

  const showPrescriptionToggle =
    allowPrescriptionToggle || onRequiresPrescriptionChange !== undefined

  return (
    <Region aria-label={title} className={cn(className)}>
      <Stack space={6}>
        <Stack space={1}>
          <Heading level={2} className="text-xl font-semibold text-am-foreground">
            {title}
          </Heading>
          {subtitle ? (
            <Text variant="body-small" color="muted">
              {subtitle}
            </Text>
          ) : null}
        </Stack>

        <Grid columns={{ mobile: 1, desktop: 12 }} space={6} className="items-start">
          <Stack space={5} className="lg:col-span-7">
            {showPrescriptionToggle || isPrescriptionRequired ? (
              <Box padding={5} radius="lg" border background="surface" className="shadow-am-sm">
                <Stack space={4}>
                  <Inline space={2} align="center" wrap={false} className="justify-between">
                    <Inline space={2} align="center" wrap={false}>
                      <Span className="inline-flex size-6 items-center justify-center rounded-am-full bg-am-primary text-xs font-bold text-am-primary-fg">
                        1
                      </Span>
                      <Heading level={3} className="text-base font-semibold text-am-foreground">
                        {prescriptionStepTitle}
                      </Heading>
                    </Inline>
                    {isPrescriptionRequired ? (
                      <Badge tone="warning">Obrigatória</Badge>
                    ) : null}
                  </Inline>

                  {showPrescriptionToggle ? (
                    <Switch
                      label={prescriptionToggleLabel}
                      checked={isPrescriptionRequired}
                      onChange={(event) => {
                        setIsPrescriptionRequired(event.target.checked)
                        if (!event.target.checked) {
                          setPrescriptionError(undefined)
                        }
                      }}
                    />
                  ) : null}

                  {isPrescriptionRequired ? (
                    <FileUpload
                      label={prescriptionLabel}
                      hint={prescriptionHint}
                      error={prescriptionError}
                      required
                      accept="image/*,.pdf"
                      files={uploadedFiles}
                      onFilesChange={handleFilesChange}
                      dropzoneTitle={prescriptionDropzoneTitle}
                      dropzoneDescription={prescriptionDropzoneDescription}
                      browseLabel={prescriptionBrowseLabel}
                    />
                  ) : null}
                </Stack>
              </Box>
            ) : null}

            <Box padding={5} radius="lg" border background="surface" className="shadow-am-sm">
              <Stack space={4}>
                <Inline space={2} align="center" wrap={false}>
                  <Span className="inline-flex size-6 items-center justify-center rounded-am-full bg-am-primary text-xs font-bold text-am-primary-fg">
                    {showPrescriptionToggle || isPrescriptionRequired ? '2' : '1'}
                  </Span>
                  <Heading level={3} className="text-base font-semibold text-am-foreground">
                    {deliveryStepTitle}
                  </Heading>
                </Inline>

                <PickupVsDeliverySelector
                  value={selectedMethod}
                  onChange={setSelectedMethod}
                  pickupInfo={pickupInfo}
                  deliveryInfo={deliveryInfo}
                />
              </Stack>
            </Box>
          </Stack>

          <Box className="lg:col-span-5">
            <OrderSummaryCard
              items={summaryItems}
              onQuantityChange={handleQuantityChange}
              subtotal={resolvedSubtotal}
              discount={discount}
              shipping={resolvedShipping}
              total={resolvedTotal}
              onApplyCoupon={onApplyCoupon}
              onCheckout={handleCheckout}
            />
          </Box>
        </Grid>
      </Stack>
    </Region>
  )
}
