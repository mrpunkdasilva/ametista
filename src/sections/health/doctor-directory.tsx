import { Building2, Calendar, Search, ShieldCheck, Stethoscope, Video } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Avatar } from '../../components/avatar/avatar'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { EmptyState } from '../../components/empty-state/empty-state'
import { Input } from '../../components/input/input'
import { Select, type SelectOption } from '../../components/select/select'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../../primitives'

export type CouncilType = 'CRM' | 'CRO' | 'CRP'

export type BillingMode = 'all' | 'insurance' | 'private'

export interface InsurancePlanOption {
  id: string
  name: string
  copayNote?: string
}

export interface DoctorProfile {
  id: string
  name: string
  specialty: string
  councilType: CouncilType
  councilNumber: string
  unit: string
  avatarSrc?: string
  insurancePlans: readonly string[]
  privatePrice: number
  insuranceCoverageLabel?: string
  nextAvailableSlot?: string
  acceptsTelehealth?: boolean
}

export interface InsuranceSelectorProps {
  billingMode: BillingMode
  onBillingModeChange: (mode: BillingMode) => void
  plans: readonly InsurancePlanOption[]
  selectedPlanId: string | null
  onSelectedPlanChange: (planId: string | null) => void
  className?: string
}

function formatBrlCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount)
}

/**
 * Filter control for switching between health insurance plans and private consultations.
 */
export function InsuranceSelector({
  billingMode,
  onBillingModeChange,
  plans,
  selectedPlanId,
  onSelectedPlanChange,
  className,
}: InsuranceSelectorProps) {
  const planOptions: SelectOption[] = useMemo(
    () => [
      { label: 'Todos os convênios', value: 'all' },
      ...plans.map((plan) => ({
        label: plan.copayNote ? `${plan.name} (${plan.copayNote})` : plan.name,
        value: plan.id,
      })),
    ],
    [plans],
  )

  return (
    <Box
      className={cn(
        'rounded-xl border border-am-border bg-am-surface p-4',
        className,
      )}
    >
      <Stack space={3}>
        <Inline space={3} align="center" wrap className="justify-between">
          <Stack space={0.5}>
            <Text variant="body-small" className="font-medium">
              Modalidade de atendimento
            </Text>
            <Text variant="caption" color="muted">
              Filtre por convênio / plano de saúde ou consulta particular.
            </Text>
          </Stack>

          <Box
            role="group"
            aria-label="Tipo de atendimento"
            className="flex flex-wrap gap-2"
          >
            <Button
              size="sm"
              variant={billingMode === 'all' ? 'primary' : 'secondary'}
              aria-pressed={billingMode === 'all'}
              onClick={() => onBillingModeChange('all')}
            >
              Todos
            </Button>
            <Button
              size="sm"
              variant={billingMode === 'insurance' ? 'primary' : 'secondary'}
              aria-pressed={billingMode === 'insurance'}
              onClick={() => onBillingModeChange('insurance')}
              startIcon={<ShieldCheck aria-hidden="true" className="size-4" />}
            >
              Convênio / Plano
            </Button>
            <Button
              size="sm"
              variant={billingMode === 'private' ? 'primary' : 'secondary'}
              aria-pressed={billingMode === 'private'}
              onClick={() => {
                onBillingModeChange('private')
                onSelectedPlanChange(null)
              }}
            >
              Particular
            </Button>
          </Box>
        </Inline>

        {billingMode !== 'private' && plans.length > 0 ? (
          <Select
            label="Plano de saúde"
            options={planOptions}
            value={selectedPlanId ?? 'all'}
            onValueChange={(value) =>
              onSelectedPlanChange(!value || value === 'all' ? null : value)
            }
          />
        ) : null}
      </Stack>
    </Box>
  )
}

export interface DoctorDirectoryProps {
  doctors: readonly DoctorProfile[]
  insurancePlans: readonly InsurancePlanOption[]
  title?: string
  description?: string
  onSelectDoctor?: (doctor: DoctorProfile) => void
  className?: string
}

/**
 * Searchable directory of health professionals (CRM, CRO, CRP) with unit,
 * specialty, and health insurance vs. private consultation filtering.
 */
