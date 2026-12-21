import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '../../primitives'
import {
  ReleaseDistributionPipeline,
  RoyaltySplitCalculator,
  StudioBookingPlanner,
  type MusicReleaseItem,
  type RoyaltySplitItem,
  type StudioBookingRecord,
  type StudioRoomOption,
} from './index'

const meta: Meta = {
  title: 'Solutions/Music/Music Suite',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Music Studios, Booking & Releases suite: `StudioBookingPlanner`, `ReleaseDistributionPipeline`, and `RoyaltySplitCalculator`.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const sampleStudioRooms: StudioRoomOption[] = [
  {
    id: 'room-a',
    name: 'Studio A — Neve Tracking Room',
    roomType: 'recording',
    hourlyRate: 140,
    engineerFee: 95,
    capacityLabel: 'Up to 8 musicians',
    consoleSpec: '32-channel analog console · 2 live vocal isolation booths',
    highlights: ['Grand piano', 'Drum room', 'Dante 64ch'],
    availableSlots: ['09:00', '13:00', '18:00'],
  },
  {
    id: 'room-b',
    name: 'Mix Suite B — Atmos Room',
    roomType: 'mixing',
    hourlyRate: 120,
    engineerFee: 75,
    capacityLabel: 'Up to 4 producers',
    consoleSpec: '7.1.4 Dolby Atmos calibrated array · Outboard bus compression',
    highlights: ['Atmos 7.1.4', 'Hybrid summing'],
    availableSlots: ['10:00', '14:30', '19:00'],
  },
  {
    id: 'room-c',
    name: 'Mastering Lab C',
    roomType: 'mastering',
    hourlyRate: 165,
    engineerFee: 85,
    capacityLabel: 'Up to 3 attendees',
    consoleSpec: 'Reference mastering converters · Analog EQ & LUFS metering',
    highlights: ['DDP export', 'Apple Digital Masters'],
    availableSlots: ['11:00', '15:00'],
  },
  {
    id: 'room-d',
    name: 'Rehearsal Stage D',
    roomType: 'rehearsal',
    hourlyRate: 65,
    engineerFee: 45,
    capacityLabel: 'Up to 10 musicians',
    consoleSpec: 'Full backline, IEM rack, and 32ch digital stage box',
    highlights: ['IEM split', 'Tour prep'],
    availableSlots: ['14:00', '18:00', '21:00'],
  },
]

const sampleStudioBookings: StudioBookingRecord[] = [
  {
    id: 'bk-1',
    bookingCode: 'STU-REC-041',
    studioName: 'Ametista Sound Lab — Studio A',
    roomType: 'recording',
    status: 'in-session',
    artistName: 'Marina & The Brass Quartet',
    sessionDate: '2026-12-20',
    timeSlot: '13:00',
    durationHours: 6,
    engineerIncluded: true,
    totalAmount: 935,
  },
  {
    id: 'bk-2',
    bookingCode: 'STU-MIX-042',
    studioName: 'Ametista Sound Lab — Mix Suite B',
    roomType: 'mixing',
    status: 'requested',
    artistName: 'Vortex Electronic',
    sessionDate: '2026-12-21',
    timeSlot: '14:30',
    durationHours: 4,
    engineerIncluded: true,
    totalAmount: 555,
  },
]

const sampleReleases: MusicReleaseItem[] = [
  {
    id: 'rel-1',
    releaseTitle: 'Neon Skyline',
    artistName: 'Clara Azevedo',
    format: 'ep',
    status: 'submitted',
    isrc: 'BRAMT2600101',
    releaseDate: '2026-12-30',
    trackCount: 4,
    totalDurationSeconds: 912,
    upc: '7898654321098',
    primaryGenre: 'Synthwave / Indie Pop',
    distributors: ['Spotify', 'Apple Music', 'Deezer', 'Tidal'],
    tracks: [
      { id: 't-1', title: 'Neon Skyline', isrc: 'BRAMT2600101', durationSeconds: 224, bpm: 118 },
      {
        id: 't-2',
        title: 'Midnight Expressway',
        isrc: 'BRAMT2600102',
        durationSeconds: 241,
        bpm: 122,
      },
      {
        id: 't-3',
        title: 'Glass Horizon',
        isrc: 'BRAMT2600103',
        durationSeconds: 215,
        bpm: 110,
        explicit: true,
      },
      {
        id: 't-4',
        title: 'Afterglow (Outro)',
        isrc: 'BRAMT2600104',
        durationSeconds: 232,
        bpm: 96,
      },
    ],
  },
  {
    id: 'rel-2',
    releaseTitle: 'Acústico na Paulista',
    artistName: 'Marina & Banda',
    format: 'live-session',
    status: 'live',
    isrc: 'BRAMT2600201',
    releaseDate: '2026-11-14',
    trackCount: 2,
    totalDurationSeconds: 518,
    upc: '7898654321142',
    primaryGenre: 'MPB / Acoustic',
    distributors: ['Spotify', 'Apple Music', 'YouTube Music'],
    tracks: [
      { id: 't-5', title: 'Chuva de Verão (Ao Vivo)', isrc: 'BRAMT2600201', durationSeconds: 268 },
      { id: 't-6', title: 'Avenida Aberta (Ao Vivo)', isrc: 'BRAMT2600202', durationSeconds: 250 },
    ],
  },
  {
    id: 'rel-3',
    releaseTitle: 'Solar Pulse',
    artistName: 'Vortex Electronic',
    format: 'single',
    status: 'mastering',
    isrc: 'BRAMT2600301',
    releaseDate: '2027-01-15',
    trackCount: 1,
    totalDurationSeconds: 246,
    primaryGenre: 'Melodic House',
    distributors: ['Beatport', 'Spotify', 'Apple Music'],
    tracks: [
      {
        id: 't-7',
        title: 'Solar Pulse (Extended Mix)',
        isrc: 'BRAMT2600301',
        durationSeconds: 246,
        bpm: 126,
      },
    ],
  },
]

const sampleParticipants: RoyaltySplitItem[] = [
  { id: 'p-1', name: 'Clara Azevedo', role: 'composer', sharePercent: 45 },
  { id: 'p-2', name: 'Rafael Moura', role: 'producer', sharePercent: 30 },
  { id: 'p-3', name: 'Lucas Ferraz', role: 'lyricist', sharePercent: 15 },
  { id: 'p-4', name: 'Opala Music Publishing', role: 'publisher', sharePercent: 10 },
]

export const StudioBookingFlow: Story = {
  name: 'StudioBookingPlanner',
  render: () => (
    <StudioBookingPlanner
      studioName="Ametista Sound Lab"
      rooms={sampleStudioRooms}
      initialBookings={sampleStudioBookings}
      whatsappPhone="5511999990000"
    />
  ),
}

export const ReleasePipelineFlow: Story = {
  name: 'ReleaseDistributionPipeline',
  render: () => <ReleaseDistributionPipeline releases={sampleReleases} />,
}

export const RoyaltySplitFlow: Story = {
  name: 'RoyaltySplitCalculator',
  render: () => (
    <RoyaltySplitCalculator
      releaseTitle="Neon Skyline (EP)"
      initialParticipants={sampleParticipants}
      defaultPoolAmount={18400}
    />
  ),
}

export const CompleteMusicSuite: Story = {
  name: 'Complete Music Suite',
  render: () => (
    <Stack space={8}>
      <StudioBookingPlanner
        studioName="Ametista Sound Lab"
        rooms={sampleStudioRooms}
        initialBookings={sampleStudioBookings}
        whatsappPhone="5511999990000"
      />
      <ReleaseDistributionPipeline releases={sampleReleases} />
      <RoyaltySplitCalculator
        releaseTitle="Neon Skyline (EP)"
        initialParticipants={sampleParticipants}
        defaultPoolAmount={18400}
      />
    </Stack>
  ),
}
