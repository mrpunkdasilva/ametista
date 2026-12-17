import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  buildHealthWhatsAppReminderUrl,
  formatHealthCurrency,
  HealthDomain,
} from '../../domains/health'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  buildClinicAppointmentIcs,
  ClinicAppointmentFlow,
  ClinicalRecord,
  DoctorDirectory,
  PatientPortal,
  TelehealthRoomShell,
  type DoctorProfile,
  type InsurancePlanOption,
} from './index'

const plans: InsurancePlanOption[] = [
  { id: 'unimed', name: 'Unimed Nacional' },
  { id: 'bradesco', name: 'Bradesco Saúde' },
]

const doctors: DoctorProfile[] = [
  {
    id: 'doc-1',
    name: 'Dra. Camila Nogueira',
    specialty: 'Cardiologia',
    councilType: 'CRM',
    councilNumber: '142890-SP',
    unit: 'Unidade Paulista',
    insurancePlans: ['unimed'],
    privatePrice: 380,
    insuranceCoverageLabel: 'Cobertura total pelo convênio',
    acceptsTelehealth: true,
  },
  {
    id: 'doc-2',
    name: 'Dr. Rafael Azevedo',
    specialty: 'Odontologia',
    councilType: 'CRO',
    councilNumber: '98412-SP',
    unit: 'Unidade Moema',
    insurancePlans: [],
    privatePrice: 290,
  },
  {
    id: 'doc-3',
    name: 'Dra. Beatriz Monteiro',
    specialty: 'Psicologia',
    councilType: 'CRP',
    councilNumber: '06/118420',
    unit: 'Unidade Pinheiros',
    insurancePlans: ['bradesco'],
    privatePrice: 240,
    acceptsTelehealth: true,
  },
]

