import { CalendarPlus, Clock, MessageCircle, Video } from 'lucide-react'
import { useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { DatePicker } from '../../components/date-picker/date-picker'
import { Input } from '../../components/input/input'
import { RadioGroup } from '../../components/radio-group/radio-group'
import { Stepper, type StepperStep } from '../../components/stepper/stepper'
import { Textarea } from '../../components/textarea/textarea'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, Region, Stack, Text } from '../../primitives'

export type AppointmentModality = 'in-person' | 'telehealth'

export interface TriageFormData {
  chiefComplaint: string
  allergies: string
  currentMedications: string
  notes?: string
}

export interface ClinicAppointmentSubmission {
  doctorName: string
  specialty: string
  unit?: string
  modality: AppointmentModality
  date: string
  timeSlot: string
  patientName: string
  patientPhone: string
  triage: TriageFormData
  whatsappReminder: boolean
}

export interface ClinicAppointmentFlowProps {
  doctorName: string
  specialty: string
  unit?: string
  availableTimeSlots?: readonly string[]
  defaultDate?: string
  onSubmit?: (submission: ClinicAppointmentSubmission) => void
  onExportIcs?: (submission: ClinicAppointmentSubmission) => void
  onSendWhatsApp?: (submission: ClinicAppointmentSubmission) => void
  className?: string
}

const APPOINTMENT_STEPS: readonly StepperStep[] = [
  { id: 'schedule', title: 'Modalidade e Horário', description: 'Presencial ou teleconsulta' },
  { id: 'triage', title: 'Triagem Pré-Consulta', description: 'Queixa, alergias e medicações' },
  { id: 'confirm', title: 'Confirmação', description: 'Lembrete WhatsApp e calendário' },
]

const DEFAULT_SLOTS = ['08:30', '09:30', '11:00', '14:00', '15:30', '17:00']

/**
 * Generates an iCalendar (.ics) string for a scheduled clinic appointment.
 */
