import { useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { FileUpload, type UploadedFileItem } from '../../components/file-upload/file-upload'
import { CameraIcon, CarIcon, CarWrenchIcon } from '../../components/icon'
import { Input } from '../../components/input/input'
import { MaskedInput } from '../../components/masked-input/masked-input'
import { Progress } from '../../components/progress/progress'
import { Textarea } from '../../components/textarea/textarea'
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

export type FuelLevel = 'empty' | 'quarter' | 'half' | 'three-quarters' | 'full'

export type DamageSeverity = 'none' | 'scratch' | 'dent' | 'crack' | 'missing'

export type VehicleZone =
  | 'front-bumper'
  | 'hood'
  | 'windshield'
  | 'left-side'
  | 'right-side'
  | 'rear-bumper'
  | 'trunk'
  | 'wheels-tires'

export interface VehicleCheckInData {
  plate: string
  model: string
  year: string
  mileageKm: string
  fuelLevel: FuelLevel
  ownerName?: string
  ownerPhone?: string
  notes?: string
}

export interface InspectionChecklistItem {
  id: string
  zone: VehicleZone
  label: string
  severity: DamageSeverity
  notes?: string
}

export interface VehicleCheckInSubmission {
  vehicle: VehicleCheckInData
  checklist: InspectionChecklistItem[]
  photos: UploadedFileItem[]
  submittedAt: string
}

export interface InspectionChecklistProps {
  items: readonly InspectionChecklistItem[]
  onItemChange?: (itemId: string, severity: DamageSeverity, notes?: string) => void
  photos?: UploadedFileItem[]
  onPhotosChange?: (files: UploadedFileItem[]) => void
  maxPhotos?: number
  className?: string
}

export interface VehicleCheckInCardProps {
  initialVehicle?: Partial<VehicleCheckInData>
  initialChecklist?: readonly InspectionChecklistItem[]
  initialPhotos?: UploadedFileItem[]
  showChecklist?: boolean
  onSubmit?: (submission: VehicleCheckInSubmission) => void
  className?: string
}

const FUEL_LEVEL_OPTIONS: readonly {
  value: FuelLevel
  label: string
  percentage: number
}[] = [
  { value: 'empty', label: 'Reserva', percentage: 10 },
  { value: 'quarter', label: '1/4', percentage: 25 },
  { value: 'half', label: '1/2', percentage: 50 },
  { value: 'three-quarters', label: '3/4', percentage: 75 },
  { value: 'full', label: 'Cheio', percentage: 100 },
]

const DAMAGE_SEVERITY_OPTIONS: readonly {
  value: DamageSeverity
  label: string
  tone: 'success' | 'warning' | 'danger'
}[] = [
  { value: 'none', label: 'Sem avaria', tone: 'success' },
  { value: 'scratch', label: 'Risco', tone: 'warning' },
  { value: 'dent', label: 'Amassado', tone: 'warning' },
  { value: 'crack', label: 'Trinca', tone: 'danger' },
  { value: 'missing', label: 'Ausente', tone: 'danger' },
]

export const DEFAULT_INSPECTION_CHECKLIST: readonly InspectionChecklistItem[] = [
  { id: 'zone-front', zone: 'front-bumper', label: 'Para-choque dianteiro & grade', severity: 'none' },
  { id: 'zone-hood', zone: 'hood', label: 'Capô & faróis', severity: 'none' },
  { id: 'zone-windshield', zone: 'windshield', label: 'Para-brisa & palhetas', severity: 'none' },
  { id: 'zone-left', zone: 'left-side', label: 'Lateral esquerda & retrovisor', severity: 'none' },
  { id: 'zone-right', zone: 'right-side', label: 'Lateral direita & retrovisor', severity: 'none' },
  { id: 'zone-rear', zone: 'rear-bumper', label: 'Para-choque traseiro & lanternas', severity: 'none' },
  { id: 'zone-trunk', zone: 'trunk', label: 'Porta-malas & estepe', severity: 'none' },
  { id: 'zone-wheels', zone: 'wheels-tires', label: 'Rodas, calotas & pneus', severity: 'none' },
]

function getSeverityMeta(severity: DamageSeverity) {
  return (
    DAMAGE_SEVERITY_OPTIONS.find((option) => option.value === severity) ??
    DAMAGE_SEVERITY_OPTIONS[0]
  )
}

export function InspectionChecklist({
  items,
  onItemChange,
  photos,
  onPhotosChange,
  maxPhotos = 8,
  className,
}: InspectionChecklistProps) {
  const damagedCount = items.filter((item) => item.severity !== 'none').length

  return (
    <Region aria-label="Checklist visual de avarias de entrada" className={cn('space-y-4', className)}>
      <Inline align="center" space={2} className="justify-between">
        <Inline align="center" space={2}>
          <CarWrenchIcon aria-hidden="true" className="size-4 text-am-primary" />
          <Heading level={3} className="text-base">
            Checklist visual de avarias
          </Heading>
        </Inline>
        <Badge tone={damagedCount > 0 ? 'warning' : 'success'}>
          {damagedCount > 0
            ? `${damagedCount} ${damagedCount === 1 ? 'avaria registrada' : 'avarias registradas'}`
            : 'Nenhuma avaria prévia'}
        </Badge>
      </Inline>

      <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
        {items.map((item) => {
          const severityMeta = getSeverityMeta(item.severity)
          return (
            <Article
              key={item.id}
              className="rounded-am-md border border-am-border bg-am-surface p-3"
            >
              <Stack space={2}>
                <Inline align="center" space={2} className="justify-between">
                  <Text variant="body-small" className="font-semibold">
                    {item.label}
                  </Text>
                  <Badge tone={severityMeta.tone}>{severityMeta.label}</Badge>
                </Inline>

                <Inline
                  space={1}
                  verticalSpace={1}
                  wrap
                  role="group"
                  aria-label={`Condição de ${item.label}`}
                >
                  {DAMAGE_SEVERITY_OPTIONS.map((option) => {
                    const isSelected = item.severity === option.value
                    return (
                      <Button
                        key={option.value}
                        type="button"
                        size="sm"
                        variant={isSelected ? 'primary' : 'secondary'}
                        aria-pressed={isSelected}
                        onClick={() => onItemChange?.(item.id, option.value, item.notes)}
                      >
                        {option.label}
                      </Button>
                    )
                  })}
                </Inline>

                {item.severity !== 'none' ? (
                  <Input
                    label={`Observação para ${item.label}`}
                    hideLabel
                    placeholder="Descreva o local exato da avaria..."
                    value={item.notes ?? ''}
                    onChange={(event) =>
                      onItemChange?.(item.id, item.severity, event.target.value)
                    }
                  />
                ) : null}
              </Stack>
            </Article>
          )
        })}
      </Grid>

      <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-4">
        <Stack space={2}>
          <Inline align="center" space={2}>
            <CameraIcon aria-hidden="true" className="size-4 text-am-primary" />
            <Text variant="body-small" className="font-semibold">
              Registro fotográfico de entrada
            </Text>
          </Inline>
          <FileUpload
            label="Fotos de avarias prévias"
            hint={`Envie até ${maxPhotos} fotos (frente, traseira, laterais, painel e avarias).`}
            accept="image/*"
            multiple
            maxFiles={maxPhotos}
            files={photos}
            onFilesChange={onPhotosChange}
            dropzoneTitle="Arraste as fotos da vistoria ou clique para selecionar"
            dropzoneDescription="Formatos aceitos: JPG, PNG ou WEBP"
            browseLabel="Selecionar fotos"
          />
        </Stack>
      </Box>
    </Region>
  )
}

export function VehicleCheckInCard({
  initialVehicle,
  initialChecklist = DEFAULT_INSPECTION_CHECKLIST,
  initialPhotos = [],
  showChecklist = true,
  onSubmit,
  className,
}: VehicleCheckInCardProps) {
  const [plate, setPlate] = useState(initialVehicle?.plate ?? '')
  const [model, setModel] = useState(initialVehicle?.model ?? '')
  const [year, setYear] = useState(initialVehicle?.year ?? '')
  const [mileageKm, setMileageKm] = useState(initialVehicle?.mileageKm ?? '')
  const [fuelLevel, setFuelLevel] = useState<FuelLevel>(initialVehicle?.fuelLevel ?? 'half')
  const [ownerName, setOwnerName] = useState(initialVehicle?.ownerName ?? '')
  const [ownerPhone, setOwnerPhone] = useState(initialVehicle?.ownerPhone ?? '')
  const [notes, setNotes] = useState(initialVehicle?.notes ?? '')
  const [checklist, setChecklist] = useState<InspectionChecklistItem[]>(() =>
    initialChecklist.map((item) => ({ ...item })),
  )
  const [photos, setPhotos] = useState<UploadedFileItem[]>(initialPhotos)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [submittedRecord, setSubmittedRecord] = useState<VehicleCheckInSubmission | null>(null)

  const selectedFuelOption =
    FUEL_LEVEL_OPTIONS.find((option) => option.value === fuelLevel) ?? FUEL_LEVEL_OPTIONS[2]

  const handleChecklistItemChange = (
    itemId: string,
    severity: DamageSeverity,
    itemNotes?: string,
  ) => {
    setChecklist((current) =>
      current.map((item) =>
        item.id === itemId ? { ...item, severity, notes: itemNotes } : item,
      ),
    )
  }

  const handleSubmit = () => {
    if (!plate.trim() || !model.trim()) {
      setValidationError('Informe ao menos a placa e o modelo do veículo para registrar o check-in.')
      return
    }

    setValidationError(null)
    const submission: VehicleCheckInSubmission = {
      vehicle: {
        plate: plate.trim().toUpperCase(),
        model: model.trim(),
        year: year.trim(),
        mileageKm: mileageKm.trim(),
        fuelLevel,
        ownerName: ownerName.trim() || undefined,
        ownerPhone: ownerPhone.trim() || undefined,
        notes: notes.trim() || undefined,
      },
      checklist,
      photos,
      submittedAt: new Date().toISOString(),
    }

    setSubmittedRecord(submission)
    onSubmit?.(submission)
  }

  return (
    <Region aria-label="Check-in de veículo e vistoria de entrada" className={className}>
      <Card variant="elevated" className="p-6">
        <Stack space={6}>
          <Inline align="center" space={3} className="justify-between">
            <Inline align="center" space={2}>
              <Box className="flex size-10 items-center justify-center rounded-am-md bg-am-secondary text-am-secondary-fg">
                <CarIcon aria-hidden="true" className="size-5" />
              </Box>
              <Stack space={0}>
                <Heading level={2} className="text-lg">
                  Check-in de Veículo
                </Heading>
                <Text variant="body-small" color="muted">
                  Identificação na recepção, nível de combustível e registro de avarias prévias.
                </Text>
              </Stack>
            </Inline>
            <Badge tone="primary">Vistoria de Entrada</Badge>
          </Inline>

          <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
            <MaskedInput
              label="Placa do veículo"
              mask="AAA-9*99"
              placeholder="ABC-1D23"
              required
              value={plate}
              onValueChange={(masked) => setPlate(masked.toUpperCase())}
              hint="Padrão Mercosul ou antigo"
            />
            <Input
              label="Modelo / Versão"
              placeholder="Ex: Honda Civic EXL 2.0"
              required
              value={model}
              onChange={(event) => setModel(event.target.value)}
            />
            <Input
              label="Ano"
              placeholder="Ex: 2022"
              inputMode="numeric"
              maxLength={4}
              value={year}
              onChange={(event) => setYear(event.target.value)}
            />
            <Input
              label="Quilometragem (km)"
              placeholder="Ex: 48500"
              inputMode="numeric"
              value={mileageKm}
              onChange={(event) => setMileageKm(event.target.value)}
            />
          </Grid>

          <Box className="rounded-am-md border border-am-border bg-am-surface-muted/40 p-4">
            <Stack space={3}>
              <Inline align="center" space={2} className="justify-between">
                <Text variant="body-small" className="font-semibold">
                  Nível de combustível na entrada
                </Text>
                <Badge tone="neutral">{selectedFuelOption.label}</Badge>
              </Inline>

              <Progress
                value={selectedFuelOption.percentage}
                label="Nível de combustível"
                showValue
              />

              <Inline
                space={2}
                verticalSpace={2}
                wrap
                role="group"
                aria-label="Selecionar nível de combustível"
              >
                {FUEL_LEVEL_OPTIONS.map((option) => {
                  const isSelected = fuelLevel === option.value
                  return (
                    <Button
                      key={option.value}
                      type="button"
                      size="sm"
                      variant={isSelected ? 'primary' : 'secondary'}
                      aria-pressed={isSelected}
                      onClick={() => setFuelLevel(option.value)}
                    >
                      {option.label}
                    </Button>
                  )
                })}
              </Inline>
            </Stack>
          </Box>

          <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
            <Input
              label="Nome do proprietário / condutor"
              placeholder="Ex: Marcos Oliveira"
              value={ownerName}
              onChange={(event) => setOwnerName(event.target.value)}
            />
            <MaskedInput
              label="WhatsApp do cliente"
              mask="phone"
              placeholder="(11) 99999-8888"
              value={ownerPhone}
              onValueChange={(masked) => setOwnerPhone(masked)}
            />
          </Grid>

          {showChecklist ? (
            <InspectionChecklist
              items={checklist}
              onItemChange={handleChecklistItemChange}
              photos={photos}
              onPhotosChange={setPhotos}
            />
          ) : null}

          <Textarea
            label="Relato do cliente / observações adicionais"
            placeholder="Descreva ruídos, luzes no painel ou solicitações específicas..."
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />

          {validationError ? (
            <Alert tone="danger" title="Dados obrigatórios pendentes">
              {validationError}
            </Alert>
          ) : null}

          {submittedRecord ? (
            <Alert tone="success" title="Check-in registrado com sucesso">
              Veículo <Span className="font-semibold">{submittedRecord.vehicle.plate}</Span> (
              {submittedRecord.vehicle.model}) registrado na recepção com{' '}
              {submittedRecord.photos.length}{' '}
              {submittedRecord.photos.length === 1 ? 'foto' : 'fotos'}.
            </Alert>
          ) : null}

          <Inline className="justify-end">
            <Button type="button" variant="primary" onClick={handleSubmit}>
              Registrar check-in
            </Button>
          </Inline>
        </Stack>
      </Card>
    </Region>
  )
}
