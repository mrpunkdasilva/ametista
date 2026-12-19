import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { DatePicker } from '../../components/date-picker/date-picker'
import { FileUpload, type UploadedFileItem } from '../../components/file-upload/file-upload'
import {
  BankIcon,
  CalculatorIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  FileCheckIcon,
  PropertyKeyIcon,
  VideoIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { RadioGroup, type RadioOption } from '../../components/radio-group/radio-group'
import { Stepper, type StepperStep } from '../../components/stepper/stepper'
import { Textarea } from '../../components/textarea/textarea'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'
import { KeyValueList, type KeyValueItem } from '../data/key-value-list'

export type AmortizationSystem = 'SAC' | 'PRICE'

export interface MortgageSimulationInput {
  propertyValue: number
  downPayment: number
  termYears: number
  annualInterestRate: number
  system: AmortizationSystem
}

export interface MortgageSimulationResult {
  financedAmount: number
  downPaymentPercent: number
  firstInstallment: number
  lastInstallment: number
  totalPaid: number
  totalInterest: number
  recommendedMonthlyIncome: number
}

export interface MortgageSimulatorCardProps {
  defaultPropertyValue?: number
  defaultDownPayment?: number
  defaultTermYears?: number
  defaultAnnualInterestRate?: number
  defaultSystem?: AmortizationSystem
  onApplySimulation?: (
    input: MortgageSimulationInput,
    result: MortgageSimulationResult,
  ) => void
  className?: string
}

export type VisitModality = 'in-person' | 'video'

export interface VisitScheduleSubmission {
  propertyTitle: string
  modality: VisitModality
  date: string
  timeSlot: string
  visitorName: string
  visitorPhone: string
  notes?: string
}

export interface VisitSchedulerProps {
  propertyTitle: string
  availableTimeSlots?: readonly string[]
  defaultDate?: string
  minDate?: string
  onScheduleVisit?: (submission: VisitScheduleSubmission) => void
  className?: string
}

export type ProposalType = 'buy' | 'rent'

export interface CreditProposalSubmission {
  propertyTitle: string
  proposalType: ProposalType
  proposedAmount: number
  applicantName: string
  applicantEmail: string
  applicantDocument: string
  identityFiles: readonly UploadedFileItem[]
  incomeFiles: readonly UploadedFileItem[]
  consentAccepted: boolean
}

export interface CreditProposalFlowProps {
  propertyTitle: string
  defaultProposalType?: ProposalType
  defaultAmount?: number
  approvalTimeline?: readonly TimelineItem[]
  onSubmitProposal?: (submission: CreditProposalSubmission) => void
  className?: string
}

const SYSTEM_OPTIONS: readonly RadioOption[] = [
  {
    value: 'SAC',
    label: 'SAC (Parcelas decrescentes)',
    description: 'Amortização constante com redução progressiva dos juros.',
  },
  {
    value: 'PRICE',
    label: 'Tabela Price (Parcelas fixas)',
    description: 'Valor de parcela constante ao longo de todo o contrato.',
  },
]

const VISIT_MODALITY_OPTIONS: readonly RadioOption[] = [
  {
    value: 'in-person',
    label: 'Visita presencial',
    description: 'Encontro com o corretor no endereço do imóvel.',
  },
  {
    value: 'video',
    label: 'Tour ao vivo por vídeo',
    description: 'Chamada de vídeo guiada em tempo real pelos ambientes.',
  },
]

const PROPOSAL_TYPE_OPTIONS: readonly RadioOption[] = [
  { value: 'buy', label: 'Proposta de compra' },
  { value: 'rent', label: 'Proposta de locação' },
]

const PROPOSAL_STEPS: readonly StepperStep[] = [
  { id: 'terms', title: 'Condições', description: 'Valor e dados do proponente' },
  { id: 'documents', title: 'Documentos', description: 'RG/CNH e comprovação de renda' },
  { id: 'approval', title: 'Aprovação', description: 'Acompanhamento de análise' },
]

const DEFAULT_TIME_SLOTS = ['09:30', '11:00', '14:30', '16:00', '17:30'] as const

const DEFAULT_APPROVAL_TIMELINE: readonly TimelineItem[] = [
  {
    id: 'submitted',
    title: 'Proposta enviada',
    description: 'Condições comerciais e dados cadastrais recebidos.',
    status: 'completed',
    timestamp: 'Agora',
  },
  {
    id: 'docs-review',
    title: 'Conferência documental',
    description: 'Validação de RG/CNH e comprovantes de renda.',
    status: 'current',
    timestamp: 'Até 24h úteis',
  },
  {
    id: 'credit-analysis',
    title: 'Análise de crédito / garantia',
    description: 'Score bancário ou aprovação de garantia locatícia.',
    status: 'upcoming',
    timestamp: '1 a 2 dias úteis',
  },
  {
    id: 'contract',
    title: 'Minuta e assinatura digital',
    description: 'Emissão do contrato final para assinatura eletrônica.',
    status: 'upcoming',
    timestamp: 'Etapa final',
  },
]

function formatBrl(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/**
 * Pure mortgage calculation supporting Brazilian SAC and Price amortization systems.
 * Uses the standard 30% maximum monthly income commitment rule for recommended income.
 */
export function calculateMortgageSimulation(
  input: MortgageSimulationInput,
): MortgageSimulationResult {
  const safePropertyValue = Math.max(0, input.propertyValue)
  const safeDownPayment = Math.min(safePropertyValue, Math.max(0, input.downPayment))
  const financedAmount = Math.max(0, safePropertyValue - safeDownPayment)
  const downPaymentPercent =
    safePropertyValue > 0 ? (safeDownPayment / safePropertyValue) * 100 : 0
  const months = Math.max(1, Math.round(input.termYears * 12))
  const monthlyRate = Math.max(0, input.annualInterestRate) / 100 / 12

  if (financedAmount === 0) {
    return {
      financedAmount: 0,
      downPaymentPercent,
      firstInstallment: 0,
      lastInstallment: 0,
      totalPaid: safeDownPayment,
      totalInterest: 0,
      recommendedMonthlyIncome: 0,
    }
  }

  if (monthlyRate === 0) {
    const installment = financedAmount / months
    return {
      financedAmount,
      downPaymentPercent,
      firstInstallment: installment,
      lastInstallment: installment,
      totalPaid: safeDownPayment + financedAmount,
      totalInterest: 0,
      recommendedMonthlyIncome: installment / 0.3,
    }
  }

  if (input.system === 'SAC') {
    const amortization = financedAmount / months
    const firstInstallment = amortization + financedAmount * monthlyRate
    const lastInstallment = amortization + amortization * monthlyRate
    const totalInstallments = ((firstInstallment + lastInstallment) / 2) * months
    const totalInterest = totalInstallments - financedAmount

    return {
      financedAmount,
      downPaymentPercent,
      firstInstallment,
      lastInstallment,
      totalPaid: safeDownPayment + totalInstallments,
      totalInterest,
      recommendedMonthlyIncome: firstInstallment / 0.3,
    }
  }

  // PRICE system: PMT = PV * [i * (1 + i)^n] / [(1 + i)^n - 1]
  const factor = Math.pow(1 + monthlyRate, months)
  const fixedInstallment = (financedAmount * (monthlyRate * factor)) / (factor - 1)
  const totalInstallments = fixedInstallment * months

  return {
    financedAmount,
    downPaymentPercent,
    firstInstallment: fixedInstallment,
    lastInstallment: fixedInstallment,
    totalPaid: safeDownPayment + totalInstallments,
    totalInterest: totalInstallments - financedAmount,
    recommendedMonthlyIncome: fixedInstallment / 0.3,
  }
}

/**
 * Interactive SAC / Price mortgage simulator computing down payment ratio,
 * initial and final installments, total interest, and minimum recommended income.
 */
export function MortgageSimulatorCard({
  defaultPropertyValue = 750000,
  defaultDownPayment = 150000,
  defaultTermYears = 30,
  defaultAnnualInterestRate = 9.9,
  defaultSystem = 'SAC',
  onApplySimulation,
  className,
}: MortgageSimulatorCardProps) {
  const [propertyValue, setPropertyValue] = useState(String(defaultPropertyValue))
  const [downPayment, setDownPayment] = useState(String(defaultDownPayment))
  const [termYears, setTermYears] = useState(String(defaultTermYears))
  const [annualRate, setAnnualRate] = useState(String(defaultAnnualInterestRate))
  const [system, setSystem] = useState<AmortizationSystem>(defaultSystem)

  const input: MortgageSimulationInput = useMemo(
    () => ({
      propertyValue: Number(propertyValue) || 0,
      downPayment: Number(downPayment) || 0,
      termYears: Math.max(1, Number(termYears) || 1),
      annualInterestRate: Math.max(0, Number(annualRate) || 0),
      system,
    }),
    [propertyValue, downPayment, termYears, annualRate, system],
  )

  const result = useMemo(() => calculateMortgageSimulation(input), [input])

  const summaryItems: KeyValueItem[] = [
    {
      label: 'Valor financiado',
      value: `${formatBrl(result.financedAmount)} (Entrada de ${result.downPaymentPercent.toFixed(0)}%)`,
    },
    {
      label: 'Parcela inicial estimada',
      value: (
        <Span className="text-base font-bold text-am-primary">
          {formatBrl(result.firstInstallment)}
        </Span>
      ),
    },
    {
      label: 'Parcela final estimada',
      value: formatBrl(result.lastInstallment),
    },
    {
      label: 'Renda familiar mínima recomendada (30%)',
      value: formatBrl(result.recommendedMonthlyIncome),
    },
    {
      label: 'Total de juros no período',
      value: formatBrl(result.totalInterest),
    },
  ]

  return (
    <Region aria-label="Simulador de financiamento imobiliário" className={cn('w-full', className)}>
      <Card className="p-5">
        <Stack space={5}>
          <Inline align="center" wrap className="justify-between gap-2">
            <Inline space={2} align="center">
              <CalculatorIcon className="size-5 text-am-primary" />
              <Heading level={2} className="text-lg font-semibold text-am-foreground">
                Simulador de Financiamento
              </Heading>
            </Inline>
            <Badge tone="primary">{system}</Badge>
          </Inline>

          <Grid columns={{ mobile: 1, desktop: 2 }} space={5} className="items-start">
            <Stack space={4}>
              <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
                <Input
                  label="Valor do imóvel (R$)"
                  type="number"
                  min={0}
                  value={propertyValue}
                  onChange={(e) => setPropertyValue(e.target.value)}
                />
                <Input
                  label="Entrada (R$)"
                  type="number"
                  min={0}
                  value={downPayment}
                  onChange={(e) => setDownPayment(e.target.value)}
                />
                <Input
                  label="Prazo (anos)"
                  type="number"
                  min={1}
                  max={35}
                  value={termYears}
                  onChange={(e) => setTermYears(e.target.value)}
                />
                <Input
                  label="Taxa de juros anual (%)"
                  type="number"
                  min={0}
                  step="0.1"
                  value={annualRate}
                  onChange={(e) => setAnnualRate(e.target.value)}
                />
              </Grid>

              <RadioGroup
                label="Sistema de amortização"
                orientation="horizontal"
                options={SYSTEM_OPTIONS}
                value={system}
                onValueChange={(value) => setSystem(value as AmortizationSystem)}
              />
            </Stack>

            <Stack space={3}>
              <KeyValueList
                label="Resultado da simulação de financiamento"
                items={summaryItems}
                columns={1}
              />
              {onApplySimulation ? (
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={() => onApplySimulation(input, result)}
                >
                  <BankIcon className="size-4" />
                  Usar simulação na proposta
                </Button>
              ) : null}
            </Stack>
          </Grid>
        </Stack>
      </Card>
    </Region>
  )
}

/**
 * Property visit scheduler supporting in-person visits and live video tours
 * with DatePicker and accessible time-slot selection.
 */
export function VisitScheduler({
  propertyTitle,
  availableTimeSlots = DEFAULT_TIME_SLOTS,
  defaultDate = '2026-06-15',
  minDate,
  onScheduleVisit,
  className,
}: VisitSchedulerProps) {
  const [modality, setModality] = useState<VisitModality>('in-person')
  const [date, setDate] = useState<string | undefined>(defaultDate)
  const [timeSlot, setTimeSlot] = useState<string>(availableTimeSlots[0] ?? '10:00')
  const [visitorName, setVisitorName] = useState('')
  const [visitorPhone, setVisitorPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [confirmed, setConfirmed] = useState<VisitScheduleSubmission | null>(null)

  const canSubmit = Boolean(date && timeSlot && visitorName.trim() && visitorPhone.trim())

  const handleConfirm = () => {
    if (!date || !canSubmit) return
    const submission: VisitScheduleSubmission = {
      propertyTitle,
      modality,
      date,
      timeSlot,
      visitorName: visitorName.trim(),
      visitorPhone: visitorPhone.trim(),
      notes: notes.trim() || undefined,
    }
    setConfirmed(submission)
    onScheduleVisit?.(submission)
  }

  return (
    <Region aria-label={`Agendar visita para ${propertyTitle}`} className={cn('w-full', className)}>
      <Card className="p-5">
        <Stack space={4}>
          <Inline align="center" wrap className="justify-between gap-2">
            <Inline space={2} align="center">
              {modality === 'video' ? (
                <VideoIcon className="size-5 text-am-primary" />
              ) : (
                <CalendarIcon className="size-5 text-am-primary" />
              )}
              <Heading level={2} className="text-lg font-semibold text-am-foreground">
                Agendar visita
              </Heading>
            </Inline>
            <Badge tone="neutral">{propertyTitle}</Badge>
          </Inline>

          {confirmed ? (
            <Alert
              tone="success"
              title="Visita agendada com sucesso"
            >
              {confirmed.modality === 'video' ? 'Tour por vídeo' : 'Visita presencial'} confirmado
              para {confirmed.date} às {confirmed.timeSlot}. Nosso corretor entrará em contato pelo
              telefone {confirmed.visitorPhone}.
            </Alert>
          ) : null}

          <RadioGroup
            label="Formato da visita"
            orientation="horizontal"
            variant="card"
            options={VISIT_MODALITY_OPTIONS}
            value={modality}
            onValueChange={(value) => setModality(value as VisitModality)}
          />

          <Grid columns={{ mobile: 1, tablet: 2 }} space={4} className="items-start">
            <DatePicker
              label="Data da visita"
              value={date}
              onChange={setDate}
              minDate={minDate}
              required
            />

            <Stack space={2}>
              <Inline space={1.5} align="center">
                <ClockIcon className="size-4 text-am-muted" />
                <Text className="text-sm font-medium text-am-foreground">
                  Horário disponível
                </Text>
              </Inline>
              <Inline space={2} wrap role="group" aria-label="Horários disponíveis">
                {availableTimeSlots.map((slot) => {
                  const isActive = timeSlot === slot
                  return (
                    <Button
                      key={slot}
                      size="sm"
                      variant={isActive ? 'primary' : 'secondary'}
                      aria-pressed={isActive}
                      onClick={() => setTimeSlot(slot)}
                    >
                      {slot}
                    </Button>
                  )
                })}
              </Inline>
            </Stack>
          </Grid>

          <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
            <Input
              label="Nome completo"
              placeholder="Seu nome"
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              required
            />
            <Input
              label="WhatsApp / Telefone"
              placeholder="(11) 99999-0000"
              value={visitorPhone}
              onChange={(e) => setVisitorPhone(e.target.value)}
              required
            />
          </Grid>

          <Textarea
            label="Observações (opcional)"
            placeholder="Ex.: Gostaria de conferir a vaga de garagem e a incidência solar."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <Inline className="justify-end">
            <Button variant="primary" disabled={!canSubmit} onClick={handleConfirm}>
              <CheckCircleIcon className="size-4" />
              Confirmar agendamento
            </Button>
          </Inline>
        </Stack>
      </Card>
    </Region>
  )
}

/**
 * Guided purchase/rental proposal flow using Stepper, FileUpload for RG & income proof,
 * and a credit approval Timeline.
 */
export function CreditProposalFlow({
  propertyTitle,
  defaultProposalType = 'buy',
  defaultAmount = 720000,
  approvalTimeline = DEFAULT_APPROVAL_TIMELINE,
  onSubmitProposal,
  className,
}: CreditProposalFlowProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [proposalType, setProposalType] = useState<ProposalType>(defaultProposalType)
  const [proposedAmount, setProposedAmount] = useState(String(defaultAmount))
  const [applicantName, setApplicantName] = useState('')
  const [applicantEmail, setApplicantEmail] = useState('')
  const [applicantDocument, setApplicantDocument] = useState('')
  const [identityFiles, setIdentityFiles] = useState<UploadedFileItem[]>([])
  const [incomeFiles, setIncomeFiles] = useState<UploadedFileItem[]>([])
  const [consentAccepted, setConsentAccepted] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const step1Valid = Boolean(
    applicantName.trim() &&
      applicantEmail.trim() &&
      applicantDocument.trim() &&
      Number(proposedAmount) > 0,
  )
  const step2Valid = consentAccepted

  const handleSubmit = () => {
    if (!step1Valid || !step2Valid) return
    const payload: CreditProposalSubmission = {
      propertyTitle,
      proposalType,
      proposedAmount: Number(proposedAmount) || 0,
      applicantName: applicantName.trim(),
      applicantEmail: applicantEmail.trim(),
      applicantDocument: applicantDocument.trim(),
      identityFiles,
      incomeFiles,
      consentAccepted,
    }
    setSubmitted(true)
    setCurrentStep(2)
    onSubmitProposal?.(payload)
  }

  return (
    <Region aria-label={`Proposta e envio de documentos para ${propertyTitle}`} className={cn('w-full', className)}>
      <Card className="p-5">
        <Stack space={5}>
          <Inline align="center" wrap className="justify-between gap-2">
            <Inline space={2} align="center">
              <PropertyKeyIcon className="size-5 text-am-primary" />
              <Heading level={2} className="text-lg font-semibold text-am-foreground">
                Proposta & Análise de Crédito
              </Heading>
            </Inline>
            <Badge tone="primary">{propertyTitle}</Badge>
          </Inline>

          <Stepper
            steps={PROPOSAL_STEPS}
            currentStep={currentStep}
            onStepClick={(stepIndex) => {
              if (stepIndex <= currentStep) setCurrentStep(stepIndex)
            }}
            ariaLabel="Etapas da proposta imobiliária"
          />

          {currentStep === 0 ? (
            <Stack space={4}>
              <RadioGroup
                label="Tipo de proposta"
                orientation="horizontal"
                options={PROPOSAL_TYPE_OPTIONS}
                value={proposalType}
                onValueChange={(value) => setProposalType(value as ProposalType)}
              />

              <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
                <Input
                  label={proposalType === 'buy' ? 'Valor ofertado (R$)' : 'Aluguel ofertado (R$)'}
                  type="number"
                  min={0}
                  value={proposedAmount}
                  onChange={(e) => setProposedAmount(e.target.value)}
                  required
                />
                <Input
                  label="CPF / CNPJ"
                  placeholder="000.000.000-00"
                  value={applicantDocument}
                  onChange={(e) => setApplicantDocument(e.target.value)}
                  required
                />
                <Input
                  label="Nome completo"
                  placeholder="Titular da proposta"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  required
                />
                <Input
                  label="E-mail para contrato"
                  type="email"
                  placeholder="nome@exemplo.com"
                  value={applicantEmail}
                  onChange={(e) => setApplicantEmail(e.target.value)}
                  required
                />
              </Grid>

              <Inline className="justify-end">
                <Button
                  variant="primary"
                  disabled={!step1Valid}
                  onClick={() => setCurrentStep(1)}
                >
                  Avançar para documentos
                </Button>
              </Inline>
            </Stack>
          ) : null}

          {currentStep === 1 ? (
            <Stack space={4}>
              <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                <FileUpload
                  label="Documento de identidade (RG ou CNH)"
                  accept=".pdf,image/*"
                  files={identityFiles}
                  onFilesChange={setIdentityFiles}
                  dropzoneTitle="Envie seu RG ou CNH"
                  dropzoneDescription="PDF, JPG ou PNG até 10 MB"
                />
                <FileUpload
                  label="Comprovante de renda"
                  accept=".pdf,image/*"
                  multiple
                  files={incomeFiles}
                  onFilesChange={setIncomeFiles}
                  dropzoneTitle="Holerite, IRPF ou extrato"
                  dropzoneDescription="Últimos 3 meses recomendados"
                />
              </Grid>

              <Checkbox
                label="Autorizo a consulta de crédito e análise documental conforme a LGPD."
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
              />

              <Inline className="justify-between">
                <Button variant="secondary" onClick={() => setCurrentStep(0)}>
                  Voltar
                </Button>
                <Button variant="primary" disabled={!step2Valid} onClick={handleSubmit}>
                  <FileCheckIcon className="size-4" />
                  Enviar proposta para análise
                </Button>
              </Inline>
            </Stack>
          ) : null}

          {currentStep === 2 ? (
            <Stack space={4}>
              {submitted ? (
                <Alert tone="success" title="Proposta registrada">
                  Proposta de {proposalType === 'buy' ? 'compra' : 'locação'} no valor de{' '}
                  {formatBrl(Number(proposedAmount) || 0)} enviada por {applicantName}.
                </Alert>
              ) : null}

              <Box>
                <Timeline
                  items={approvalTimeline}
                  ariaLabel="Linha do tempo de aprovação da proposta"
                />
              </Box>

              <Inline className="justify-start">
                <Button variant="secondary" size="sm" onClick={() => setCurrentStep(0)}>
                  Editar proposta
                </Button>
              </Inline>
            </Stack>
          ) : null}
        </Stack>
      </Card>
    </Region>
  )
}