export function buildClinicAppointmentIcs(submission: ClinicAppointmentSubmission): string {
  const compactDate = submission.date.replace(/-/g, '')
  const [hours = '09', minutes = '00'] = submission.timeSlot.split(':')
  const startStamp = `${compactDate}T${hours.padStart(2, '0')}${minutes.padStart(2, '0')}00`
  const endHour = String((Number(hours) + 1) % 24).padStart(2, '0')
  const endStamp = `${compactDate}T${endHour}${minutes.padStart(2, '0')}00`
  const location =
    submission.modality === 'telehealth'
      ? 'Teleconsulta (Sala Virtual)'
      : (submission.unit ?? 'Clínica')

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ametista Health//ClinicAppointment//PT-BR',
    'BEGIN:VEVENT',
    `UID:health-${compactDate}-${hours}${minutes}@ametista.local`,
    `DTSTART:${startStamp}`,
    `DTEND:${endStamp}`,
    `SUMMARY:Consulta - ${submission.doctorName} (${submission.specialty})`,
    `DESCRIPTION:Queixa principal: ${submission.triage.chiefComplaint}`,
    `LOCATION:${location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

/**
 * Guided 3-step clinic appointment scheduling flow with modality selection,
 * `DatePicker` slot booking, pre-consultation triage, and `.ics` / WhatsApp confirmation.
 */
export function ClinicAppointmentFlow({
  doctorName,
  specialty,
  unit = 'Unidade Central',
  availableTimeSlots = DEFAULT_SLOTS,
  defaultDate = '2026-05-15',
  onSubmit,
  onExportIcs,
  onSendWhatsApp,
  className,
}: ClinicAppointmentFlowProps) {
  const [step, setStep] = useState(0)
  const [modality, setModality] = useState<AppointmentModality>('in-person')
  const [date, setDate] = useState<string | undefined>(defaultDate)
  const [timeSlot, setTimeSlot] = useState<string>(availableTimeSlots[0] ?? '09:00')
  const [patientName, setPatientName] = useState('')
  const [patientPhone, setPatientPhone] = useState('')
  const [chiefComplaint, setChiefComplaint] = useState('')
  const [allergies, setAllergies] = useState('')
  const [currentMedications, setCurrentMedications] = useState('')
  const [whatsappReminder, setWhatsappReminder] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState(false)

  const currentSubmission: ClinicAppointmentSubmission = {
    doctorName,
    specialty,
    unit: modality === 'in-person' ? unit : undefined,
    modality,
    date: date ?? defaultDate,
    timeSlot,
    patientName: patientName.trim(),
    patientPhone: patientPhone.trim(),
    triage: {
      chiefComplaint: chiefComplaint.trim(),
      allergies: allergies.trim() || 'Nenhuma informada',
      currentMedications: currentMedications.trim() || 'Nenhum informado',
    },
    whatsappReminder,
  }

  const handleNextFromSchedule = () => {
    if (!date) {
      setErrorMessage('Selecione uma data para a consulta.')
      return
    }
    if (!timeSlot) {
      setErrorMessage('Selecione um horário disponível.')
      return
    }
    setErrorMessage(null)
    setStep(1)
  }

  const handleNextFromTriage = () => {
    if (!patientName.trim()) {
      setErrorMessage('Informe o nome completo do paciente.')
      return
    }
    if (!chiefComplaint.trim()) {
      setErrorMessage('Descreva a queixa principal na ficha de triagem.')
      return
    }
    setErrorMessage(null)
    setStep(2)
  }

  const handleConfirm = () => {
    setConfirmed(true)
    onSubmit?.(currentSubmission)
  }

  const handleExportIcs = () => {
    if (onExportIcs) {
      onExportIcs(currentSubmission)
      return
    }
    const icsContent = buildClinicAppointmentIcs(currentSubmission)
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `consulta-${currentSubmission.date}.ics`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleSendWhatsApp = () => {
    if (onSendWhatsApp) {
      onSendWhatsApp(currentSubmission)
      return
    }
    const cleanPhone = currentSubmission.patientPhone.replace(/\D/g, '')
    const text = encodeURIComponent(
      `Lembrete de consulta com ${doctorName} (${specialty}) em ${currentSubmission.date} às ${timeSlot}.`,
    )
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <Region aria-label="Agendamento de consulta" className={cn('w-full', className)}>
      <Card>
        <Card.Content className="p-6">
          <Stack space={6}>
            <Inline align="center" wrap className="justify-between">
              <Stack space={1}>
                <Heading level={2} className="text-xl font-semibold">
                  Agendar Consulta
                </Heading>
                <Text variant="body-small" color="muted">
                  {`${doctorName} • ${specialty}`}
                </Text>
              </Stack>
              <Badge tone={modality === 'telehealth' ? 'primary' : 'neutral'}>
                {modality === 'telehealth' ? 'Teleconsulta' : unit}
              </Badge>
            </Inline>

            <Stepper
              steps={APPOINTMENT_STEPS}
              currentStep={step}
              ariaLabel="Etapas do agendamento"
            />

            {errorMessage ? (
              <Alert tone="danger" title="Atenção">
                {errorMessage}
              </Alert>
            ) : null}

            {step === 0 ? (
              <Stack space={5}>
                <RadioGroup
                  label="Modalidade de atendimento"
                  variant="card"
                  orientation="horizontal"
                  value={modality}
                  onValueChange={(value) => setModality(value as AppointmentModality)}
                  options={[
                    {
                      value: 'in-person',
                      label: 'Presencial',
                      description: `Atendimento na ${unit}`,
                    },
                    {
                      value: 'telehealth',
                      label: 'Teleconsulta',
                      description: 'Atendimento por vídeo com sala de espera digital',
                    },
                  ]}
                />

                <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                  <DatePicker
                    label="Data da consulta"
                    value={date}
                    onChange={setDate}
                    required
                  />

                  <Stack space={2}>
                    <Text variant="body-small" className="font-medium">
                      Horários disponíveis
                    </Text>
                    <Box
                      role="group"
                      aria-label="Horários disponíveis"
                      className="grid grid-cols-3 gap-2"
                    >
                      {availableTimeSlots.map((slot) => (
                        <Button
                          key={slot}
                          size="sm"
                          variant={timeSlot === slot ? 'primary' : 'secondary'}
                          aria-pressed={timeSlot === slot}
                          onClick={() => setTimeSlot(slot)}
                          startIcon={<Clock aria-hidden="true" className="size-3.5" />}
                        >
                          {slot}
                        </Button>
                      ))}
                    </Box>
                  </Stack>
                </Grid>

                <Inline className="justify-end">
                  <Button onClick={handleNextFromSchedule}>
                    Continuar para triagem
                  </Button>
                </Inline>
              </Stack>
            ) : null}

            {step === 1 ? (
              <Stack space={4}>
                <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                  <Input
                    label="Nome completo do paciente"
                    placeholder="Ex.: Maria Clara Souza"
                    value={patientName}
                    onChange={(event) => setPatientName(event.target.value)}
                    required
                  />
                  <Input
                    label="WhatsApp para lembretes"
                    placeholder="(11) 99999-9999"
                    value={patientPhone}
                    onChange={(event) => setPatientPhone(event.target.value)}
                  />
                </Grid>

                <Textarea
                  label="Queixa principal"
                  placeholder="Descreva os sintomas ou o motivo da consulta..."
                  value={chiefComplaint}
                  onChange={(event) => setChiefComplaint(event.target.value)}
                  required
                  rows={3}
                />

                <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                  <Input
                    label="Alergias conhecidas"
                    placeholder="Ex.: Dipirona, penicilina ou nenhuma"
                    value={allergies}
                    onChange={(event) => setAllergies(event.target.value)}
                  />
                  <Input
                    label="Medicamentos em uso"
                    placeholder="Ex.: Losartana 50mg, vitamina D..."
                    value={currentMedications}
                    onChange={(event) => setCurrentMedications(event.target.value)}
                  />
                </Grid>

                <Inline className="justify-between">
                  <Button variant="secondary" onClick={() => setStep(0)}>
                    Voltar
                  </Button>
                  <Button onClick={handleNextFromTriage}>
                    Revisar e confirmar
                  </Button>
                </Inline>
              </Stack>
            ) : null}

            {step === 2 ? (
              <Stack space={5}>
                {confirmed ? (
                  <Alert
                    tone="success"
                    title="Consulta confirmada"
                  >
                    {`Agendamento realizado para ${currentSubmission.date} às ${currentSubmission.timeSlot}.`}
                  </Alert>
                ) : null}

                <Box className="rounded-xl border border-am-border bg-am-surface-muted p-4">
                  <Stack space={2}>
                    <Heading level={3} className="text-base font-semibold">
                      Resumo do agendamento
                    </Heading>
                    <Text variant="body-small">
                      {`Profissional: ${doctorName} (${specialty})`}
                    </Text>
                    <Text variant="body-small">
                      {`Modalidade: ${modality === 'telehealth' ? 'Teleconsulta' : `Presencial — ${unit}`}`}
                    </Text>
                    <Text variant="body-small">
                      {`Data e horário: ${currentSubmission.date} às ${timeSlot}`}
                    </Text>
                    <Text variant="body-small">
                      {`Paciente: ${currentSubmission.patientName}`}
                    </Text>
                    <Text variant="body-small" color="muted">
                      {`Queixa principal: ${currentSubmission.triage.chiefComplaint}`}
                    </Text>
                    <Text variant="body-small" color="muted">
                      {`Alergias: ${currentSubmission.triage.allergies} • Medicações: ${currentSubmission.triage.currentMedications}`}
                    </Text>
                  </Stack>
                </Box>

                <Checkbox
                  label="Enviar lembrete automático via WhatsApp 24h antes da consulta"
                  checked={whatsappReminder}
                  onChange={(event) => setWhatsappReminder(event.target.checked)}
                />

                <Inline wrap className="justify-between gap-3">
                  <Inline space={2} wrap>
                    <Button
                      variant="secondary"
                      onClick={handleExportIcs}
                      startIcon={<CalendarPlus aria-hidden="true" className="size-4" />}
                    >
                      Exportar .ics
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={handleSendWhatsApp}
                      startIcon={<MessageCircle aria-hidden="true" className="size-4" />}
                    >
                      Lembrete WhatsApp
                    </Button>
                  </Inline>

                  <Inline space={2}>
                    {!confirmed ? (
                      <>
                        <Button variant="tertiary" onClick={() => setStep(1)}>
                          Editar triagem
                        </Button>
                        <Button
                          onClick={handleConfirm}
                          startIcon={
                            modality === 'telehealth' ? (
                              <Video aria-hidden="true" className="size-4" />
                            ) : undefined
                          }
                        >
                          Confirmar agendamento
                        </Button>
                      </>
                    ) : null}
                  </Inline>
                </Inline>
              </Stack>
            ) : null}
          </Stack>
        </Card.Content>
      </Card>
    </Region>
  )
}
