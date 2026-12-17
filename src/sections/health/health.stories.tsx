import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  ClinicAppointmentFlow,
  ClinicalRecord,
  DoctorDirectory,
  PatientPortal,
  TelehealthRoomShell,
  type DoctorProfile,
  type InsurancePlanOption,
} from './index'

const meta: Meta = {
  title: 'Solutions/Health/Health Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Complete health, clinic, dentistry, and psychology suite: `DoctorDirectory`, `InsuranceSelector`, `ClinicAppointmentFlow`, `PatientPortal`, `TelehealthRoomShell`, and `ClinicalRecord`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const samplePlans: InsurancePlanOption[] = [
  { id: 'unimed', name: 'Unimed Nacional', copayNote: 'Sem coparticipação' },
  { id: 'bradesco', name: 'Bradesco Saúde', copayNote: 'Coparticipação 20%' },
  { id: 'sulamerica', name: 'SulAmérica Saúde' },
]

const sampleDoctors: DoctorProfile[] = [
  {
    id: 'doc-1',
    name: 'Dra. Camila Nogueira',
    specialty: 'Cardiologia',
    councilType: 'CRM',
    councilNumber: '142890-SP',
    unit: 'Unidade Paulista',
    insurancePlans: ['unimed', 'bradesco'],
    privatePrice: 380,
    insuranceCoverageLabel: 'Cobertura total pelo convênio',
    nextAvailableSlot: 'Hoje, 14:30',
    acceptsTelehealth: true,
  },
  {
    id: 'doc-2',
    name: 'Dr. Rafael Azevedo',
    specialty: 'Odontologia',
    councilType: 'CRO',
    councilNumber: '98412-SP',
    unit: 'Unidade Moema',
    insurancePlans: ['sulamerica'],
    privatePrice: 290,
    insuranceCoverageLabel: 'Cobertura odontológica parcial',
    nextAvailableSlot: 'Amanhã, 09:00',
    acceptsTelehealth: false,
  },
  {
    id: 'doc-3',
    name: 'Dra. Beatriz Monteiro',
    specialty: 'Psicologia Clínica',
    councilType: 'CRP',
    councilNumber: '06/118420',
    unit: 'Unidade Pinheiros',
    insurancePlans: [],
    privatePrice: 240,
    nextAvailableSlot: 'Hoje, 17:00',
    acceptsTelehealth: true,
  },
]

export const DirectoryAndInsurance: Story = {
  name: 'DoctorDirectory & InsuranceSelector',
  render: () => (
    <DoctorDirectory
      doctors={sampleDoctors}
      insurancePlans={samplePlans}
      onSelectDoctor={() => undefined}
    />
  ),
}

export const AppointmentBookingFlow: Story = {
  name: 'ClinicAppointmentFlow',
  render: () => (
    <ClinicAppointmentFlow
      doctorName="Dra. Camila Nogueira"
      specialty="Cardiologia"
      unit="Unidade Paulista"
    />
  ),
}

export const PatientPortalView: Story = {
  name: 'PatientPortal',
  render: () => (
    <PatientPortal
      patientName="Mariana Almeida"
      consultations={[
        {
          id: 'c1',
          date: '12/05/2026 • 14:30',
          doctorName: 'Dra. Camila Nogueira',
          specialty: 'Cardiologia',
          modality: 'in-person',
          unit: 'Unidade Paulista',
          status: 'completed',
          summary: 'Check-up anual e solicitação de ecocardiograma.',
        },
        {
          id: 'c2',
          date: '25/05/2026 • 17:00',
          doctorName: 'Dra. Beatriz Monteiro',
          specialty: 'Psicologia Clínica',
          modality: 'telehealth',
          status: 'scheduled',
        },
      ]}
      documents={[
        {
          id: 'd1',
          type: 'prescription',
          title: 'Receituário Digital — Losartana 50mg',
          issuedAt: '12/05/2026',
          doctorName: 'Dra. Camila Nogueira',
        },
        {
          id: 'd2',
          type: 'certificate',
          title: 'Atestado de Comparecimento',
          issuedAt: '12/05/2026',
          doctorName: 'Dra. Camila Nogueira',
        },
        {
          id: 'd3',
          type: 'exam-request',
          title: 'Solicitação de Ecocardiograma Transtorácico',
          issuedAt: '12/05/2026',
          doctorName: 'Dra. Camila Nogueira',
        },
      ]}
    />
  ),
}

export const TelehealthWaitingRoom: Story = {
  name: 'TelehealthRoomShell',
  render: () => (
    <TelehealthRoomShell
      doctorName="Dra. Beatriz Monteiro"
      specialty="Psicologia Clínica"
      scheduledTime="17:00"
      initialMessages={[
        {
          id: 'm1',
          sender: 'Recepção',
          text: 'Olá! Sua teleconsulta iniciará em instantes.',
          timestamp: '16:55',
        },
      ]}
    />
  ),
}

export const ClinicalRecordAndOdontogram: Story = {
  name: 'ClinicalRecord',
  render: () => (
    <ClinicalRecord
      patientName="Mariana Almeida"
      recordNumber="PRONT-2026-084"
      evolutionItems={[
        {
          id: 'e1',
          title: 'Avaliação odontológica inicial',
          description: 'Profilaxia realizada e planejamento de restauração no dente 22.',
          timestamp: '10/05/2026',
          dateTime: '2026-05-10',
          status: 'completed',
        },
        {
          id: 'e2',
          title: 'Acompanhamento endodôntico',
          description: 'Tratamento em andamento no dente 24 sem intercorrências.',
          timestamp: '14/05/2026',
          dateTime: '2026-05-14',
          status: 'current',
        },
      ]}
    />
  ),
}
