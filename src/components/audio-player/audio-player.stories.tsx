import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AudioPlayer } from './audio-player'

const silentWavDataUri =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='

const meta = {
  title: 'Components/Media/AudioPlayer',
  component: AudioPlayer,
  tags: ['autodocs'],
  args: {
    src: silentWavDataUri,
    title: 'Design System Architecture Walkthrough',
    subtitle: 'Opala Engineering · Chapter 1',
    initialDuration: 185,
    onPlay: fn(),
    onPause: fn(),
    onEnded: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible HTML5 audio player with keyboard-operable transport controls, non-drag skip buttons (WCAG 2.5.7), tabular time readout, speed toggle, and volume slider.',
      },
    },
  },
} satisfies Meta<typeof AudioPlayer>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Compact: Story = {
  args: {
    variant: 'compact',
    showSkipControls: false,
    showPlaybackRate: false,
  },
}

export const MinimalControls: Story = {
  args: {
    title: 'Voice Note',
    subtitle: undefined,
    showSkipControls: false,
    showVolumeControl: false,
    showPlaybackRate: false,
  },
}