export function DoctorDirectory({
  doctors,
  insurancePlans,
  title = 'Corpo Clínico & Especialidades',
  description = 'Busque por especialidade, nome, registro profissional (CRM, CRO, CRP) ou unidade.',
  onSelectDoctor,
  className,
}: DoctorDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all')
  const [selectedUnit, setSelectedUnit] = useState<string>('all')
  const [billingMode, setBillingMode] = useState<BillingMode>('all')
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null)

  const specialtyOptions: SelectOption[] = useMemo(() => {
    const unique = Array.from(new Set(doctors.map((d) => d.specialty))).sort()
    return [
      { label: 'Todas as especialidades', value: 'all' },
      ...unique.map((specialty) => ({ label: specialty, value: specialty })),
    ]
  }, [doctors])

  const unitOptions: SelectOption[] = useMemo(() => {
    const unique = Array.from(new Set(doctors.map((d) => d.unit))).sort()
    return [
      { label: 'Todas as unidades', value: 'all' },
      ...unique.map((unit) => ({ label: unit, value: unit })),
    ]
  }, [doctors])

  const filteredDoctors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return doctors.filter((doctor) => {
      if (selectedSpecialty !== 'all' && doctor.specialty !== selectedSpecialty) {
        return false
      }
      if (selectedUnit !== 'all' && doctor.unit !== selectedUnit) {
        return false
      }
      if (billingMode === 'insurance') {
        if (doctor.insurancePlans.length === 0) return false
        if (selectedPlanId && !doctor.insurancePlans.includes(selectedPlanId)) {
          return false
        }
      }
      if (billingMode === 'all' && selectedPlanId) {
        if (!doctor.insurancePlans.includes(selectedPlanId)) {
          return false
        }
      }
      if (!query) return true

      const councilFull = `${doctor.councilType} ${doctor.councilNumber}`.toLowerCase()
      return (
        doctor.name.toLowerCase().includes(query) ||
        doctor.specialty.toLowerCase().includes(query) ||
        doctor.unit.toLowerCase().includes(query) ||
        doctor.councilNumber.toLowerCase().includes(query) ||
        councilFull.includes(query)
      )
    })
  }, [doctors, searchQuery, selectedSpecialty, selectedUnit, billingMode, selectedPlanId])

  const resetFilters = () => {
    setSearchQuery('')
    setSelectedSpecialty('all')
    setSelectedUnit('all')
    setBillingMode('all')
    setSelectedPlanId(null)
  }

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={6}>
        <Stack space={1}>
          <Heading level={2}>{title}</Heading>
          <Text variant="body-small" color="muted">
            {description}
          </Text>
        </Stack>

        <Stack space={4}>
          <Grid columns={{ mobile: 1, desktop: 3 }} space={4}>
            <Input
              label="Buscar profissional"
              placeholder="Nome, especialidade, CRM/CRO/CRP ou unidade..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              prefix={<Search aria-hidden="true" className="size-4 text-am-muted" />}
            />
            <Select
              label="Especialidade"
              options={specialtyOptions}
              value={selectedSpecialty}
              onValueChange={(value) => setSelectedSpecialty(value ?? 'all')}
            />
            <Select
              label="Unidade"
              options={unitOptions}
              value={selectedUnit}
              onValueChange={(value) => setSelectedUnit(value ?? 'all')}
            />
          </Grid>

          <InsuranceSelector
            billingMode={billingMode}
            onBillingModeChange={setBillingMode}
            plans={insurancePlans}
            selectedPlanId={selectedPlanId}
            onSelectedPlanChange={setSelectedPlanId}
          />
        </Stack>

        {filteredDoctors.length === 0 ? (
          <EmptyState
            icon={<Stethoscope aria-hidden="true" className="size-8" />}
            title="Nenhum profissional encontrado"
            description="Ajuste os filtros de especialidade, unidade ou convênio para ver mais opções."
            action={
              <Button variant="secondary" onClick={resetFilters}>
                Limpar filtros
              </Button>
            }
          />
        ) : (
          <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
            {filteredDoctors.map((doctor) => {
              const showInsuranceCoverage =
                billingMode !== 'private' && doctor.insurancePlans.length > 0

              return (
                <Card key={doctor.id} className="flex h-full flex-col justify-between">
                  <Card.Content className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <Stack space={3}>
                      <Inline space={3} align="center">
                        <Avatar
                          src={doctor.avatarSrc}
                          alt={doctor.name}
                          size="lg"
                        />
                        <Stack space={1} className="min-w-0">
                          <Heading level={3} className="text-base font-semibold">
                            {doctor.name}
                          </Heading>
                          <Text variant="body-small" color="muted">
                            {doctor.specialty}
                          </Text>
                          <Inline space={2} wrap>
                            <Badge tone="neutral">
                              {`${doctor.councilType} ${doctor.councilNumber}`}
                            </Badge>
                            {doctor.acceptsTelehealth ? (
                              <Badge tone="primary">
                                <Video aria-hidden="true" className="mr-1 inline size-3" />
                                Teleconsulta
                              </Badge>
                            ) : null}
                          </Inline>
                        </Stack>
                      </Inline>

                      <Inline space={2} align="center">
                        <Building2 aria-hidden="true" className="size-4 text-am-muted" />
                        <Text variant="caption" color="muted">
                          {doctor.unit}
                        </Text>
                      </Inline>

                      {doctor.nextAvailableSlot ? (
                        <Inline space={2} align="center">
                          <Calendar aria-hidden="true" className="size-4 text-am-muted" />
                          <Text variant="caption" color="muted">
                            {`Próximo horário: ${doctor.nextAvailableSlot}`}
                          </Text>
                        </Inline>
                      ) : null}
                    </Stack>

                    <Box className="border-t border-am-border pt-4">
                      <Stack space={3}>
                        {billingMode === 'private' ? (
                          <Inline align="center" className="justify-between">
                            <Text variant="caption" color="muted">
                              Consulta particular
                            </Text>
                            <Span className="text-base font-bold text-am-foreground">
                              {formatBrlCurrency(doctor.privatePrice)}
                            </Span>
                          </Inline>
                        ) : showInsuranceCoverage ? (
                          <Stack space={1}>
                            <Badge tone="success">
                              {doctor.insuranceCoverageLabel ?? 'Cobertura pelo convênio'}
                            </Badge>
                            {billingMode === 'all' ? (
                              <Text variant="caption" color="muted">
                                {`Particular: ${formatBrlCurrency(doctor.privatePrice)}`}
                              </Text>
                            ) : null}
                          </Stack>
                        ) : (
                          <Inline align="center" className="justify-between">
                            <Text variant="caption" color="muted">
                              Somente particular
                            </Text>
                            <Span className="text-base font-bold text-am-foreground">
                              {formatBrlCurrency(doctor.privatePrice)}
                            </Span>
                          </Inline>
                        )}

                        <Button
                          className="w-full"
                          onClick={() => onSelectDoctor?.(doctor)}
                        >
                          Agendar consulta
                        </Button>
                      </Stack>
                    </Box>
                  </Card.Content>
                </Card>
              )
            })}
          </Grid>
        )}
      </Stack>
    </Region>
  )
}
