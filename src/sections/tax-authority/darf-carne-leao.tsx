import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { Divider } from '../../components/divider/divider'
import {
  BarcodeIcon,
  CalculatorIcon,
  DownloadIcon,
  Icon,
  PixIcon,
  QrCodeIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { cn } from '../../lib/cn'
import {
  Article,
  Box,
  Grid,
  Heading,
  Inline,
  Region,
  Span,
  Stack,
  Text,
} from '../../primitives'
import {
  buildDarfBarcode,
  buildDarfPixPayload,
  calculateDarfObligation,
  darfRegimeMeta,
  formatTaxCurrency,
  type DarfCalculationResult,
  type DarfRegime,
} from './tax-authority-meta'

export interface DarfGeneratedPayload {
  regime: DarfRegime
  competence: string
  calculation: DarfCalculationResult
  barcode: string
  pixCode: string
}

export interface DarfCarneLeaoCalculatorProps {
  /** Section heading. */
  title?: string
  /** Supporting description below the heading. */
  subtitle?: string
  /** Initial tax regime. */
  defaultRegime?: DarfRegime
  /** Initial competence month (MM/YYYY). */
  defaultCompetence?: string
  /** Initial gross monthly income in BRL. */
  defaultGrossIncome?: number
  /** Initial deductible expenses in BRL. */
  defaultDeductions?: number
  /** Initial overdue days count for fine/SELIC estimation. */
  defaultDaysOverdue?: number
  /** Monthly SELIC reference rate in percentage (e.g. 0.87). */
  defaultMonthlySelicRate?: number
  /** Callback invoked when the user clicks "Issue DARF". */
  onGenerateDarf?: (payload: DarfGeneratedPayload) => void
  /** Optional callback invoked when the user clicks "Download DARF PDF". */
  onDownloadDarfPdf?: (payload: DarfGeneratedPayload) => void
  className?: string
}

function parseNumericInput(value: string): number {
  const normalized = value.replace(',', '.').replace(/[^0-9.]/g, '')
  const parsed = Number.parseFloat(normalized)
  return Number.isFinite(parsed) ? parsed : 0
}

/**
 * Monthly Carnê-Leão, Capital Gains (GCAP), and Foreign Income tax calculator
 * with automatic late-payment fine, SELIC interest estimation, and DARF barcode/Pix generator.
 */
export function DarfCarneLeaoCalculator({
  title = 'DARF & Carnê-Leão Calculator',
  subtitle = 'Compute monthly tax, late-payment fine, and SELIC interest, and generate a DARF with barcode and Pix.',
  defaultRegime = 'carne-leao',
  defaultCompetence = '05/2026',
  defaultGrossIncome = 12500,
  defaultDeductions = 1850,
  defaultDaysOverdue = 0,
  defaultMonthlySelicRate = 0.87,
  onGenerateDarf,
  onDownloadDarfPdf,
  className,
}: DarfCarneLeaoCalculatorProps) {
  const [regime, setRegime] = useState<DarfRegime>(defaultRegime)
  const [competence, setCompetence] = useState(defaultCompetence)
  const [grossInput, setGrossInput] = useState(String(defaultGrossIncome))
  const [deductionsInput, setDeductionsInput] = useState(String(defaultDeductions))
  const [daysOverdueInput, setDaysOverdueInput] = useState(String(defaultDaysOverdue))
  const [selicInput, setSelicInput] = useState(String(defaultMonthlySelicRate))
  const [issuedAt, setIssuedAt] = useState<string | null>(null)

  const calculation = useMemo(
    () =>
      calculateDarfObligation({
        regime,
        grossIncome: parseNumericInput(grossInput),
        deductions: parseNumericInput(deductionsInput),
        daysOverdue: parseNumericInput(daysOverdueInput),
        monthlySelicRate: parseNumericInput(selicInput),
      }),
    [regime, grossInput, deductionsInput, daysOverdueInput, selicInput],
  )

  const barcode = useMemo(
    () => buildDarfBarcode(calculation.revenueCode, competence, calculation.totalAmount),
    [calculation.revenueCode, competence, calculation.totalAmount],
  )

  const pixCode = useMemo(
    () => buildDarfPixPayload(calculation.revenueCode, competence, calculation.totalAmount),
    [calculation.revenueCode, competence, calculation.totalAmount],
  )

  const regimeInfo = darfRegimeMeta[regime]
  const daysOverdue = Math.max(0, Math.floor(parseNumericInput(daysOverdueInput)))

  const currentPayload: DarfGeneratedPayload = {
    regime,
    competence,
    calculation,
    barcode,
    pixCode,
  }

  const handleIssueDarf = () => {
    setIssuedAt(competence)
    onGenerateDarf?.(currentPayload)
  }

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={5}>
        <Inline space={4} verticalSpace={3} align="end" className="justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Heading level={2} className="text-xl font-semibold text-am-foreground">
                {title}
              </Heading>
              <Badge tone="primary">Code {calculation.revenueCode}</Badge>
            </Inline>
            {subtitle ? (
              <Text variant="body-small" className="text-am-muted">
                {subtitle}
              </Text>
            ) : null}
          </Stack>

          <Inline space={2} align="center" role="group" aria-label="Tax regime">
            {(Object.keys(darfRegimeMeta) as DarfRegime[]).map((key) => {
              const isSelected = regime === key
              return (
                <Button
                  key={key}
                  variant={isSelected ? 'primary' : 'secondary'}
                  size="sm"
                  aria-pressed={isSelected}
                  onClick={() => setRegime(key)}
                >
                  {darfRegimeMeta[key].label}
                </Button>
              )
            })}
          </Inline>
        </Inline>

        <Grid columns={{ mobile: 1, desktop: 12 }} space={5}>
          <Box className="lg:col-span-6">
            <Card className="h-full">
              <Card.Content className="flex flex-col gap-4 p-5">
                <Inline space={2} align="center" className="justify-between">
                  <Inline space={2} align="center">
                    <Icon icon={CalculatorIcon} size="sm" tone="primary" />
                    <Heading level={3} className="text-base font-semibold text-am-foreground">
                      Monthly Assessment Inputs
                    </Heading>
                  </Inline>
                  <Badge tone="neutral">{regimeInfo.label}</Badge>
                </Inline>

                <Text variant="body-small" className="text-am-muted">
                  {regimeInfo.description}
                </Text>

                <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                  <Input
                    label="Competence (MM/YYYY)"
                    value={competence}
                    onChange={(event) => setCompetence(event.target.value)}
                    placeholder="05/2026"
                  />
                  <Input
                    label="Monthly SELIC rate (%)"
                    type="number"
                    step="0.01"
                    min="0"
                    value={selicInput}
                    onChange={(event) => setSelicInput(event.target.value)}
                  />
                  <Input
                    label="Gross income (BRL)"
                    type="number"
                    step="0.01"
                    min="0"
                    value={grossInput}
                    onChange={(event) => setGrossInput(event.target.value)}
                  />
                  <Input
                    label="Legal deductions (BRL)"
                    type="number"
                    step="0.01"
                    min="0"
                    value={deductionsInput}
                    onChange={(event) => setDeductionsInput(event.target.value)}
                  />
                </Grid>

                <Input
                  label="Days overdue"
                  type="number"
                  min="0"
                  step="1"
                  hint="Set above 0 to simulate late-payment fine (0.33%/day, max 20%) and SELIC interest."
                  value={daysOverdueInput}
                  onChange={(event) => setDaysOverdueInput(event.target.value)}
                />

                {daysOverdue > 0 ? (
                  <Alert tone="warning" title="Overdue DARF simulation active">
                    Includes {daysOverdue} days of late-payment fine and proportional SELIC
                    interest.
                  </Alert>
                ) : null}
              </Card.Content>
            </Card>
          </Box>

          <Box className="lg:col-span-6">
            <Article className="h-full">
              <Card className="h-full">
                <Card.Content className="flex h-full flex-col justify-between gap-4 p-5">
                  <Stack space={4}>
                    <Inline space={2} align="center" className="justify-between">
                      <Heading level={3} className="text-base font-semibold text-am-foreground">
                        DARF Calculation & Payment Guide
                      </Heading>
                      <Badge tone={calculation.totalAmount > 0 ? 'primary' : 'neutral'}>
                        Competence {competence}
                      </Badge>
                    </Inline>

                    <Grid columns={{ mobile: 2, tablet: 4 }} space={3}>
                      <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-3">
                        <Text variant="caption" className="text-am-muted">
                          Taxable base
                        </Text>
                        <Text className="text-sm font-semibold text-am-foreground">
                          {formatTaxCurrency(calculation.taxableBase)}
                        </Text>
                      </Box>
                      <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-3">
                        <Text variant="caption" className="text-am-muted">
                          Principal tax
                        </Text>
                        <Text className="text-sm font-semibold text-am-foreground">
                          {formatTaxCurrency(calculation.principalTax)}
                        </Text>
                      </Box>
                      <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-3">
                        <Text variant="caption" className="text-am-muted">
                          Late fine
                        </Text>
                        <Text className="text-sm font-semibold text-am-foreground">
                          {formatTaxCurrency(calculation.fineAmount)}
                        </Text>
                      </Box>
                      <Box className="rounded-am-md border border-am-border bg-am-surface-muted p-3">
                        <Text variant="caption" className="text-am-muted">
                          SELIC interest
                        </Text>
                        <Text className="text-sm font-semibold text-am-foreground">
                          {formatTaxCurrency(calculation.selicInterest)}
                        </Text>
                      </Box>
                    </Grid>

                    <Box className="rounded-am-md border border-am-border bg-am-surface-muted px-4 py-3">
                      <Inline space={3} align="center" className="justify-between">
                        <Stack space={0}>
                          <Text variant="caption" className="text-am-muted">
                            Total DARF payable (effective rate {calculation.effectiveRate}%)
                          </Text>
                          <Text className="text-2xl font-bold text-am-foreground">
                            {formatTaxCurrency(calculation.totalAmount)}
                          </Text>
                        </Stack>
                        <Badge tone="neutral">DARF {calculation.revenueCode}</Badge>
                      </Inline>
                    </Box>

                    <Divider />

                    <Stack space={2.5}>
                      <Box className="rounded-am-md border border-am-border bg-am-surface p-3">
                        <Inline space={2} align="center" className="justify-between">
                          <Stack space={0} className="min-w-0 flex-1">
                            <Inline space={1.5} align="center">
                              <Icon icon={BarcodeIcon} size="xs" tone="muted" />
                              <Text variant="caption" className="font-medium text-am-muted">
                                DARF digitable barcode
                              </Text>
                            </Inline>
                            <Text className="truncate font-mono text-xs text-am-foreground">
                              {barcode}
                            </Text>
                          </Stack>
                          <CopyButton
                            value={barcode}
                            label="Copy barcode"
                            copiedLabel="Copied"
                            size="sm"
                            variant="secondary"
                          />
                        </Inline>
                      </Box>

                      <Box className="rounded-am-md border border-am-border bg-am-surface p-3">
                        <Inline space={2} align="center" className="justify-between">
                          <Stack space={0} className="min-w-0 flex-1">
                            <Inline space={1.5} align="center">
                              <Icon icon={PixIcon} size="xs" tone="primary" />
                              <Icon icon={QrCodeIcon} size="xs" tone="muted" />
                              <Text variant="caption" className="font-medium text-am-muted">
                                DARF Pix copy & paste
                              </Text>
                            </Inline>
                            <Text className="truncate font-mono text-xs text-am-foreground">
                              {pixCode}
                            </Text>
                          </Stack>
                          <CopyButton
                            value={pixCode}
                            label="Copy Pix"
                            copiedLabel="Copied"
                            size="sm"
                            variant="secondary"
                          />
                        </Inline>
                      </Box>
                    </Stack>
                  </Stack>

                  {issuedAt ? (
                    <Alert tone="success" title={`DARF generated for ${issuedAt}`}>
                      Barcode and Pix payload are ready for payment.
                    </Alert>
                  ) : null}

                  <Inline
                    space={2}
                    align="center"
                    className="justify-between border-t border-am-border pt-4"
                  >
                    {onDownloadDarfPdf ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onDownloadDarfPdf(currentPayload)}
                        startIcon={<Icon icon={DownloadIcon} size="sm" />}
                      >
                        Download DARF PDF
                      </Button>
                    ) : (
                      <Span className="text-xs text-am-muted">
                        Payment due on the last business day of the following month
                      </Span>
                    )}

                    <Button variant="primary" size="sm" onClick={handleIssueDarf}>
                      Issue DARF
                    </Button>
                  </Inline>
                </Card.Content>
              </Card>
            </Article>
          </Box>
        </Grid>
      </Stack>
    </Region>
  )
}