describe('Seção e Domínio de Saúde', () => {
  it('filtra profissionais por busca (CRM/CRO/CRP) e convênio vs particular no DoctorDirectory', async () => {
    const user = userEvent.setup()
    const onSelectDoctor = vi.fn()

    const { container } = render(
      <DoctorDirectory
        doctors={doctors}
        insurancePlans={plans}
        onSelectDoctor={onSelectDoctor}
      />,
    )

    expect(screen.getByText('Dra. Camila Nogueira')).toBeInTheDocument()
    expect(screen.getByText('Dr. Rafael Azevedo')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Convênio \/ Plano/i }))
    expect(screen.queryByText('Dr. Rafael Azevedo')).not.toBeInTheDocument()
    expect(screen.getByText('Cobertura total pelo convênio')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Particular' }))
    expect(screen.getByText('Dr. Rafael Azevedo')).toBeInTheDocument()
    expect(screen.getByText('R$ 380,00')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Buscar profissional'), 'CRO 98412')
    expect(screen.getByText('Dr. Rafael Azevedo')).toBeInTheDocument()
    expect(screen.queryByText('Dra. Camila Nogueira')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Agendar consulta' }))
    expect(onSelectDoctor).toHaveBeenCalledWith(doctors[1])

    await expectNoA11yViolations(container)
  })

  it('conclui o fluxo de agendamento com triagem, .ics e WhatsApp no ClinicAppointmentFlow', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    const onExportIcs = vi.fn()
    const onSendWhatsApp = vi.fn()

    const { container } = render(
      <ClinicAppointmentFlow
        doctorName="Dra. Camila Nogueira"
        specialty="Cardiologia"
        unit="Unidade Paulista"
        onSubmit={onSubmit}
        onExportIcs={onExportIcs}
        onSendWhatsApp={onSendWhatsApp}
      />,
    )

    await user.click(screen.getByRole('radio', { name: /Teleconsulta/i }))
    await user.click(screen.getByRole('button', { name: '11:00' }))
    await user.click(screen.getByRole('button', { name: 'Continuar para triagem' }))

    await user.type(screen.getByLabelText(/Nome completo do paciente/i), 'João Silva')
    await user.type(screen.getByLabelText(/WhatsApp para lembretes/i), '11999998888')
    await user.type(screen.getByLabelText(/Queixa principal/i), 'Dor no peito aos esforços')
    await user.type(screen.getByLabelText(/Alergias conhecidas/i), 'Dipirona')
    await user.click(screen.getByRole('button', { name: 'Revisar e confirmar' }))

    await user.click(screen.getByRole('button', { name: 'Exportar .ics' }))
    expect(onExportIcs).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Lembrete WhatsApp' }))
    expect(onSendWhatsApp).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Confirmar agendamento' }))
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        modality: 'telehealth',
        timeSlot: '11:00',
        patientName: 'João Silva',
      }),
    )
    expect(screen.getByText('Consulta confirmada')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('exibe histórico, downloads de documentos e upload de exames no PatientPortal', async () => {
    const user = userEvent.setup()
    const onDownloadDocument = vi.fn()

    const { container } = render(
      <PatientPortal
        patientName="Mariana Almeida"
        consultations={[
          {
            id: 'c1',
            date: '12/05/2026',
            doctorName: 'Dra. Camila Nogueira',
            specialty: 'Cardiologia',
            modality: 'in-person',
            status: 'completed',
          },
        ]}
        documents={[
          {
            id: 'd1',
            type: 'prescription',
            title: 'Receituário Digital',
            issuedAt: '12/05/2026',
            doctorName: 'Dra. Camila Nogueira',
          },
        ]}
        onDownloadDocument={onDownloadDocument}
      />,
    )

    expect(screen.getByText(/Dra\. Camila Nogueira — Cardiologia/)).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Documentos/i }))
    await user.click(screen.getByRole('button', { name: 'Baixar PDF' }))
    expect(onDownloadDocument).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'd1', type: 'prescription' }),
    )

    await user.click(screen.getByRole('tab', { name: /Enviar Exames/i }))
    expect(screen.getByText('Resultados de exames prévios')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('alterna áudio/câmera e envia mensagens no chat do TelehealthRoomShell', async () => {
    const user = userEvent.setup()
    const onSendMessage = vi.fn()
    const onJoinCall = vi.fn()

    const { container } = render(
      <TelehealthRoomShell
        doctorName="Dra. Beatriz Monteiro"
        specialty="Psicologia"
        scheduledTime="17:00"
        onSendMessage={onSendMessage}
        onJoinCall={onJoinCall}
      />,
    )

    const micButton = screen.getByRole('button', { name: 'Microfone ligado' })
    await user.click(micButton)
    expect(screen.getByRole('button', { name: 'Microfone desligado' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )

    await user.type(screen.getByLabelText('Mensagem no chat'), 'Já estou pronto')
    await user.click(screen.getByRole('button', { name: 'Enviar mensagem' }))
    expect(onSendMessage).toHaveBeenCalledWith('Já estou pronto')
    expect(screen.getByText('Já estou pronto')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Entrar na teleconsulta' }))
    expect(onJoinCall).toHaveBeenCalledWith({ micEnabled: false, cameraEnabled: true })

    await expectNoA11yViolations(container)
  })

  it('atualiza status no odontograma e registra retorno no ClinicalRecord', async () => {
    const user = userEvent.setup()
    const onToothStatusChange = vi.fn()
    const onAddReturnNote = vi.fn()

    const { container } = render(
      <ClinicalRecord
        patientName="Mariana Almeida"
        evolutionItems={[
          {
            id: 'e1',
            title: 'Avaliação inicial',
            description: 'Sem intercorrências.',
            timestamp: '10/05/2026',
            status: 'completed',
          },
        ]}
        onToothStatusChange={onToothStatusChange}
        onAddReturnNote={onAddReturnNote}
      />,
    )

    const tooth14 = screen.getByRole('button', { name: /Dente 14: Saudável/i })
    await user.click(tooth14)
    expect(onToothStatusChange).toHaveBeenCalledWith('14', 'caries')

    await user.type(screen.getByLabelText('Observações do retorno'), 'Reavaliar restauração')
    await user.click(screen.getByRole('button', { name: 'Registrar retorno' }))
    expect(onAddReturnNote).toHaveBeenCalledWith(
      expect.objectContaining({ summary: 'Reavaliar restauração' }),
    )
    expect(screen.getByText('Reavaliar restauração')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('gera .ics, URL do WhatsApp e formata valores pelo HealthDomain', () => {
    const ics = buildClinicAppointmentIcs({
      doctorName: 'Dra. Camila Nogueira',
      specialty: 'Cardiologia',
      modality: 'telehealth',
      date: '2026-05-15',
      timeSlot: '11:00',
      patientName: 'João Silva',
      patientPhone: '11999998888',
      triage: {
        chiefComplaint: 'Rotina',
        allergies: 'Nenhuma',
        currentMedications: 'Nenhum',
      },
      whatsappReminder: true,
    })

    expect(ics).toContain('BEGIN:VCALENDAR')
    expect(ics).toContain('DTSTART:20260515T110000')
    expect(formatHealthCurrency(380)).toContain('380,00')
    expect(buildHealthWhatsAppReminderUrl('(11) 99999-8888', 'Olá')).toBe(
      'https://wa.me/11999998888?text=Ol%C3%A1',
    )
    expect(HealthDomain.councilRegistryMeta.CRO.profession).toBe('Odontologia')
  })
})
